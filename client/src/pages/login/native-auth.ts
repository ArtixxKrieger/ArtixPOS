import { apiRequest } from "@/lib/queryClient";

export const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) ?? "";

export function isNativePlatform(): boolean {
  try {
    return (
      (
        window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }
      ).Capacitor?.isNativePlatform?.() === true
    );
  } catch {
    return false;
  }
}
function diagnoseNativeError(raw: string): string {
  const msg = raw.toLowerCase();
  if (
    msg.includes("10:") ||
    msg.includes("developer_error") ||
    msg.includes("something went wrong")
  )
    return "Google error 10: App signing fingerprint not registered in Google Cloud Console.";
  if (msg.includes("7:") || msg.includes("network"))
    return "Google error 7: Network error — check your internet connection.";
  if (msg.includes("no id token") || msg.includes("idtoken"))
    return "Google sign-in returned no ID token. Ensure GOOGLE_CLIENT_ID is set.";
  return raw;
}
export async function nativeGoogleSignIn(): Promise<string> {
  const { GoogleAuth } = await import("@codetrix-studio/capacitor-google-auth");
  const { Capacitor } = await import("@capacitor/core");
  const webClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) || "";
  const iosClientId = (import.meta.env.VITE_GOOGLE_IOS_CLIENT_ID as string) || webClientId;
  const platform = Capacitor.getPlatform();
  const initOptions: Record<string, string | boolean | string[]> = {
    scopes: ["profile", "email"],
    grantOfflineAccess: true,
  };
  if (webClientId) initOptions.serverClientId = webClientId;
  if (platform === "ios" && iosClientId) initOptions.clientId = iosClientId;
  else if (webClientId) initOptions.clientId = webClientId;
  await GoogleAuth.initialize(initOptions);
  let googleUser: { authentication?: { idToken?: string } };
  try {
    googleUser = await GoogleAuth.signIn();
  } catch (e: unknown) {
    throw new Error(diagnoseNativeError((e as Error)?.message ?? String(e)));
  }
  const idToken = googleUser?.authentication?.idToken;
  if (!idToken) throw new Error(diagnoseNativeError("no id token returned"));
  const res = await apiRequest("POST", "/api/auth/google/native", { idToken });
  const data = await res.json();
  if (!data.token) throw new Error("Server did not return a session token");
  return data.token;
}
