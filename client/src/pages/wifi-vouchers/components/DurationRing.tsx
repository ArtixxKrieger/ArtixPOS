import { formatDuration, getDurationColor } from "../utils";

export function DurationRing({ minutes, size = 140 }: { minutes: number; size?: number }) {
  const maxMin = 480;
  const progress = Math.min(minutes / maxMin, 1);
  const color = getDurationColor(minutes);
  const { shortLabel } = formatDuration(minutes);
  const cx = size / 2,
    cy = size / 2;
  const r = size / 2 - 10;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - progress);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={6}
          className="text-muted/30"
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color.ring}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: "stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1), stroke 0.4s ease",
            filter: `drop-shadow(0 0 6px ${color.glow})`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className={`text-[11px] font-black leading-none ${color.text}`}>{shortLabel}</p>
        <p className="text-[8px] text-muted-foreground mt-0.5 font-medium">session</p>
      </div>
    </div>
  );
}
