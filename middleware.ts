import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

/**
 * Route protection (first layer). Every protected page and API route also
 * re-checks the session server-side, so this is defence in depth.
 */
export default withAuth(
  function middleware(req) {
    const role = req.nextauth.token?.role;
    if (req.nextUrl.pathname.startsWith("/admin") && role !== "admin" && role !== "moderator") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  },
  {
    pages: { signIn: "/login" },
    callbacks: { authorized: ({ token }) => Boolean(token) },
  },
);

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
