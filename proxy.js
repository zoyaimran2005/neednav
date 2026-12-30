import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Runs before the pages listed in "matcher" below
export default auth((req) => {
  const onAuthPage = ["/signin", "/signup"].includes(req.nextUrl.pathname);

  // Signed out: private pages are off limits
  if (!onAuthPage && !req.auth) {
    return NextResponse.redirect(new URL("/signin", req.nextUrl));
  }
  // Already signed in: no need for the sign-in or sign-up page
  if (onAuthPage && req.auth) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }
});

export const config = { 
  matcher: [
    "/dashboard/:path*", "/profile/:path*", "/cases/:path*", "/donations/:path*", "/volunteers/:path*",
    "/signin", "/signup",
  ],
 };
