export const studioRoles = ["SUPER_ADMIN", "INVITATION_STAFF", "ADMIN"];
export async function studioRequest(path: string, init: RequestInit = {}, format: "json" | "blob" = "json") {
  const token = path.startsWith("/auth/") ? null :
    typeof window !== "undefined"
      ? sessionStorage.getItem("designStudioToken")
      : null;
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"}${path}`,
    {
      ...init,
      cache: "no-store",
      headers: {
        ...(init.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    },
  );
  if (response.ok && format === "blob") return response.blob();
  const value = await response.json().catch(() => ({}));
  if (!response.ok) {
    if ((response.status === 401 || response.status === 403) && !path.startsWith("/auth/")) {
      sessionStorage.removeItem("designStudioToken");
      window.dispatchEvent(new Event("design-session-expired"));
    }
    throw new Error(
      typeof value.message === "string"
        ? value.message
        : "Could not complete this request. Please try again.",
    );
  }
  return value;
}
