import * as ReactNative from "react-native";

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? "";

/**
 * Get the API base URL, deriving from current hostname if not set.
 * Metro runs on 8081, API server runs on 3000.
 */
export function getApiBaseUrl(): string {
  if (API_BASE_URL) {
    return API_BASE_URL.replace(/\/$/, "");
  }

  if (ReactNative.Platform.OS === "web" && typeof window !== "undefined" && window.location) {
    const { protocol, hostname, port } = window.location;
    // In development: metro on 8081, api on 3000
    const apiHostname = hostname.replace(/^8081-/, "3000-");
    if (apiHostname !== hostname) {
      return `${protocol}//${apiHostname}`;
    }
    // Same host but different port (dev server on 8081, api on 3000)
    if (port === "8081") {
      return `${protocol}//${hostname}:3000`;
    }
  }

  return "";
}

export const SESSION_TOKEN_KEY = "app_session_token";
export const USER_INFO_KEY = "gym-tracker-user-info";

/**
 * Start Google OAuth login flow.
 */
export async function startOAuthLogin(): Promise<null> {
  const apiBase = getApiBaseUrl();
  const loginUrl = `${apiBase}/api/oauth/login`;

  if (ReactNative.Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.location.href = loginUrl;
    }
    return null;
  }

  // Native: open in browser (web-only deployment focus)
  const { Linking } = ReactNative;
  await Linking.openURL(loginUrl);
  return null;
}
