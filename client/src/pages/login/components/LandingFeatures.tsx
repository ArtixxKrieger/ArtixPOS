import type { MutableRefObject, RefObject } from "react";
import { BLUE, CARD, DARK } from "../constants";

interface LandingFeaturesProps {
  featDraggingRef: MutableRefObject<boolean>;
  featHoveredRef: MutableRefObject<boolean>;
  featLastXRef: MutableRefObject<number>;
  featPosRef: MutableRefObject<number>;
  featTrackRef: RefObject<HTMLDivElement>;
  featVelRef: MutableRefObject<number>;
}

export function LandingFeatures({
  featDraggingRef,
  featHoveredRef,
  featLastXRef,
  featPosRef,
  featTrackRef,
  featVelRef,
}: LandingFeaturesProps) {
  return (
    <section
      id="features"
      className="scroll-section lp-section-lazy"
      style={{ position: "relative", zIndex: 1, padding: "88px 0" }}
    >
      <div className="sr" style={{ textAlign: "center", marginBottom: 52, padding: "0 32px" }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: BLUE,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          What's included
        </div>
        <h2
          style={{
            fontSize: 38,
            fontWeight: 900,
            letterSpacing: "-0.03em",
            margin: "0 0 10px",
            lineHeight: 1.1,
          }}
        >
          Everything your business needs.
        </h2>
        <p
          style={{
            fontSize: 15,
            color: "rgba(255,255,255,0.38)",
            maxWidth: 420,
            margin: "0 auto",
            lineHeight: 1.65,
          }}
        >
          Actual features, not a roadmap.
        </p>
      </div>

      <div
        style={{ overflow: "hidden", position: "relative", cursor: "grab", userSelect: "none" }}
        onMouseEnter={() => {
          featHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          featHoveredRef.current = false;
          featDraggingRef.current = false;
        }}
        onMouseDown={(e) => {
          featDraggingRef.current = true;
          featLastXRef.current = e.clientX;
          featVelRef.current = 0;
          (e.currentTarget as HTMLElement).style.cursor = "grabbing";
        }}
        onMouseMove={(e) => {
          if (!featDraggingRef.current) return;
          const delta = featLastXRef.current - e.clientX;
          featLastXRef.current = e.clientX;
          featVelRef.current = delta;
          const el = featTrackRef.current;
          if (!el) return;
          const halfW = el.scrollWidth / 2;
          featPosRef.current = (((featPosRef.current + delta) % halfW) + halfW) % halfW;
          el.style.transform = `translateX(${-featPosRef.current}px)`;
        }}
        onMouseUp={(e) => {
          featDraggingRef.current = false;
          (e.currentTarget as HTMLElement).style.cursor = "grab";
        }}
        onTouchStart={(e) => {
          featDraggingRef.current = true;
          featLastXRef.current = e.touches[0].clientX;
          featVelRef.current = 0; // hold instantly stops
        }}
        onTouchMove={(e) => {
          const el = featTrackRef.current;
          if (!el) return;
          const currentX = e.touches[0].clientX;
          const delta = featLastXRef.current - currentX;
          featLastXRef.current = currentX;
          featVelRef.current = delta;
          const halfW = el.scrollWidth / 2;
          featPosRef.current = (((featPosRef.current + delta) % halfW) + halfW) % halfW;
          el.style.transform = `translateX(${-featPosRef.current}px)`;
        }}
        onTouchEnd={() => {
          featDraggingRef.current = false;
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 80,
            background: `linear-gradient(to right, ${DARK}, transparent)`,
            zIndex: 2,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: 80,
            background: `linear-gradient(to left, ${DARK}, transparent)`,
            zIndex: 2,
            pointerEvents: "none",
          }}
        />

        <div
          ref={featTrackRef}
          style={{ display: "flex", gap: 18, padding: "4px 0 12px", willChange: "transform" }}
        >
          {[0, 1].map((pass) => (
            <div key={pass} style={{ display: "flex", gap: 18, flexShrink: 0 }}>
              {[
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                  ),
                  title: "Point of Sale",
                  desc: "Barcode scanning, cash/card/split payments, receipt printing. Works offline and syncs when back online.",
                  color: BLUE,
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="18" y1="20" x2="18" y2="10" />
                      <line x1="12" y1="20" x2="12" y2="4" />
                      <line x1="6" y1="20" x2="6" y2="14" />
                    </svg>
                  ),
                  title: "Real-time Analytics",
                  desc: "Live revenue, top products, hourly trends, and staff performance. Export to Excel or PDF anytime.",
                  color: "#34d399",
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4l3 3" />
                    </svg>
                  ),
                  title: "AI Business Assistant",
                  desc: 'Ask questions about your own data. "What sold most this week?" Multiple AI providers with automatic fallback.',
                  color: "#a78bfa",
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                  ),
                  title: "Multi-branch",
                  desc: "One account, multiple locations. Assign staff to branches, transfer stock, and view per-branch reports.",
                  color: BLUE,
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    </svg>
                  ),
                  title: "Inventory & Expiry",
                  desc: "Automatic low-stock alerts, expiry tracking, and full purchase order flow from supplier to shelf.",
                  color: "#34d399",
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  ),
                  title: "Staff & Payroll",
                  desc: "Time clock, shift scheduling, payroll entries. Staff clock in from any device. Track labor cost vs. revenue.",
                  color: "#f59e0b",
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                      <path d="m9 16 2 2 4-4" />
                    </svg>
                  ),
                  title: "Appointments & Rooms",
                  desc: "Book and check out service appointments directly. Works for salons, clinics, spas, and hospitality.",
                  color: "#a78bfa",
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 12 20 22 4 22 4 12" />
                      <rect x="2" y="7" width="20" height="5" />
                      <path d="M12 22V7" />
                      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                    </svg>
                  ),
                  title: "Loyalty & Memberships",
                  desc: "Points-based loyalty with tiered rewards. Membership plans with recurring check-ins and redemptions at checkout.",
                  color: "#f472b6",
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <polyline points="10 9 9 9 8 9" />
                    </svg>
                  ),
                  title: "Tax & Audit Log",
                  desc: "OR number tracking, VAT computation, and a full void/refund audit trail. Every transaction is logged and tamper-evident.",
                  color: "#34d399",
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="12" y1="1" x2="12" y2="23" />
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                    </svg>
                  ),
                  title: "Expenses & Suppliers",
                  desc: "Track expenses by category, manage suppliers and purchase orders, and compare costs against revenue.",
                  color: "#f59e0b",
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                      <path d="M1.42 9a16 16 0 0 1 21.16 0" />
                      <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                      <line x1="12" y1="20" x2="12.01" y2="20" />
                    </svg>
                  ),
                  title: "WiFi Voucher Management",
                  desc: "Generate and sell timed WiFi access vouchers directly from the POS. Built for cafes, hotels, and restaurants.",
                  color: BLUE,
                },
                {
                  svg: (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 6 2 18 2 18 9" />
                      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                      <rect x="6" y="14" width="12" height="8" />
                    </svg>
                  ),
                  title: "Receipt & Kitchen Print",
                  desc: "Bluetooth, network, and USB printer support. Kitchen Display System routes orders in real time — no paper tickets.",
                  color: "#a78bfa",
                },
              ].map(({ svg, title, desc, color }, i) => (
                <div
                  key={i}
                  className="fcard"
                  style={{
                    width: 300,
                    flexShrink: 0,
                    padding: "24px 22px",
                    borderRadius: 16,
                    background: CARD,
                    border: "1px solid rgba(59,130,246,0.10)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: `${color}14`,
                      border: `1px solid ${color}26`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color,
                      flexShrink: 0,
                    }}
                  >
                    {svg}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 6 }}>
                      {title}
                    </div>
                    <div
                      style={{
                        fontSize: 12.5,
                        color: "rgba(255,255,255,0.42)",
                        lineHeight: 1.68,
                      }}
                    >
                      {desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          textAlign: "center",
          marginTop: 20,
          fontSize: 12,
          color: "rgba(255,255,255,0.22)",
          letterSpacing: "0.04em",
        }}
      >
        Swipe or hover to pause
      </div>
    </section>
  );
}
