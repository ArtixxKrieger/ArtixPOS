import { NEON } from "../constants";

export function DashboardMockup() {
  const bars = [40, 65, 50, 80, 55, 92, 68, 78, 50, 100, 72, 88];
  const dashMockup = (
    <div
      className="gsap-dash-card"
      style={{
        borderRadius: 18,
        overflow: "hidden",
        border: "1px solid rgba(59,130,246,0.20)",
        background: "rgba(17,17,17,0.96)",
        boxShadow: "0 32px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(59,130,246,0.06)",
        backdropFilter: "blur(20px)",
        transformStyle: "preserve-3d",
        willChange: "transform",
      }}
    >
      <div
        style={{
          padding: "10px 16px",
          background: "rgba(59,130,246,0.06)",
          borderBottom: "1px solid rgba(59,130,246,0.10)",
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <div
          style={{ width: 8, height: 8, borderRadius: "50%", background: "rgba(239,68,68,0.55)" }}
        />
        <div
          style={{ width: 8, height: 8, borderRadius: "50%", background: "rgba(251,191,36,0.55)" }}
        />
        <div
          style={{ width: 8, height: 8, borderRadius: "50%", background: "rgba(34,197,94,0.45)" }}
        />
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 9, color: "rgba(255,255,255,0.22)", fontWeight: 500 }}>
          Dashboard · ArtixPOS
        </span>
      </div>
      <div style={{ padding: "16px 18px" }}>
        <div
          className="gsap-d-l1"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 8,
            marginBottom: 14,
          }}
        >
          {[
            { l: "Today's Sales", v: "24,850", d: "+12%", c: NEON },
            { l: "Orders", v: "137", d: "+8%", c: "#34d399" },
            { l: "Active Staff", v: "9 / 12", d: "3 available", c: "#a78bfa" },
          ].map((s, i) => (
            <div
              key={i}
              style={{
                padding: "10px 11px",
                borderRadius: 10,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
                transition: "background 0.2s",
              }}
            >
              <div
                style={{
                  fontSize: 8,
                  color: "rgba(255,255,255,0.35)",
                  fontWeight: 600,
                  marginBottom: 4,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {s.l}
              </div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#fff", marginBottom: 3 }}>
                {s.v}
              </div>
              <div style={{ fontSize: 9, color: s.c, fontWeight: 700 }}>{s.d}</div>
            </div>
          ))}
        </div>
        <div
          className="gsap-d-l2"
          style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 34, marginBottom: 12 }}
        >
          {bars.map((h, i) => (
            <div
              key={i}
              className="dash-bar"
              style={{
                flex: 1,
                borderRadius: 3,
                height: `${h}%`,
                background: `rgba(59,130,246,${0.15 + (h / 100) * 0.55})`,
              }}
            />
          ))}
        </div>
        <div className="gsap-d-l3" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {[
            { l: "POS", v: "Live", c: NEON },
            { l: "Offline", v: "Ready", c: "#34d399" },
            { l: "AI", v: "Active", c: "#a78bfa" },
            { l: "2 Branches", v: "Synced", c: "#f59e0b" },
          ].map((p, i) => (
            <div
              key={i}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "4px 10px",
                borderRadius: 20,
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                transition: "background 0.2s",
              }}
            >
              <div
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: p.c,
                  boxShadow: `0 0 6px ${p.c}`,
                }}
              />
              <span style={{ fontSize: 9.5, color: "rgba(255,255,255,0.45)", fontWeight: 500 }}>
                {p.l}
              </span>
              <span style={{ fontSize: 9.5, color: "#fff", fontWeight: 700 }}>{p.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return dashMockup;
}
