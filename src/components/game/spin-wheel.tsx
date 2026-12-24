"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { splitPrizeLabel } from "@/lib/format";
import { getPrizeImage, type PublicPrize } from "@/lib/prizes";

const SIZE = 500;
const CENTER = SIZE / 2;
const WEDGE_RADIUS = 226;
const RIM_RADIUS = 248;
const SPIN_DURATION = 5.4;
const SPIN_EASE: [number, number, number, number] = [0.12, 0.78, 0.08, 1];

type SpinWheelProps = {
  prizes: PublicPrize[];
  rotation: number;
  isSpinning: boolean;
  disabled?: boolean;
  onSpin: () => void;
  onSpinComplete: () => void;
};

function polar(radius: number, angleDeg: number): [number, number] {
  const radians = ((angleDeg - 90) * Math.PI) / 180;
  return [CENTER + radius * Math.cos(radians), CENTER + radius * Math.sin(radians)];
}

function wedgePath(startAngle: number, endAngle: number, radius: number): string {
  const [sx, sy] = polar(radius, startAngle);
  const [ex, ey] = polar(radius, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${CENTER} ${CENTER} L ${sx} ${sy} A ${radius} ${radius} 0 ${largeArc} 1 ${ex} ${ey} Z`;
}

export function SpinWheel({
  prizes,
  rotation,
  isSpinning,
  disabled = false,
  onSpin,
  onSpinComplete,
}: SpinWheelProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const count = Math.max(prizes.length, 1);
  const angle = 360 / count;
  // Labels are flipped when their final on-screen position is in the lower half.
  // Using the target rotation keeps every label upright once the wheel stops.
  const restingRotation = ((rotation % 360) + 360) % 360;

  const bulbs = Array.from({ length: 16 }, (_, index) => {
    const [x, y] = polar(RIM_RADIUS - 10, index * 22.5);
    return { x, y, light: index % 2 === 0 };
  });

  return (
    <div className="relative mx-auto w-full max-w-[560px] pt-5 sm:pt-6">
      {/* warm glow behind the wheel */}
      <div className="pointer-events-none absolute inset-x-8 top-12 bottom-8 rounded-full bg-gold-400/25 blur-3xl" aria-hidden="true" />

      {/* fixed pointer */}
      <div className="absolute top-0 left-1/2 z-20 -translate-x-1/2" aria-hidden="true">
        <svg width="50" height="64" viewBox="0 0 58 72" className="h-auto w-[44px] drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)] sm:w-[56px]">
          <defs>
            <linearGradient id={`pointer-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fae3a0" />
              <stop offset="45%" stopColor="#eebc45" />
              <stop offset="100%" stopColor="#b97a12" />
            </linearGradient>
          </defs>
          <path
            d="M29 69 L9 31 A22 22 0 1 1 49 31 Z"
            fill={`url(#pointer-${uid})`}
            stroke="#7a4a0a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="29" cy="27" r="9.5" fill="#D62828" stroke="#FFF3C4" strokeWidth="2.5" />
          <circle cx="26" cy="24" r="2.5" fill="#ffb3ac" opacity="0.85" />
        </svg>
      </div>

      <div className="relative">
        <motion.div
          initial={false}
          animate={{ rotate: rotation }}
          transition={isSpinning ? { duration: SPIN_DURATION, ease: SPIN_EASE } : { duration: 0 }}
          onAnimationComplete={onSpinComplete}
          style={{ willChange: "transform" }}
        >
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="h-auto w-full select-none drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]"
            role="img"
            aria-label={`Spin wheel with ${count} prizes`}
          >
            <defs>
              <linearGradient id={`rim-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff3c4" />
                <stop offset="28%" stopColor="#eebc45" />
                <stop offset="62%" stopColor="#c4861a" />
                <stop offset="100%" stopColor="#8a5a0d" />
              </linearGradient>
              <radialGradient id={`stage-${uid}`} cx="50%" cy="42%" r="70%">
                <stop offset="0%" stopColor="#243c31" />
                <stop offset="100%" stopColor="#4a2c12" />
              </radialGradient>
              {prizes.map((prize, index) => (
                <g key={prize.id}>
                  <linearGradient id={`wedge-${uid}-${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={prize.color} stopOpacity="0.92" />
                    <stop offset="100%" stopColor={prize.color} />
                  </linearGradient>
                  <clipPath id={`offer-clip-${uid}-${index}`}>
                    <path d={wedgePath(-angle / 2, angle / 2, WEDGE_RADIUS)} />
                  </clipPath>
                </g>
              ))}
            </defs>

            {/* rim */}
            <circle cx={CENTER} cy={CENTER} r={RIM_RADIUS} fill={`url(#rim-${uid})`} />
            <circle cx={CENTER} cy={CENTER} r={RIM_RADIUS - 3} fill="none" stroke="#fff3c4" strokeOpacity="0.55" strokeWidth="1.5" />
            <circle cx={CENTER} cy={CENTER} r={WEDGE_RADIUS + 6} fill={`url(#stage-${uid})`} />
            <circle cx={CENTER} cy={CENTER} r={WEDGE_RADIUS + 6} fill="none" stroke="#7a4a0a" strokeOpacity="0.6" strokeWidth="1.5" />

            {bulbs.map((bulb, index) => (
              <g key={index}>
                <circle cx={bulb.x} cy={bulb.y} r={5.2} fill={bulb.light ? "#fff8e8" : "#ffd76a"} />
                <circle cx={bulb.x} cy={bulb.y} r={2.1} fill="#ffffff" opacity="0.85" />
              </g>
            ))}

            {/* prize wedges */}
            {prizes.map((prize, index) => {
              const start = -angle / 2;
              const end = angle / 2;
              const offerImage = getPrizeImage(prize.prizeKey);
              const [firstLine, secondLine] = splitPrizeLabel(prize.name);
              const centerAngle = index * angle;
              const restingScreenAngle = (centerAngle + restingRotation) % 360;
              const flip = restingScreenAngle > 90 && restingScreenAngle < 270;
              const firstSize = count > 6 ? 19 : 21;
              const secondSize = count > 6 ? 14.5 : 17;
              // In the lower half the inner edge is higher on screen, so put the
              // first line closer to the centre to keep the reading order right.
              const firstY = flip ? 131 : 106;
              const secondY = flip ? 106 : 131;
              const imageWidth = Math.min(SIZE - 48, Math.ceil(2 * WEDGE_RADIUS * Math.sin(((angle / 2) * Math.PI) / 180)) + 16);
              const imageX = CENTER - imageWidth / 2;
              const badgeY = 58;
              const badgeWidth = prize.name.length > 14 ? 148 : 136;

              return (
                <g key={prize.id} transform={`rotate(${centerAngle} ${CENTER} ${CENTER})`}>
                  <path
                    d={wedgePath(start, end, WEDGE_RADIUS)}
                    fill={`url(#wedge-${uid}-${index})`}
                    stroke="#fff3cf"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  {offerImage ? (
                    <>
                      <image
                        href={offerImage}
                        x={imageX}
                        y={CENTER - WEDGE_RADIUS}
                        width={imageWidth}
                        height={WEDGE_RADIUS}
                        preserveAspectRatio="xMidYMid slice"
                        clipPath={`url(#offer-clip-${uid}-${index})`}
                      />
                      <path
                        d={wedgePath(start, end, WEDGE_RADIUS)}
                        fill="none"
                        stroke="#fff3cf"
                        strokeWidth="3"
                        strokeLinejoin="round"
                      />
                      <g transform={flip ? `rotate(180 ${CENTER} ${badgeY})` : undefined}>
                        <rect
                          x={CENTER - badgeWidth / 2}
                          y={badgeY - 12}
                          width={badgeWidth}
                          height={24}
                          rx={12}
                          fill="#0b3224"
                          fillOpacity="0.92"
                          stroke="#eebc45"
                          strokeWidth="1.5"
                        />
                        <text
                          x={CENTER}
                          y={badgeY + 4}
                          textAnchor="middle"
                          fill="#fff8e8"
                          fontSize="11.5"
                          fontWeight="800"
                          style={{ fontFamily: '"DM Sans", var(--font-dm-sans), sans-serif' }}
                        >
                          {prize.name}
                        </text>
                      </g>
                    </>
                  ) : (
                    <>
                      <text
                        x={CENTER}
                        y={72}
                        textAnchor="middle"
                        fontSize="31"
                        style={{ fontFamily: '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif' }}
                        transform={flip ? `rotate(180 ${CENTER} 72)` : undefined}
                      >
                        {prize.icon}
                      </text>
                      <text
                        x={CENTER}
                        y={firstY}
                        textAnchor="middle"
                        fill={prize.textColor}
                        fontSize={firstSize}
                        fontWeight="800"
                        transform={flip ? `rotate(180 ${CENTER} ${firstY})` : undefined}
                        style={{ fontFamily: '"DM Sans", var(--font-dm-sans), sans-serif' }}
                      >
                        {firstLine}
                      </text>
                    </>
                  )}
                  {!offerImage && secondLine && (
                    <text
                      x={CENTER}
                      y={secondY}
                      textAnchor="middle"
                      fill={prize.textColor}
                      fontSize={secondSize}
                      fontWeight="700"
                      transform={flip ? `rotate(180 ${CENTER} ${secondY})` : undefined}
                      style={{ fontFamily: '"DM Sans", var(--font-dm-sans), sans-serif' }}
                    >
                      {secondLine}
                    </text>
                  )}
                </g>
              );
            })}

            {/* glossy ring */}
            <circle cx={CENTER} cy={CENTER} r={WEDGE_RADIUS} fill="none" stroke="#fff3c4" strokeOpacity="0.8" strokeWidth="3" />
            <circle cx={CENTER} cy={CENTER} r={WEDGE_RADIUS - 5} fill="none" stroke="#061f16" strokeOpacity="0.18" strokeWidth="5" />
            <circle cx={CENTER} cy={CENTER} r={60} fill="#0b3224" stroke="#eebc45" strokeWidth="4" />
          </svg>
        </motion.div>

        {/* fixed centre SPIN button */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <button
            type="button"
            onClick={onSpin}
            disabled={disabled || isSpinning}
            aria-label={isSpinning ? "Wheel is spinning" : "Spin the wheel"}
            className="group pointer-events-auto relative grid aspect-square size-[25%] cursor-pointer place-items-center rounded-full border-[3px] border-gold-300 bg-gradient-to-b from-spice-500 to-spice-700 text-cream-50 shadow-[0_0_0_5px_rgba(11,50,36,0.95),0_10px_24px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-95 disabled:hover:scale-100 sm:border-4"
          >
            <span className="pointer-events-none absolute -inset-1 rounded-full border-2 border-dashed border-gold-300/80" aria-hidden="true" />
            <span className="relative flex flex-col items-center leading-none">
              {isSpinning ? (
                <>
                  <span className="text-[8px] font-extrabold tracking-[0.2em] text-gold-200 uppercase sm:text-[10px]">
                    Good
                  </span>
                  <span className="font-display text-base font-black tracking-wide sm:text-xl">LUCK!</span>
                </>
              ) : (
                <>
                  <Sparkles className="mb-0.5 size-3.5 text-gold-200 sm:size-4" aria-hidden="true" />
                  <span className="font-display text-lg font-black tracking-wide sm:text-2xl">SPIN</span>
                  <span className="mt-0.5 text-[6.5px] font-extrabold tracking-[0.2em] text-gold-200 uppercase sm:text-[8px]">
                    Tap to play
                  </span>
                </>
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
