import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth/auth";
import { portfolioNameFromHost } from "@/lib/portfolio-url";

/**
 * Routes that require authentication.
 *
 * NOTE: `/portfolio` must NOT be here. `/portfolio/[subdomain]` serves the
 * public portfolio microsites — protecting it would redirect every visitor to
 * the login page, which is the opposite of the feature's purpose. CV and
 * cover-letter pages live under `/dashboard`, so they are already covered.
 */
const protectedRoutes = ["/dashboard", "/account", "/profile", "/settings"];

/**
 * Pages with no use for someone already signed in. The password reset pages
 * aren't here: that is how a Google user, who has no password, gets one.
 */
const authRoutes = ["/login", "/register"];

const isUnder = (pathname: string, routes: string[]) =>
  routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // `wanjiru.<portfolio domain>` shows that portfolio and nothing else. Other
  // paths are rewritten under it too, so they end in a 404 rather than in our
  // login page on an address that belongs to a user.
  const portfolio = portfolioNameFromHost(request.headers.get("host"));
  if (portfolio) {
    const path = pathname === "/" ? "" : pathname;
    return NextResponse.rewrite(
      new URL(`/portfolio/${portfolio}${path}${search}`, request.url)
    );
  }

  const isProtectedRoute = isUnder(pathname, protectedRoutes);
  const isAuthRoute = isUnder(pathname, authRoutes);
  if (!isProtectedRoute && !isAuthRoute) return NextResponse.next();

  const session = await auth.api.getSession({ headers: request.headers });

  if (isProtectedRoute && !session) {
    const url = new URL("/login", request.url);
    url.searchParams.set("callbackUrl", pathname + search);
    return NextResponse.redirect(url);
  }

  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Everything except:
     * - api (route handlers check the session themselves)
     * - _next/static, _next/image, favicon.ico, and images in /public
     * - monitoring (Sentry's tunnel, see next.config.ts)
     */
    "/((?!api|_next/static|_next/image|monitoring|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
