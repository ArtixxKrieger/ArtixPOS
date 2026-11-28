import { useIsDesktop } from "@/hooks/use-mobile";
import { AuthCard } from "./components/AuthCard";
import { DashboardMockup } from "./components/DashboardMockup";
import { DebugPanel } from "./components/DebugPanel";
import { ForgotModal } from "./components/ForgotModal";
import { LandingPage } from "./components/LandingPage";
import { MobileCard } from "./components/MobileCard";
import { useLoginController } from "./hooks/use-login-controller";

export default function Login() {
  const { isLoading, signingIn, isDark, authCard, landing, forgot, debug } = useLoginController();
  // The marketing landing is desktop-only. Gating the mount in JS (not just CSS)
  // keeps its DOM, gsap timelines and scroll triggers off phones entirely.
  const isDesktop = useIsDesktop();

  if (isLoading || signingIn) return null;

  const loginForm = <AuthCard {...authCard} />;
  const dashMockup = <DashboardMockup />;
  const landingPage = <LandingPage {...landing} loginForm={loginForm} dashMockup={dashMockup} />;
  const forgotModal = <ForgotModal {...forgot} />;
  const debugPanel = <DebugPanel {...debug} />;
  const mobileCard = <MobileCard isDark={isDark} loginForm={loginForm} />;

  return (
    <>
      {isDesktop && <div className="hidden md:block">{landingPage}</div>}
      {mobileCard}
      {forgotModal}
      {debugPanel}
    </>
  );
}
