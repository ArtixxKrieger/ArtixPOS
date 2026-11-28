import { BLUE, NEON } from "../constants";

interface OrdersTabProps {
  activeMockTab: string;
}

export function OrdersTab({ activeMockTab }: OrdersTabProps) {
  return (
    <>
      {activeMockTab === "Orders" && (
        <div
          key="orders"
          className="mock-tab-content"
          style={{
            padding: "12px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 7,
            height: "100%",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", gap: 5 }}>
              {[
                { l: "All", n: 12 },
                { l: "Pending", n: 4 },
                { l: "Preparing", n: 5 },
                { l: "Ready", n: 3 },
              ].map((tab, ti) => (
                <div
                  key={ti}
                  style={{
                    padding: "3px 9px",
                    borderRadius: 20,
                    fontSize: 7,
                    fontWeight: 600,
                    background: ti === 0 ? "rgba(59,130,246,0.18)" : "rgba(255,255,255,0.04)",
                    color: ti === 0 ? NEON : "rgba(255,255,255,0.30)",
                    border:
                      ti === 0
                        ? "1px solid rgba(59,130,246,0.25)"
                        : "1px solid rgba(255,255,255,0.06)",
                    cursor: "pointer",
                  }}
                >
                  {tab.l} <span style={{ opacity: 0.55 }}>·{tab.n}</span>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 7, color: "rgba(255,255,255,0.22)", fontWeight: 500 }}>
              Auto-refresh 30s
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 5,
              overflow: "hidden",
              flex: 1,
            }}
          >
            {[
              {
                id: "#4295",
                table: "Table 4",
                items: "Espresso ×2, Matcha Latte",
                amt: "₱320",
                status: "Pending",
                sc: "#f59e0b",
                time: "1m",
                av: "MS",
                urgent: true,
              },
              {
                id: "#4294",
                table: "Table 2",
                items: "Frappe, Cake Slice, Water ×2",
                amt: "₱265",
                status: "Preparing",
                sc: BLUE,
                time: "4m",
                av: "CR",
                urgent: false,
              },
              {
                id: "#4293",
                table: "Takeaway",
                items: "Americano ×3, Croissant ×2",
                amt: "₱435",
                status: "Ready",
                sc: "#34d399",
                time: "7m",
                av: "AG",
                urgent: false,
              },
              {
                id: "#4292",
                table: "Table 7",
                items: "Hot Choco, Muffin, OJ",
                amt: "₱260",
                status: "Paid",
                sc: NEON,
                time: "11m",
                av: "JD",
                urgent: false,
              },
              {
                id: "#4291",
                table: "Table 1",
                items: "Espresso, BLT Sandwich",
                amt: "₱245",
                status: "Done",
                sc: "rgba(255,255,255,0.22)",
                time: "18m",
                av: "MS",
                urgent: false,
              },
            ].map((o, oi) => (
              <div
                key={oi}
                style={{
                  padding: "7px 10px",
                  borderRadius: 9,
                  background: o.urgent ? "rgba(245,158,11,0.06)" : "rgba(255,255,255,0.025)",
                  border: o.urgent
                    ? "1px solid rgba(245,158,11,0.18)"
                    : "1px solid rgba(255,255,255,0.06)",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: "rgba(59,130,246,0.18)",
                    border: "1px solid rgba(59,130,246,0.22)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 7,
                    fontWeight: 800,
                    color: NEON,
                    flexShrink: 0,
                  }}
                >
                  {o.av}
                </div>
                <div style={{ flexShrink: 0 }}>
                  <div style={{ fontSize: 9, fontWeight: 800, color: NEON }}>{o.id}</div>
                  <div style={{ fontSize: 7, color: "rgba(255,255,255,0.28)", marginTop: 1 }}>
                    {o.table}
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 7,
                      color: "rgba(255,255,255,0.50)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {o.items}
                  </div>
                </div>
                <div style={{ textAlign: "right" as const, flexShrink: 0 }}>
                  <div style={{ fontSize: 9, fontWeight: 800, color: "#fff" }}>{o.amt}</div>
                  <div style={{ fontSize: 6, color: "rgba(255,255,255,0.22)", marginTop: 1 }}>
                    {o.time} ago
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 7,
                    fontWeight: 700,
                    color: o.sc,
                    padding: "2px 7px",
                    borderRadius: 20,
                    background: "rgba(255,255,255,0.04)",
                    border: `1px solid ${o.sc}44`,
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  {o.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
