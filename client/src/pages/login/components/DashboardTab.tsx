import { BLUE, BLUE2, NEON } from "../constants";

interface DashboardTabProps {
  activeMockTab: string;
  mockVisible: boolean;
}

export function DashboardTab({ activeMockTab, mockVisible }: DashboardTabProps) {
  return (
    <>
      {activeMockTab === "Dashboard" && (
        <div
          key="dash"
          className="mock-tab-content"
          style={{
            padding: "12px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 9,
            height: "100%",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  color: "#fff",
                  letterSpacing: "-0.02em",
                }}
              >
                Good morning, Juan 👋
              </div>
              <div style={{ fontSize: 8, color: "rgba(255,255,255,0.28)", marginTop: 1 }}>
                Here's what's happening at Main Store today.
              </div>
            </div>
            <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
              {["Today", "Week", "Month"].map((t, i) => (
                <div
                  key={i}
                  style={{
                    padding: "3px 9px",
                    borderRadius: 6,
                    fontSize: 8,
                    fontWeight: 600,
                    background: i === 0 ? "rgba(59,130,246,0.18)" : "rgba(255,255,255,0.04)",
                    color: i === 0 ? NEON : "rgba(255,255,255,0.28)",
                    border:
                      i === 0
                        ? "1px solid rgba(59,130,246,0.30)"
                        : "1px solid rgba(255,255,255,0.06)",
                    cursor: "pointer",
                  }}
                >
                  {t}
                </div>
              ))}
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 7,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  cursor: "pointer",
                }}
              >
                🔔
              </div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 7 }}>
            {[
              {
                l: "Revenue",
                v: "₱24,850",
                d: "+12.4%",
                c: NEON,
                spark: [30, 45, 38, 60, 52, 80, 68, 92, 75, 100],
              },
              {
                l: "Orders",
                v: "137",
                d: "+8 today",
                c: "#34d399",
                spark: [50, 42, 65, 55, 70, 60, 78, 65, 85, 72],
              },
              {
                l: "Avg Order",
                v: "₱181",
                d: "+₱14 vs avg",
                c: "#a78bfa",
                spark: [60, 65, 55, 70, 62, 68, 72, 66, 74, 78],
              },
              {
                l: "Staff Active",
                v: "9/12",
                d: "3 on break",
                c: "#f59e0b",
                spark: [80, 80, 70, 70, 80, 60, 60, 80, 80, 75],
              },
            ].map((s, si) => (
              <div
                key={si}
                style={{
                  padding: "9px 11px",
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                }}
              >
                <div
                  style={{
                    fontSize: 7,
                    color: "rgba(255,255,255,0.28)",
                    fontWeight: 600,
                    textTransform: "uppercase" as const,
                    letterSpacing: "0.08em",
                  }}
                >
                  {s.l}
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "#fff",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {s.v}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-between",
                  }}
                >
                  <span style={{ fontSize: 7, color: s.c, fontWeight: 700 }}>↑ {s.d}</span>
                  <svg width="38" height="16" viewBox="0 0 38 16">
                    <polyline
                      fill="none"
                      stroke={s.c}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="200"
                      strokeDashoffset={mockVisible ? 0 : 200}
                      style={{
                        transition: `stroke-dashoffset 0.9s ease-out ${0.2 + si * 0.1}s`,
                      }}
                      points={s.spark
                        .map((v, j) => `${(j / (s.spark.length - 1)) * 38},${16 - (v / 100) * 14}`)
                        .join(" ")}
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.6fr 1fr 0.9fr",
              gap: 7,
              flex: 1,
              minHeight: 0,
            }}
          >
            <div
              style={{
                borderRadius: 10,
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.06)",
                padding: "11px 13px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 8,
                      color: "rgba(255,255,255,0.25)",
                      fontWeight: 600,
                      textTransform: "uppercase" as const,
                      letterSpacing: "0.06em",
                    }}
                  >
                    Revenue Trend
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#fff", marginTop: 1 }}>
                    ₱24,850
                  </div>
                </div>
                <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                  <div
                    style={{
                      fontSize: 7,
                      color: "#34d399",
                      fontWeight: 700,
                      background: "rgba(52,211,153,0.10)",
                      border: "1px solid rgba(52,211,153,0.20)",
                      padding: "2px 6px",
                      borderRadius: 20,
                    }}
                  >
                    ↑ 12.4%
                  </div>
                  <div
                    style={{
                      fontSize: 7,
                      color: "rgba(255,255,255,0.22)",
                      padding: "2px 6px",
                      borderRadius: 20,
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    vs yesterday
                  </div>
                </div>
              </div>
              <div style={{ flex: 1, position: "relative" }}>
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 200 65"
                  preserveAspectRatio="none"
                  style={{ overflow: "visible" }}
                >
                  <defs>
                    <linearGradient id="ag3" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={BLUE} stopOpacity="0.32" />
                      <stop offset="100%" stopColor={BLUE} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[0.25, 0.5, 0.75].map((y, gi) => (
                    <line
                      key={gi}
                      x1="0"
                      y1={y * 65}
                      x2="200"
                      y2={y * 65}
                      stroke="rgba(255,255,255,0.04)"
                      strokeWidth="1"
                    />
                  ))}
                  <path
                    d="M0,56 C10,51 20,42 35,35 C50,28 60,44 75,29 C90,14 105,25 120,17 C135,9 150,19 165,7 C175,1 190,5 200,2 L200,65 L0,65 Z"
                    fill="url(#ag3)"
                    style={{
                      opacity: mockVisible ? 1 : 0,
                      transition: "opacity 1s ease-out 0.5s",
                    }}
                  />
                  <path
                    d="M0,56 C10,51 20,42 35,35 C50,28 60,44 75,29 C90,14 105,25 120,17 C135,9 150,19 165,7 C175,1 190,5 200,2"
                    fill="none"
                    stroke={NEON}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeDasharray="500"
                    strokeDashoffset={mockVisible ? 0 : 500}
                    style={{ transition: "stroke-dashoffset 1.4s ease-out 0.3s" }}
                  />
                  <circle
                    cx="200"
                    cy="2"
                    r="3"
                    fill={NEON}
                    style={{
                      opacity: mockVisible ? 1 : 0,
                      transition: "opacity 0.3s ease-out 1.6s",
                    }}
                  />
                  <circle
                    cx="200"
                    cy="2"
                    r="6"
                    fill={NEON}
                    fillOpacity="0.18"
                    style={{
                      opacity: mockVisible ? 1 : 0,
                      transition: "opacity 0.3s ease-out 1.6s",
                    }}
                  />
                </svg>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
                {["6am", "9am", "12pm", "3pm", "6pm", "9pm", "Now"].map((d, di) => (
                  <span
                    key={di}
                    style={{
                      fontSize: 6,
                      color: "rgba(255,255,255,0.16)",
                      fontWeight: 500,
                    }}
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
            <div
              style={{
                borderRadius: 10,
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.06)",
                padding: "11px 12px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 7,
                }}
              >
                <div
                  style={{
                    fontSize: 8,
                    color: "rgba(255,255,255,0.25)",
                    fontWeight: 600,
                    textTransform: "uppercase" as const,
                    letterSpacing: "0.06em",
                  }}
                >
                  Live Orders
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <div
                    className="pdot"
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      background: "#34d399",
                      boxShadow: "0 0 5px #34d399",
                    }}
                  />
                  <span style={{ fontSize: 7, color: "#34d399", fontWeight: 600 }}>6 active</span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  overflow: "hidden",
                  flex: 1,
                }}
              >
                {[
                  {
                    id: "#4292",
                    items: "Espresso ×2, Croissant",
                    amt: "₱225",
                    status: "Ready",
                    sc: "#34d399",
                    av: "MS",
                  },
                  {
                    id: "#4291",
                    items: "Matcha Latte, Frappe",
                    amt: "₱270",
                    status: "Preparing",
                    sc: "#f59e0b",
                    av: "CR",
                  },
                  {
                    id: "#4290",
                    items: "Americano ×3, Water",
                    amt: "₱220",
                    status: "Pending",
                    sc: BLUE,
                    av: "AG",
                  },
                  {
                    id: "#4289",
                    items: "Cake Slice, Hot Choco",
                    amt: "₱185",
                    status: "Paid",
                    sc: NEON,
                    av: "JD",
                  },
                  {
                    id: "#4288",
                    items: "Croissant ×2, OJ",
                    amt: "₱175",
                    status: "Done",
                    sc: "rgba(255,255,255,0.22)",
                    av: "MS",
                  },
                ].map((o, oi) => (
                  <div
                    key={oi}
                    style={{
                      padding: "5px 7px",
                      borderRadius: 7,
                      background: "rgba(255,255,255,0.025)",
                      border: "1px solid rgba(255,255,255,0.05)",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: "rgba(59,130,246,0.18)",
                        border: "1px solid rgba(59,130,246,0.25)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 6,
                        fontWeight: 800,
                        color: NEON,
                        flexShrink: 0,
                      }}
                    >
                      {o.av}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 7, fontWeight: 700, color: NEON }}>{o.id}</div>
                      <div
                        style={{
                          fontSize: 7,
                          color: "rgba(255,255,255,0.40)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {o.items}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 8, fontWeight: 800, color: "#fff" }}>{o.amt}</div>
                      <div
                        style={{
                          fontSize: 6,
                          fontWeight: 700,
                          color: o.sc,
                          textAlign: "right" as const,
                        }}
                      >
                        {o.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              <div
                style={{
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.025)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  padding: "10px 12px",
                  flex: 1,
                }}
              >
                <div
                  style={{
                    fontSize: 8,
                    color: "rgba(255,255,255,0.25)",
                    fontWeight: 600,
                    textTransform: "uppercase" as const,
                    letterSpacing: "0.06em",
                    marginBottom: 8,
                  }}
                >
                  Top Items
                </div>
                {[
                  { name: "Espresso", sold: 48, pct: 86, c: NEON },
                  { name: "Matcha Latte", sold: 34, pct: 64, c: "#a78bfa" },
                  { name: "Croissant", sold: 29, pct: 52, c: "#34d399" },
                  { name: "Frappe", sold: 22, pct: 40, c: "#f59e0b" },
                ].map((p, pi) => (
                  <div key={pi} style={{ marginBottom: 6 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 2,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 7,
                          color: "rgba(255,255,255,0.50)",
                          fontWeight: 500,
                        }}
                      >
                        {p.name}
                      </span>
                      <span
                        style={{
                          fontSize: 7,
                          color: "rgba(255,255,255,0.28)",
                          fontWeight: 600,
                        }}
                      >
                        {p.sold}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 3,
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.06)",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          borderRadius: 999,
                          width: mockVisible ? `${p.pct}%` : "0%",
                          background: `linear-gradient(90deg,${p.c}88,${p.c})`,
                          transition: `width 0.8s ease-out ${0.3 + pi * 0.12}s`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.025)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  padding: "10px 12px",
                }}
              >
                <div
                  style={{
                    fontSize: 8,
                    color: "rgba(255,255,255,0.25)",
                    fontWeight: 600,
                    textTransform: "uppercase" as const,
                    letterSpacing: "0.06em",
                    marginBottom: 6,
                  }}
                >
                  Payment Mix
                </div>
                {[
                  { method: "GCash", pct: 52, c: BLUE },
                  { method: "Cash", pct: 31, c: "#34d399" },
                  { method: "Card", pct: 17, c: "#a78bfa" },
                ].map((p, pi) => (
                  <div key={pi} style={{ marginBottom: 5 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 1,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 7,
                          color: "rgba(255,255,255,0.38)",
                          fontWeight: 500,
                        }}
                      >
                        {p.method}
                      </span>
                      <span
                        style={{
                          fontSize: 7,
                          color: "rgba(255,255,255,0.55)",
                          fontWeight: 700,
                        }}
                      >
                        {p.pct}%
                      </span>
                    </div>
                    <div
                      style={{
                        height: 3,
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.06)",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          borderRadius: 999,
                          width: mockVisible ? `${p.pct}%` : "0%",
                          background: p.c,
                          transition: `width 0.7s ease-out ${0.5 + pi * 0.1}s`,
                        }}
                      />
                    </div>
                  </div>
                ))}
                <div
                  style={{
                    marginTop: 8,
                    paddingTop: 7,
                    borderTop: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span
                      style={{
                        fontSize: 7,
                        color: "rgba(255,255,255,0.28)",
                        fontWeight: 500,
                      }}
                    >
                      Today's goal
                    </span>
                    <span style={{ fontSize: 7, color: NEON, fontWeight: 700 }}>83%</span>
                  </div>
                  <div
                    style={{
                      height: 4,
                      borderRadius: 999,
                      background: "rgba(255,255,255,0.06)",
                      marginTop: 4,
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        borderRadius: 999,
                        width: mockVisible ? "83%" : "0%",
                        background: `linear-gradient(90deg,${BLUE2},${NEON})`,
                        transition: "width 1s ease-out 0.8s",
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 6, color: "rgba(255,255,255,0.20)", marginTop: 3 }}>
                    ₱24,850 / ₱30,000
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
