import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host") || request.nextUrl.hostname || "";
  const isTimerSubdomain = host.startsWith("timer.") || host.startsWith("timer-");
  const isButtonSubdomain = host.startsWith("button.") || host.startsWith("button-");

  // 1. Subdomain Rewrite for timer.solvathon26.co.in & timer.solveathon27.online
  if (isTimerSubdomain) {
    if (pathname === "/" || pathname === "") {
      const timerUrl = request.nextUrl.clone();
      timerUrl.pathname = "/timer";
      return NextResponse.rewrite(timerUrl);
    }
  }

  // 2. Subdomain Rewrite for button.solvathon26.co.in & button.solveathon27.online
  if (isButtonSubdomain) {
    if (pathname === "/" || pathname === "") {
      const launchUrl = request.nextUrl.clone();
      launchUrl.pathname = "/launch";
      return NextResponse.rewrite(launchUrl);
    }
  }

  const authToken = request.cookies.get("auth_token")?.value;

  // 2. Edge-Level Protected Route Verification (HIGH-02)
  if (pathname.startsWith("/admin")) {
    if (!authToken) {
      const registerUrl = new URL("/register", request.url);
      registerUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(registerUrl);
    }
  }

  if (pathname.startsWith("/profile")) {
    if (!authToken) {
      const registerUrl = new URL("/register", request.url);
      registerUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(registerUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|favicon.svg).*)",
  ],
};
