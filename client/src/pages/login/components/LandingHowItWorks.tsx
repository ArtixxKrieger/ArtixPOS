import { BLUE, NEON, type AuthMode } from "../constants";

interface LandingHowItWorksProps {
  openPanel: (m?: AuthMode) => void;
}

export function LandingHowItWorks({ openPanel }: LandingHowItWorksProps) {
  return (
    <section
      className="scroll-section lp-section-lazy"
      style={{ position: "relative", zIndex: 1, borderTop: "1px solid rgba(59,130,246,0.07)" }}
    >
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "80px 32px" }}>
        <div className="sr" style={{ textAlign: "center", marginBottom: 56 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: NEON,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              marginBottom: 12,
            }}
          >
            How it works
          </div>
          <h2
            style={{
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              margin: "0 0 10px",
              lineHeight: 1.1,
            }}
          >
            Up and running in under 10 minutes.
          </h2>
          <p
            style={{
              fontSize: 14.5,
              color: "rgba(255,255,255,0.38)",
              maxWidth: 400,
              margin: "0 auto",
              lineHeight: 1.65,
            }}
          >
            No installation. No hardware required. Just a browser and your products.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 0,
            position: "relative",
          }}
        >
          <div
            className="gsap-hiw-line"
            style={{
              position: "absolute",
              top: 32,
              left: "12.5%",
              right: "12.5%",
              height: 1,
              background:
                "linear-gradient(90deg, transparent, rgba(59,130,246,0.20), rgba(59,130,246,0.20), transparent)",
              zIndex: 0,
            }}
          />
          {[
            {
              step: "01",
              svg: (
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                  <line x1="19" y1="8" x2="19" y2="14" />
                  <line x1="22" y1="11" x2="16" y2="11" />
                </svg>
              ),
              title: "Create your account",
              body: "Sign up free in 2 minutes. No credit card, no setup fee, no expiry on the free plan.",
              color: BLUE,
            },
            {
              step: "02",
              svg: (
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                  <line x1="12" y1="22.08" x2="12" y2="12" />
                </svg>
              ),
              title: "Add your products",
              body: "Enter products manually or import a list. Set prices, categories, and stock levels.",
              color: "#34d399",
            },
            {
              step: "03",
              svg: (
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
              ),
              title: "Make your first sale",
              body: "Open the POS on any device — phone, tablet, or desktop. Works even without internet.",
              color: "#a78bfa",
            },
            {
              step: "04",
              svg: (
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
              ),
              title: "Watch your business",
              body: "Sales, inventory, staff activity, and expenses — all updating in real time, one screen.",
              color: "#f59e0b",
            },
          ].map((item, i) => (
            <div
              key={i}
              className={`sr sr-d${i + 1} lp-step`}
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                padding: "0 20px",
              }}
            >
              <div
                className="lp-step-circle"
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  background: "rgba(24,24,27,0.95)",
                  border: `1.5px solid ${item.color}40`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 24,
                  flexShrink: 0,
                  position: "relative",
                  color: item.color,
                }}
              >
                {item.svg}
                <div
                  style={{
                    position: "absolute",
                    top: -8,
                    right: -8,
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    background: item.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 900, color: "#09090b" }}>
                    {item.step}
                  </span>
                </div>
              </div>
              <div
                className="lp-step-title"
                style={{ fontSize: 15, fontWeight: 800, marginBottom: 10, lineHeight: 1.3 }}
              >
                {item.title}
              </div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.42)", lineHeight: 1.7 }}>
                {item.body}
              </div>
            </div>
          ))}
        </div>

        <div className="sr sr-d4" style={{ textAlign: "center", marginTop: 52 }}>
          <button
            onClick={() => openPanel("register")}
            className="cta-primary"
            data-testid="button-how-it-works-cta"
          >
            Start for free, no card needed
          </button>
        </div>
      </div>
    </section>
  );
}
