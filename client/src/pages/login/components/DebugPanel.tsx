import type { Dispatch, SetStateAction } from "react";
import { clearDebugLogs, type DebugEntry } from "@/lib/debug-log";
import { NEON } from "../constants";
import { isNativePlatform } from "../native-auth";

interface DebugPanelProps {
  showDebug: boolean;
  debugEntries: DebugEntry[];
  refreshDebug: () => void;
  setDebugEntries: Dispatch<SetStateAction<DebugEntry[]>>;
}

export function DebugPanel({
  showDebug,
  debugEntries,
  refreshDebug,
  setDebugEntries,
}: DebugPanelProps) {
  if (!isNativePlatform() || !showDebug) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: "65vh",
        display: "flex",
        flexDirection: "column",
        background: "#060f18",
        borderTop: "1px solid rgba(59,130,246,0.2)",
        zIndex: 9999,
        fontFamily: "monospace",
        fontSize: 11,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "8px 12px",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
          flexShrink: 0,
        }}
      >
        <span style={{ color: NEON, fontWeight: 700, fontSize: 12, letterSpacing: "0.05em" }}>
          ARTIXPOS DEBUG
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          <button
            onClick={() => {
              const text = debugEntries.map((e) => `${e.ts} [${e.tag}] ${e.msg}`).join("\n");
              navigator.clipboard?.writeText(text).then(() => alert("Logs copied!"));
            }}
            style={{
              color: "#60a5fa",
              background: "rgba(96,165,250,0.1)",
              border: "1px solid rgba(96,165,250,0.2)",
              borderRadius: 5,
              cursor: "pointer",
              fontSize: 10,
              padding: "2px 8px",
            }}
          >
            Copy
          </button>
          <button
            onClick={refreshDebug}
            style={{
              color: "#94a3b8",
              background: "none",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 5,
              cursor: "pointer",
              fontSize: 10,
              padding: "2px 8px",
            }}
          >
            Refresh
          </button>
          <button
            onClick={() => {
              clearDebugLogs();
              setDebugEntries([]);
            }}
            style={{
              color: "#f87171",
              background: "rgba(248,113,113,0.08)",
              border: "1px solid rgba(248,113,113,0.2)",
              borderRadius: 5,
              cursor: "pointer",
              fontSize: 10,
              padding: "2px 8px",
            }}
          >
            Clear
          </button>
        </div>
      </div>
      <div style={{ overflowY: "auto", flex: 1, padding: "4px 0" }}>
        {debugEntries.length === 0 ? (
          <div style={{ color: "#475569", fontStyle: "italic", padding: "8px 12px" }}>
            No logs yet.
          </div>
        ) : (
          debugEntries
            .slice()
            .reverse()
            .map((e, i) => (
              <div
                key={i}
                style={{
                  padding: "3px 12px",
                  borderBottom: "1px solid rgba(255,255,255,0.04)",
                  display: "flex",
                  gap: 8,
                }}
              >
                <span style={{ color: "#475569", flexShrink: 0 }}>{e.ts}</span>
                <span style={{ color: NEON, flexShrink: 0 }}>[{e.tag}]</span>
                <span style={{ color: "#cbd5e1", wordBreak: "break-all" }}>{e.msg}</span>
              </div>
            ))
        )}
      </div>
    </div>
  );
}
