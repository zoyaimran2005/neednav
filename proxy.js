import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Runs before the pages listed in "matcher" below
export default auth((req) => {
  const onDashboard = req.nextUrl.pathname.startsWith("/dashboard");

  // Signed out: the dashboard is off limits
  if (onDashboard && !req.auth) {
    return NextResponse.redirect(new URL("/signin", req.nextUrl));
  }
  // Already signed in: no need for the sign-in or sign-up page
  if (!onDashboard && req.auth) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }
});

export const config = { matcher: ["/dashboard/:path*", "/signin", "/signup"] };
