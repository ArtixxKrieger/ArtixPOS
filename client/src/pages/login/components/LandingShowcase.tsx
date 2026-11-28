import type { Dispatch, RefObject, SetStateAction } from "react";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import { BLUE, BLUE2, DARK, NEON } from "../constants";

import { DashboardTab } from "./DashboardTab";
import { OrdersTab } from "./OrdersTab";
import { PosTab } from "./PosTab";
import { ProductsTab } from "./ProductsTab";
import { ReportsTab } from "./ReportsTab";
import { StaffTab } from "./StaffTab";

interface LandingShowcaseProps {
  activeMockTab: string;
  lpScrollRef: RefObject<HTMLDivElement>;
  mockSectionRef: RefObject<HTMLDivElement>;
  mockVisible: boolean;
  posCart: Array<{ e: string; name: string; price: number; qty: number }>;
  posCharging: boolean;
  posHighlight: number;
  setActiveMockTab: Dispatch<SetStateAction<string>>;
}

export function LandingShowcase({
  activeMockTab,
  lpScrollRef,
  mockSectionRef,
  mockVisible,
  posCart,
  posCharging,
  posHighlight,
  setActiveMockTab,
}: LandingShowcaseProps) {
  return (
    <section style={{ position: "relative", zIndex: 1, background: DARK, overflow: "hidden" }}>
      <ContainerScroll
        scrollContainer={lpScrollRef}
        titleComponent={
          <div style={{ marginBottom: 8 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: NEON,
                letterSpacing: "0.14em",
                textTransform: "uppercase" as const,
                marginBottom: 14,
              }}
            >
              See it in action
            </div>
            <h2
              style={{
                fontSize: "clamp(28px, 5vw, 52px)",
                fontWeight: 900,
                lineHeight: 1.08,
                letterSpacing: "-0.04em",
                color: "#fff",
                margin: "0 0 12px",
              }}
            >
              One dashboard.{" "}
              <span
                style={{
                  background: `linear-gradient(90deg,${NEON} 0%,${BLUE} 50%,#38bdf8 100%)`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Every insight.
              </span>
            </h2>
            <p
              style={{
                fontSize: 15,
                color: "rgba(255,255,255,0.40)",
                maxWidth: 440,
                margin: "0 auto",
                lineHeight: 1.65,
              }}
            >
              Sales, inventory, staff, and analytics — all in one beautifully unified view.
            </p>
          </div>
        }
      >
        <div
          ref={mockSectionRef}
          style={{
            width: "100%",
            height: "100%",
            background: "#0d0d0f",
            display: "flex",
            flexDirection: "row",
            fontFamily: "inherit",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: 48,
              background: "#0a0a0c",
              borderRight: "1px solid rgba(59,130,246,0.08)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              paddingTop: 12,
              gap: 4,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: `linear-gradient(135deg,${BLUE},${BLUE2})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <span style={{ color: "#fff", fontSize: 11, fontWeight: 900 }}>A</span>
            </div>
            {[
              { icon: "▦", label: "Dashboard" },
              { icon: "⊡", label: "POS" },
              { icon: "⊟", label: "Orders" },
              { icon: "◫", label: "Products" },
              { icon: "⊞", label: "Staff" },
              { icon: "◈", label: "Reports" },
            ].map((item, i) => (
              <div
                key={i}
                title={item.label}
                onClick={() => setActiveMockTab(item.label)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background:
                    activeMockTab === item.label ? "rgba(59,130,246,0.18)" : "transparent",
                  border:
                    activeMockTab === item.label
                      ? `1px solid rgba(59,130,246,0.30)`
                      : "1px solid transparent",
                  cursor: "pointer",
                  fontSize: 13,
                  color: activeMockTab === item.label ? NEON : "rgba(255,255,255,0.22)",
                  transition: "all 0.18s ease",
                }}
              >
                {item.icon}
              </div>
            ))}
            <div style={{ flex: 1 }} />
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: "linear-gradient(135deg,#a78bfa,#7c3aed)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 10,
                fontSize: 9,
                color: "#fff",
                fontWeight: 700,
              }}
            >
              JD
            </div>
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
            <div
              style={{
                height: 38,
                borderBottom: "1px solid rgba(59,130,246,0.07)",
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
                gap: 10,
                flexShrink: 0,
                background: "rgba(9,9,11,0.6)",
              }}
            >
              <div
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "rgba(239,68,68,0.55)",
                }}
              />
              <div
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "rgba(251,191,36,0.55)",
                }}
              />
              <div
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "rgba(34,197,94,0.45)",
                }}
              />
              <span style={{ fontSize: 9, fontWeight: 700, color: NEON, marginLeft: 4 }}>
                {activeMockTab}
              </span>
              <div style={{ flex: 1 }} />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "3px 10px",
                  borderRadius: 6,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div
                  className="pdot"
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: "#34d399",
                    boxShadow: "0 0 6px #34d399",
                  }}
                />
                <span style={{ fontSize: 9, color: "rgba(255,255,255,0.45)", fontWeight: 600 }}>
                  Branch 1 · Main Store
                </span>
              </div>
              <div style={{ fontSize: 9, color: "rgba(255,255,255,0.22)", fontWeight: 500 }}>
                Today · Jun 12, 2026
              </div>
            </div>

            <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
              <DashboardTab activeMockTab={activeMockTab} mockVisible={mockVisible} />
              <PosTab
                activeMockTab={activeMockTab}
                posCart={posCart}
                posCharging={posCharging}
                posHighlight={posHighlight}
              />
              <OrdersTab activeMockTab={activeMockTab} />
              <ProductsTab activeMockTab={activeMockTab} />
              <StaffTab activeMockTab={activeMockTab} />
              <ReportsTab activeMockTab={activeMockTab} mockVisible={mockVisible} />
            </div>
          </div>
        </div>
      </ContainerScroll>
    </section>
  );
}
