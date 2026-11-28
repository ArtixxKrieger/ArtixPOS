import type { ReactNode } from "react";
import { DARK } from "../constants";

interface MobileCardProps {
  isDark: boolean;
  loginForm: ReactNode;
}

export function MobileCard({ isDark, loginForm }: MobileCardProps) {
  return (
    <div className="md:hidden">
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 20px",
          background: isDark ? DARK : "#eef7fb",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 420,
            padding: "32px 26px",
            borderRadius: 22,
            background: isDark ? "rgba(255,255,255,0.033)" : "rgba(255,255,255,0.90)",
            border: `1px solid ${isDark ? "rgba(59,130,246,0.12)" : "rgba(0,0,0,0.06)"}`,
            boxShadow: isDark
              ? "0 0 0 1px rgba(59,130,246,0.05), 0 32px 80px rgba(0,0,0,0.65)"
              : "0 8px 48px rgba(0,0,0,0.09)",
          }}
        >
          {loginForm}
        </div>
      </div>
    </div>
  );
}
