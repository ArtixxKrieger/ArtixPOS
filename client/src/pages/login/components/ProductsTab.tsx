import { BLUE, BLUE2, NEON } from "../constants";

interface ProductsTabProps {
  activeMockTab: string;
}

export function ProductsTab({ activeMockTab }: ProductsTabProps) {
  return (
    <>
      {activeMockTab === "Products" && (
        <div
          key="products"
          className="mock-tab-content"
          style={{
            padding: "12px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            height: "100%",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>
              Products{" "}
              <span style={{ color: "rgba(255,255,255,0.28)", fontWeight: 500, fontSize: 8 }}>
                24 items
              </span>
            </div>
            <div style={{ display: "flex", gap: 5 }}>
              <div
                style={{
                  padding: "4px 9px",
                  borderRadius: 7,
                  fontSize: 7,
                  fontWeight: 600,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  color: "rgba(255,255,255,0.40)",
                  cursor: "pointer",
                }}
              >
                ↑ Import
              </div>
              <div
                style={{
                  background: `linear-gradient(135deg,${BLUE},${BLUE2})`,
                  borderRadius: 7,
                  padding: "4px 10px",
                  fontSize: 7,
                  fontWeight: 700,
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                + Add
              </div>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 5,
              flex: 1,
              overflow: "hidden",
            }}
          >
            {[
              {
                e: "☕",
                name: "Espresso",
                cat: "Coffee",
                price: 80,
                cost: 18,
                stock: 48,
                c: NEON,
                low: false,
              },
              {
                e: "🍵",
                name: "Matcha Latte",
                cat: "Tea",
                price: 120,
                cost: 32,
                stock: 34,
                c: "#34d399",
                low: false,
              },
              {
                e: "🥤",
                name: "Frappe",
                cat: "Blended",
                price: 150,
                cost: 45,
                stock: 22,
                c: "#a78bfa",
                low: false,
              },
              {
                e: "🥐",
                name: "Croissant",
                cat: "Pastry",
                price: 65,
                cost: 20,
                stock: 15,
                c: "#f59e0b",
                low: false,
              },
              {
                e: "🍰",
                name: "Cake Slice",
                cat: "Dessert",
                price: 95,
                cost: 28,
                stock: 8,
                c: "#fb7185",
                low: true,
              },
              {
                e: "🧃",
                name: "Fresh Juice",
                cat: "Drinks",
                price: 45,
                cost: 12,
                stock: 60,
                c: BLUE,
                low: false,
              },
            ].map((p, pi) => {
              const margin = Math.round(((p.price - p.cost) / p.price) * 100);
              return (
                <div
                  key={pi}
                  style={{
                    borderRadius: 9,
                    background: "rgba(255,255,255,0.025)",
                    border: p.low
                      ? "1px solid rgba(251,113,133,0.20)"
                      : "1px solid rgba(255,255,255,0.06)",
                    padding: "7px 10px",
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                  }}
                >
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 7,
                      background: `${p.c}18`,
                      border: `1px solid ${p.c}33`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    {p.e}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <span style={{ fontSize: 8, fontWeight: 700, color: "#fff" }}>{p.name}</span>
                      <span
                        style={{
                          fontSize: 6,
                          color: "rgba(255,255,255,0.28)",
                          background: "rgba(255,255,255,0.05)",
                          borderRadius: 4,
                          padding: "1px 5px",
                        }}
                      >
                        {p.cat}
                      </span>
                      {p.low && (
                        <span
                          style={{
                            fontSize: 6,
                            color: "#fb7185",
                            background: "rgba(251,113,133,0.12)",
                            borderRadius: 4,
                            padding: "1px 5px",
                            fontWeight: 700,
                          }}
                        >
                          LOW STOCK
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" as const, flexShrink: 0 }}>
                    <div style={{ fontSize: 9, fontWeight: 800, color: p.c }}>₱{p.price}</div>
                    <div style={{ fontSize: 6, color: "rgba(255,255,255,0.25)" }}>
                      Cost ₱{p.cost}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" as const, flexShrink: 0, minWidth: 36 }}>
                    <div style={{ fontSize: 8, fontWeight: 700, color: "#34d399" }}>{margin}%</div>
                    <div style={{ fontSize: 6, color: "rgba(255,255,255,0.22)" }}>margin</div>
                  </div>
                  <div style={{ textAlign: "right" as const, flexShrink: 0, minWidth: 28 }}>
                    <div
                      style={{
                        fontSize: 8,
                        fontWeight: 700,
                        color: p.stock <= 10 ? "#fb7185" : "rgba(255,255,255,0.55)",
                      }}
                    >
                      {p.stock}
                    </div>
                    <div style={{ fontSize: 6, color: "rgba(255,255,255,0.22)" }}>stock</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
