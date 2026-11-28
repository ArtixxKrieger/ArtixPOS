import { NEON } from "../constants";

interface StaffTabProps {
  activeMockTab: string;
}

export function StaffTab({ activeMockTab }: StaffTabProps) {
  return (
    <>
      {activeMockTab === "Staff" && (
        <div
          key="staff"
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
              { l: "Clocked In", v: "9", c: "#34d399" },
              { l: "On Break", v: "3", c: "#f59e0b" },
              { l: "Hrs Today", v: "76.5h", c: NEON },
              { l: "Wages Today", v: "₱4,200", c: "#a78bfa" },
            ].map((s, si) => (
              <div
                key={si}
                style={{
                  flex: 1,
                  borderRadius: 9,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  padding: "8px 10px",
                }}
              >
                <div
                  style={{
                    fontSize: 6,
                    color: "rgba(255,255,255,0.28)",
                    fontWeight: 600,
                    textTransform: "uppercase" as const,
                    letterSpacing: "0.07em",
                  }}
                >
                  {s.l}
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: s.c, marginTop: 3 }}>{s.v}</div>
              </div>
            ))}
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
                name: "Juan dela Cruz",
                role: "Manager",
                in: "8:00 AM",
                hrs: "4h 12m",
                sales: "₱8,420",
                status: "Active",
                c: "#34d399",
                av: "JD",
              },
              {
                name: "Maria Santos",
                role: "Cashier",
                in: "8:30 AM",
                hrs: "3h 42m",
                sales: "₱5,180",
                status: "Active",
                c: "#34d399",
                av: "MS",
              },
              {
                name: "Carlo Reyes",
                role: "Barista",
                in: "9:00 AM",
                hrs: "3h 12m",
                sales: "—",
                status: "Break",
                c: "#f59e0b",
                av: "CR",
              },
              {
                name: "Ana Gomez",
                role: "Cashier",
                in: "10:00 AM",
                hrs: "2h 12m",
                sales: "₱2,640",
                status: "Active",
                c: "#34d399",
                av: "AG",
              },
              {
                name: "Ben Torres",
                role: "Kitchen",
                in: "—",
                hrs: "—",
                sales: "—",
                status: "Off",
                c: "rgba(255,255,255,0.20)",
                av: "BT",
              },
            ].map((s, si) => (
              <div
                key={si}
                style={{
                  padding: "7px 10px",
                  borderRadius: 9,
                  background: "rgba(255,255,255,0.025)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    background: `linear-gradient(135deg,${s.c}44,${s.c}18)`,
                    border: `1px solid ${s.c}44`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 8,
                    fontWeight: 800,
                    color: s.c,
                    flexShrink: 0,
                  }}
                >
                  {s.av}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 8, fontWeight: 700, color: "#fff" }}>{s.name}</div>
                  <div style={{ fontSize: 7, color: "rgba(255,255,255,0.28)", marginTop: 1 }}>
                    {s.role} · In: {s.in}
                  </div>
                </div>
                <div style={{ textAlign: "right" as const, flexShrink: 0 }}>
                  <div style={{ fontSize: 8, fontWeight: 700, color: NEON }}>{s.sales}</div>
                  <div style={{ fontSize: 6, color: "rgba(255,255,255,0.22)", marginTop: 1 }}>
                    {s.hrs}
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 7,
                    fontWeight: 700,
                    color: s.c,
                    padding: "2px 7px",
                    borderRadius: 20,
                    background: `${s.c}18`,
                    border: `1px solid ${s.c}33`,
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  {s.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
