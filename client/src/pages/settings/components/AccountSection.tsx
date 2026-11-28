import { Shield, HelpCircle, ChevronRight, MonitorSmartphone, LogOut, Trash2 } from "lucide-react";
import { SectionLabel } from "./SectionLabel";
import type { SettingsController } from "../hooks/use-settings-controller";

export function AccountSection({ ctl }: { ctl: SettingsController }) {
  const {
    user,
    logout,
    isLoggingOut,
    isPro,
    isBusiness,
    setShowDeleteConfirm,
    setDeleteConfirmText,
    setShowHelp,
    setHelpSearch,
    setExpandedHelp,
    setShowSessions,
    isOwner,
  } = ctl;

  return (
    <>
      <SectionLabel icon={Shield}>Account</SectionLabel>
      <div className="bg-card rounded-2xl border border-border/25 shadow-sm overflow-hidden">
        {user && (
          <div className="flex items-center gap-3 px-4 py-4 border-b border-border/20">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name ?? ""}
                className="h-10 w-10 rounded-full object-cover shrink-0 ring-2 ring-border/20"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/80 to-primary flex items-center justify-center shrink-0 shadow-md">
                <span className="text-sm font-bold text-white">
                  {(user.name ?? "?")[0].toUpperCase()}
                </span>
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate leading-none">{user.name ?? "User"}</p>
              <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                {user.email ?? `via ${user.provider}`}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] font-medium text-muted-foreground capitalize">
                {user.role}
              </span>
              {isPro && (
                <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-violet-500/10 border border-violet-500/20 text-violet-500 dark:text-violet-400 whitespace-nowrap">
                  {isBusiness ? "Business" : "Pro"}
                </span>
              )}
            </div>
          </div>
        )}

        <button
          onClick={() => {
            setShowHelp(true);
            setHelpSearch("");
            setExpandedHelp(null);
          }}
          data-testid="button-help"
          className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium hover:bg-muted/30 transition-colors border-b border-border/20"
        >
          <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <HelpCircle className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="text-left flex-1">
            <p className="text-sm font-medium">Help Center</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              How to set up and use each feature
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
        </button>

        <button
          onClick={() => setShowSessions(true)}
          className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium hover:bg-muted/30 transition-colors border-b border-border/20"
        >
          <div className="h-7 w-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
            <MonitorSmartphone className="h-3.5 w-3.5 text-blue-500" />
          </div>
          <div className="text-left flex-1">
            <p className="text-sm font-medium">Active Sessions</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Manage where you're logged in
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
        </button>

        {isOwner && (
          <button
            onClick={() => {
              if (!isLoggingOut) logout();
            }}
            disabled={isLoggingOut}
            data-testid="button-signout"
            className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium hover:bg-muted/30 transition-colors border-b border-border/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="h-7 w-7 rounded-lg bg-muted/60 flex items-center justify-center shrink-0">
              <LogOut
                className={`h-3.5 w-3.5 text-muted-foreground ${isLoggingOut ? "animate-pulse" : ""}`}
              />
            </div>
            {isLoggingOut ? "Signing out…" : "Sign Out"}
          </button>
        )}

        {isOwner && (
          <button
            onClick={() => {
              setDeleteConfirmText("");
              setShowDeleteConfirm(true);
            }}
            data-testid="button-delete-account"
            className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-destructive hover:bg-destructive/5 transition-colors"
          >
            <div className="h-7 w-7 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
              <Trash2 className="h-3.5 w-3.5 text-destructive" />
            </div>
            Delete Account
          </button>
        )}
      </div>
      );
    </>
  );
}
