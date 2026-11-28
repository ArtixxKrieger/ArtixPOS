export function LandingSecurity() {
  return (
    <section
      id="security"
      className="scroll-section lp-section-lazy"
      style={{
        position: "relative",
        zIndex: 1,
        borderTop: "1px solid rgba(59,130,246,0.07)",
        borderBottom: "1px solid rgba(59,130,246,0.07)",
      }}
    >
      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 860,
          margin: "0 auto",
          padding: "80px 32px",
        }}
      >
        <div className="sr" style={{ textAlign: "center", marginBottom: 48 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#34d399",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              marginBottom: 12,
            }}
          >
            Security
          </div>
          <h2
            style={{
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              margin: "0 0 12px",
              lineHeight: 1.1,
            }}
          >
            Built for businesses that handle real money.
          </h2>
          <p
            style={{
              fontSize: 14.5,
              color: "rgba(255,255,255,0.40)",
              maxWidth: 440,
              margin: "0 auto",
              lineHeight: 1.65,
            }}
          >
            When cash and staff are involved, accountability is not optional.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div className="sr sr-left sr-d1 sec-card-pink">
            <div style={{ height: 3, background: "linear-gradient(90deg, #f472b6, #e879f9)" }} />
            <div style={{ padding: "36px 36px 40px" }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  background: "rgba(244,114,182,0.10)",
                  border: "1px solid rgba(244,114,182,0.22)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#f472b6",
                  marginBottom: 20,
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#fff",
                  marginBottom: 14,
                  letterSpacing: "-0.02em",
                  lineHeight: 1.2,
                }}
              >
                Every action leaves a permanent record. Nobody can delete it.
              </div>
              <p
                style={{
                  fontSize: 14,
                  color: "rgba(255,255,255,0.50)",
                  lineHeight: 1.78,
                  margin: "0 0 20px",
                }}
              >
                A cashier voids a sale. A manager gives an unauthorized discount. A staff account
                quietly gets promoted. In most POS systems, these things happen and then they
                disappear.
              </p>
              <p
                style={{
                  fontSize: 14,
                  color: "rgba(255,255,255,0.68)",
                  lineHeight: 1.78,
                  margin: "0 0 28px",
                }}
              >
                In ArtixPOS, every void, refund, discount, permission change, and login is
                permanently logged with a timestamp and who did it. Staff can't delete it. Managers
                can't delete it. We can't delete it either. That record will always be there.
              </p>
              <div
                style={{
                  padding: "14px 18px",
                  borderRadius: 12,
                  background: "rgba(244,114,182,0.07)",
                  border: "1px solid rgba(244,114,182,0.20)",
                }}
              >
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.65 }}>
                  When staff handle your cash every day, you need a history that can't be cleaned up
                  before you look at it.
                </div>
              </div>
            </div>
          </div>

          <div className="sr sr-right sr-d1 sec-card-blue">
            <div style={{ height: 3, background: "linear-gradient(90deg, #0ea5e9, #38bdf8)" }} />
            <div style={{ padding: "36px 36px 40px" }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  background: "rgba(14,165,233,0.10)",
                  border: "1px solid rgba(14,165,233,0.22)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#38bdf8",
                  marginBottom: 20,
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#fff",
                  marginBottom: 14,
                  letterSpacing: "-0.02em",
                  lineHeight: 1.2,
                }}
              >
                Remove a staff account and they're locked out instantly — on every device.
              </div>
              <p
                style={{
                  fontSize: 14,
                  color: "rgba(255,255,255,0.50)",
                  lineHeight: 1.78,
                  margin: "0 0 20px",
                }}
              >
                Staff turnover is common in most businesses. When someone leaves, you need their
                access gone immediately — not in an hour, not after their session expires.
              </p>
              <p
                style={{
                  fontSize: 14,
                  color: "rgba(255,255,255,0.68)",
                  lineHeight: 1.78,
                  margin: "0 0 28px",
                }}
              >
                The moment you deactivate an account in ArtixPOS, every active session for that
                person is terminated. It doesn't matter if they're logged in on their phone, a shop
                tablet, or their home computer. They're out.
              </p>
              <div
                style={{
                  padding: "14px 18px",
                  borderRadius: 12,
                  background: "rgba(14,165,233,0.07)",
                  border: "1px solid rgba(14,165,233,0.18)",
                }}
              >
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.65 }}>
                  Most systems let old sessions linger for hours. We kill them the second you pull
                  access.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
