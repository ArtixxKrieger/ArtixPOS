import { BLUE, BLUE2, NEON } from "../constants";

interface PosTabProps {
  activeMockTab: string;
  posCart: Array<{ e: string; name: string; price: number; qty: number }>;
  posCharging: boolean;
  posHighlight: number;
}

export function PosTab({ activeMockTab, posCart, posCharging, posHighlight }: PosTabProps) {
  return (
    <>
      {activeMockTab === "POS" && (
        <div
          key="pos"
          className="mock-tab-content"
          style={{ display: "flex", height: "100%", overflow: "hidden" }}
        >
          <div
            style={{
              flex: 1,
              padding: "10px 12px",
              display: "flex",
              flexDirection: "column",
              gap: 7,
              overflow: "hidden",
            }}
          >
            <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
              <div
                style={{
                  flex: 1,
                  height: 26,
                  borderRadius: 8,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "0 10px",
                }}
              >
                <span style={{ fontSize: 9, color: "rgba(255,255,255,0.20)" }}>🔍</span>
                <span style={{ fontSize: 8, color: "rgba(255,255,255,0.20)" }}>
                  Search products…
                </span>
              </div>
              <div
                style={{
                  height: 26,
                  padding: "0 10px",
                  borderRadius: 8,
                  background: "rgba(59,130,246,0.12)",
                  border: "1px solid rgba(59,130,246,0.22)",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  cursor: "pointer",
                }}
              >
                <span style={{ fontSize: 9 }}>📷</span>
                <span style={{ fontSize: 7, color: NEON, fontWeight: 600 }}>Scan</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 5 }}>
              {["All", "Drinks", "Food", "Snacks", "Desserts"].map((c, ci) => (
                <div
                  key={ci}
                  style={{
                    padding: "2px 8px",
                    borderRadius: 20,
                    fontSize: 7,
                    fontWeight: 600,
                    background: ci === 0 ? "rgba(59,130,246,0.18)" : "rgba(255,255,255,0.04)",
                    color: ci === 0 ? NEON : "rgba(255,255,255,0.30)",
                    border:
                      ci === 0
                        ? "1px solid rgba(59,130,246,0.25)"
                        : "1px solid rgba(255,255,255,0.06)",
                    cursor: "pointer",
                  }}
                >
                  {c}
                </div>
              ))}
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                gap: 7,
                flex: 1,
              }}
            >
              {[
                { e: "☕", name: "Espresso", price: 80, stock: 48 },
                { e: "🍵", name: "Matcha Latte", price: 120, stock: 34 },
                { e: "🥤", name: "Frappe", price: 150, stock: 22 },
                { e: "🥐", name: "Croissant", price: 65, stock: 15 },
                { e: "🍰", name: "Cake Slice", price: 95, stock: 8 },
                { e: "💧", name: "Water", price: 25, stock: 60 },
              ].map((p, pi) => {
                const hl = posHighlight === pi;
                return (
                  <div
                    key={pi}
                    style={{
                      borderRadius: 10,
                      background: hl ? "rgba(59,130,246,0.18)" : "rgba(255,255,255,0.03)",
                      border: hl
                        ? "1px solid rgba(59,130,246,0.42)"
                        : "1px solid rgba(255,255,255,0.07)",
                      padding: "8px 6px 6px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 3,
                      cursor: "pointer",
                      transition: "all 0.22s",
                      position: "relative",
                      transform: hl ? "scale(1.04)" : "scale(1)",
                    }}
                  >
                    {p.stock <= 10 && (
                      <div
                        style={{
                          position: "absolute",
                          top: 4,
                          right: 4,
                          fontSize: 5,
                          fontWeight: 700,
                          color: "#f59e0b",
                          background: "rgba(245,158,11,0.15)",
                          border: "1px solid rgba(245,158,11,0.30)",
                          borderRadius: 4,
                          padding: "1px 4px",
                        }}
                      >
                        LOW
                      </div>
                    )}
                    <div style={{ fontSize: 20, lineHeight: 1 }}>{p.e}</div>
                    <div
                      style={{
                        fontSize: 7,
                        fontWeight: 700,
                        color: "rgba(255,255,255,0.75)",
                        textAlign: "center" as const,
                      }}
                    >
                      {p.name}
                    </div>
                    <div
                      style={{
                        fontSize: 9,
                        fontWeight: 800,
                        color: hl ? NEON : "rgba(255,255,255,0.85)",
                      }}
                    >
                      ₱{p.price}
                    </div>
                    <div style={{ fontSize: 6, color: "rgba(255,255,255,0.20)" }}>
                      Stock: {p.stock}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div
            style={{
              width: 132,
              borderLeft: "1px solid rgba(255,255,255,0.06)",
              background: "rgba(0,0,0,0.15)",
              display: "flex",
              flexDirection: "column",
              padding: "10px 9px",
              gap: 4,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 3,
              }}
            >
              <div
                style={{
                  fontSize: 8,
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.35)",
                  textTransform: "uppercase" as const,
                  letterSpacing: "0.08em",
                }}
              >
                Cart
              </div>
              <div
                style={{
                  fontSize: 7,
                  color: NEON,
                  fontWeight: 700,
                  background: "rgba(59,130,246,0.12)",
                  border: "1px solid rgba(59,130,246,0.20)",
                  borderRadius: 10,
                  padding: "1px 7px",
                }}
              >
                {posCart.reduce((a, i) => a + i.qty, 0)} items
              </div>
            </div>
            {posCart.length === 0 ? (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  gap: 5,
                }}
              >
                <span style={{ fontSize: 22, opacity: 0.2 }}>🛒</span>
                <span
                  style={{
                    fontSize: 7,
                    color: "rgba(255,255,255,0.18)",
                    textAlign: "center" as const,
                  }}
                >
                  Tap a product to add to cart
                </span>
              </div>
            ) : (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                  overflow: "hidden",
                }}
              >
                {posCart.map((item) => (
                  <div
                    key={item.name}
                    style={{
                      borderRadius: 7,
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.07)",
                      padding: "5px 7px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 7,
                          fontWeight: 600,
                          color: "rgba(255,255,255,0.75)",
                        }}
                      >
                        {item.e} {item.name}
                      </span>
                      <span
                        style={{
                          fontSize: 7,
                          fontWeight: 800,
                          color: "rgba(255,255,255,0.40)",
                          background: "rgba(255,255,255,0.06)",
                          borderRadius: 4,
                          padding: "0 4px",
                        }}
                      >
                        ×{item.qty}
                      </span>
                    </div>
                    <div style={{ fontSize: 8, fontWeight: 800, color: NEON, marginTop: 2 }}>
                      ₱{item.price * item.qty}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div
              style={{
                borderTop: "1px solid rgba(255,255,255,0.07)",
                paddingTop: 7,
                marginTop: 2,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 2,
                }}
              >
                <span style={{ fontSize: 7, color: "rgba(255,255,255,0.28)" }}>Subtotal</span>
                <span style={{ fontSize: 7, color: "rgba(255,255,255,0.45)" }}>
                  ₱{posCart.reduce((a, i) => a + i.price * i.qty, 0)}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 7,
                }}
              >
                <span style={{ fontSize: 9, fontWeight: 700, color: "#fff" }}>Total</span>
                <span style={{ fontSize: 9, fontWeight: 800, color: NEON }}>
                  ₱{posCart.reduce((a, i) => a + i.price * i.qty, 0)}
                </span>
              </div>
              <div
                style={{
                  background: posCharging
                    ? `linear-gradient(135deg,#34d399,#059669)`
                    : `linear-gradient(135deg,${BLUE},${BLUE2})`,
                  borderRadius: 8,
                  padding: "7px 0",
                  textAlign: "center" as const,
                  fontSize: 8,
                  fontWeight: 800,
                  color: "#fff",
                  cursor: "pointer",
                  transition: "background 0.4s ease",
                  boxShadow: posCharging
                    ? "0 4px 14px rgba(52,211,153,0.35)"
                    : `0 4px 14px rgba(59,130,246,0.35)`,
                }}
              >
                {posCharging
                  ? "✓ Processing…"
                  : `Charge ₱${posCart.reduce((a, i) => a + i.price * i.qty, 0)}`}
              </div>
              <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                {["Cash", "GCash", "Card"].map((m, mi) => (
                  <div
                    key={mi}
                    style={{
                      flex: 1,
                      textAlign: "center" as const,
                      fontSize: 6,
                      fontWeight: 600,
                      padding: "3px 0",
                      borderRadius: 5,
                      background: mi === 1 ? "rgba(59,130,246,0.15)" : "rgba(255,255,255,0.04)",
                      color: mi === 1 ? NEON : "rgba(255,255,255,0.28)",
                      border:
                        mi === 1
                          ? "1px solid rgba(59,130,246,0.25)"
                          : "1px solid rgba(255,255,255,0.06)",
                      cursor: "pointer",
                    }}
                  >
                    {m}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
