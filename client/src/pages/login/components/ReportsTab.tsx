import { BLUE, NEON } from "../constants";

interface ReportsTabProps {
  activeMockTab: string;
  mockVisible: boolean;
}

export function ReportsTab({ activeMockTab, mockVisible }: ReportsTabProps) {
  return (
    <>
      {activeMockTab === "Reports" && (
        <div
          key="reports"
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
          <div style={{ display: "flex", gap: 7, flexShrink: 0 }}>
            {[
              { l: "This Week", v: "₱134,200", d: "+18% vs last", c: NEON },
              { l: "Best Day", v: "Thursday", d: "₱28,500 revenue", c: "#a78bfa" },
              { l: "Daily Avg", v: "₱19,171", d: "7-day rolling avg", c: "#34d399" },
            ].map((m, mi) => (
              <div
                key={mi}
                style={{
                  flex: 1,
                  borderRadius: 9,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  padding: "9px 11px",
                }}
              >
                <div
                  style={{
                    fontSize: 7,
                    color: "rgba(255,255,255,0.28)",
                    fontWeight: 600,
                    textTransform: "uppercase" as const,
                    letterSpacing: "0.07em",
                  }}
                >
                  {m.l}
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: m.c, marginTop: 3 }}>{m.v}</div>
                <div style={{ fontSize: 7, color: "rgba(255,255,255,0.28)", marginTop: 2 }}>
                  {m.d}
                </div>
              </div>
            ))}
          </div>
          <div
            style={{
              flex: 1,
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
                marginBottom: 10,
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
                Daily Revenue — This Week
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <div style={{ width: 8, height: 3, borderRadius: 2, background: NEON }} />
                  <span style={{ fontSize: 6, color: "rgba(255,255,255,0.30)" }}>This week</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <div
                    style={{
                      width: 8,
                      height: 3,
                      borderRadius: 2,
                      background: "rgba(255,255,255,0.18)",
                    }}
                  />
                  <span style={{ fontSize: 6, color: "rgba(255,255,255,0.30)" }}>Last week</span>
                </div>
              </div>
            </div>
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "flex-end",
                gap: 5,
                overflow: "hidden",
              }}
            >
              {[
                { day: "Mon", val: 58, prev: 48 },
                { day: "Tue", val: 72, prev: 61 },
                { day: "Wed", val: 65, prev: 70 },
                { day: "Thu", val: 100, prev: 82 },
                { day: "Fri", val: 88, prev: 75 },
                { day: "Sat", val: 79, prev: 66 },
                { day: "Sun", val: 45, prev: 52 },
              ].map((b, bi) => (
                <div
                  key={bi}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 3,
                    height: "100%",
                    justifyContent: "flex-end",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      gap: 1,
                      height: "100%",
                      alignItems: "flex-end",
                    }}
                  >
                    <div
                      style={{
                        flex: 1,
                        borderRadius: "3px 3px 0 0",
                        background: "rgba(255,255,255,0.10)",
                        height: mockVisible ? `${b.prev}%` : "0%",
                        transition: `height 0.6s ease-out ${0.05 + bi * 0.08}s`,
                        minHeight: 0,
                      }}
                    />
                    <div
                      style={{
                        flex: 1,
                        borderRadius: "3px 3px 0 0",
                        background:
                          b.day === "Thu"
                            ? `linear-gradient(to top,${NEON},${NEON}99)`
                            : `linear-gradient(to top,${BLUE},${BLUE}88)`,
                        height: mockVisible ? `${b.val}%` : "0%",
                        transition: `height 0.7s ease-out ${0.1 + bi * 0.09}s`,
                        minHeight: 0,
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: 6,
                      color: b.day === "Thu" ? NEON : "rgba(255,255,255,0.25)",
                      fontWeight: b.day === "Thu" ? 700 : 500,
                      flexShrink: 0,
                    }}
                  >
                    {b.day}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
