import { BLUE, CARD, NEON } from "../constants";

export function LandingDevices() {
  return (
    <section
      id="devices"
      className="scroll-section"
      style={{
        position: "relative",
        zIndex: 1,
        background: "rgba(255,255,255,0.018)",
        borderTop: "1px solid rgba(59,130,246,0.07)",
        borderBottom: "1px solid rgba(59,130,246,0.07)",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "88px 32px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 72,
          alignItems: "center",
        }}
      >
        <div>
          <div
            className="sr sr-left"
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: BLUE,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginBottom: 14,
            }}
          >
            Works everywhere
          </div>
          <h2
            className="sr sr-left sr-d1"
            style={{
              fontSize: 38,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              margin: "0 0 16px",
              lineHeight: 1.1,
            }}
          >
            Your team uses it on
            <br />
            whatever they have.
          </h2>
          <p
            className="sr sr-left sr-d2"
            style={{
              fontSize: 15,
              color: "rgba(255,255,255,0.44)",
              lineHeight: 1.75,
              marginBottom: 32,
              maxWidth: 400,
            }}
          >
            Cashiers use a tablet at the counter. Managers check analytics on a laptop. Owners
            monitor sales on their phone. All synced, all real-time.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              {
                svg: (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                    <line x1="12" y1="18" x2="12.01" y2="18" />
                  </svg>
                ),
                d: "Phone",
                sub: "Full POS, approvals, and push notifications",
              },
              {
                svg: (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                    <line x1="1" y1="10" x2="23" y2="10" />
                  </svg>
                ),
                d: "Tablet",
                sub: "Best cashier screen — fast, touch-optimized",
              },
              {
                svg: (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                    <line x1="8" y1="21" x2="16" y2="21" />
                    <line x1="12" y1="17" x2="12" y2="21" />
                  </svg>
                ),
                d: "Laptop",
                sub: "Analytics, management, and back-office",
              },
              {
                svg: (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                    <line x1="8" y1="21" x2="16" y2="21" />
                    <line x1="12" y1="17" x2="12" y2="21" />
                    <polyline points="2 20 22 20" />
                  </svg>
                ),
                d: "Desktop",
                sub: "Kitchen display, kiosk mode, multi-window",
              },
            ].map((dev, i) => (
              <div
                key={i}
                className={`sr sr-left sr-d${i + 2}`}
                style={{ display: "flex", alignItems: "center", gap: 14 }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 13,
                    background: "rgba(59,130,246,0.09)",
                    border: "1px solid rgba(59,130,246,0.18)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: NEON,
                    flexShrink: 0,
                  }}
                >
                  {dev.svg}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>{dev.d}</div>
                  <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.38)", marginTop: 2 }}>
                    {dev.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {[
            {
              label: "Offline POS",
              desc: "Sells even with no connection. Auto-syncs when you're back online.",
              color: NEON,
            },
            {
              label: "Install as App",
              desc: "Add to home screen — behaves like a native app, no app store needed.",
              color: "#34d399",
            },
            {
              label: "Wireless Printing",
              desc: "Print to Bluetooth or network thermal printers from any device.",
              color: "#a78bfa",
            },
            {
              label: "Push Notifications",
              desc: "Get alerts when stock runs low, staff clock in, or daily sales targets are hit.",
              color: "#f59e0b",
            },
          ].map((c, i) => (
            <div
              key={i}
              className={`sr sr-right sr-d${i + 1} dcard`}
              style={{
                padding: "20px",
                borderRadius: 14,
                background: CARD,
                border: "1px solid rgba(59,130,246,0.11)",
              }}
            >
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: c.color,
                  boxShadow: `0 0 10px ${c.color}`,
                  marginBottom: 11,
                }}
              />
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "#fff", marginBottom: 7 }}>
                {c.label}
              </div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.38)", lineHeight: 1.65 }}>
                {c.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
