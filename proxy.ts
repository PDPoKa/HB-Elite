import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = ["/login", "/api/unlock"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic =
    PUBLIC_PATHS.some((path) => pathname.startsWith(path)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/icons") ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/favicon.ico";

  if (isPublic) {
    return NextResponse.next();
  }

  const expectedToken =
    process.env.APP_SESSION_TOKEN ?? "lokale-entwicklung-hb-elite";
  const accessToken = request.cookies.get("hb_elite_access")?.value;

  if (accessToken !== expectedToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
