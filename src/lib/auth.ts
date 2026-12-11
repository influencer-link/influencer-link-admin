import { cookies } from "next/headers";

export const ADMIN_AUTH_COOKIE_KEY = "influencehub_admin_token";

export async function getAdminToken() {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_AUTH_COOKIE_KEY)?.value;
}

export async function setAdminToken(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_AUTH_COOKIE_KEY, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
}

export async function clearAdminToken() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_AUTH_COOKIE_KEY);
}
