import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { admins } from "@/db/schema";
import { createAdminToken, isSameOriginRequest, setAdminCookie } from "@/lib/auth";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z.string().trim().email().max(191),
  password: z.string().min(1).max(200),
});

// Used only to keep response timing similar when the email does not exist.
const DUMMY_HASH = "$2b$12$vYhChZiw6Bi2kFmsSIT6meFIJtFAqV79OfsTle5QJDoEh3b1VOcES";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = rateLimit(`admin-login:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.success) {
    return NextResponse.json(
      { ok: false, error: "Too many login attempts. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Enter a valid email and password." }, { status: 400 });
  }

  try {
    const db = getDb();
    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.email, parsed.data.email.toLowerCase()))
      .limit(1);

    const passwordOk = await bcrypt.compare(parsed.data.password, admin?.passwordHash ?? DUMMY_HASH);
    if (!admin || !passwordOk) {
      return NextResponse.json({ ok: false, error: "Incorrect email or password." }, { status: 401 });
    }

    const token = await createAdminToken({ id: admin.id, email: admin.email, name: admin.name });
    await setAdminCookie(token);

    return NextResponse.json(
      { ok: true, admin: { name: admin.name, email: admin.email } },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[api/admin/login] Login failed:", error);
    return NextResponse.json({ ok: false, error: "Login is not available right now." }, { status: 500 });
  }
}
