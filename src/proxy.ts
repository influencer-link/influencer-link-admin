import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_AUTH_COOKIE_KEY = "influencehub_admin_token";

const authOnlyPaths = ["/auth/login"];
const publicPaths = ["/auth/login"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_AUTH_COOKIE_KEY)?.value;
  const isAuthenticated = Boolean(token);

  // If trying to access auth pages (login) while already authenticated, redirect to dashboard
  if (isAuthenticated && authOnlyPaths.some(path => pathname === path)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // If trying to access protected pages without auth, redirect to login
  const isPublic = publicPaths.some(path => pathname === path) || pathname.startsWith("/_next") || pathname.includes(".");
  
  if (!isAuthenticated && !isPublic) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
