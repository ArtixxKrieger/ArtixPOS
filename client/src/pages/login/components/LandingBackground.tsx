import { BLUE } from "../constants";

export function LandingBackground() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
      <div
        className="lp-orb"
        style={{
          position: "absolute",
          width: 1000,
          height: 1000,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 58%)",
          top: -380,
          left: -280,
        }}
      />
      <div
        className="lp-orb-b"
        style={{
          position: "absolute",
          width: 660,
          height: 660,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(96,165,250,0.04) 0%, transparent 60%)",
          bottom: -100,
          right: -140,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background: `linear-gradient(90deg,transparent,${BLUE},transparent)`,
        }}
      />
    </div>
  );
}
