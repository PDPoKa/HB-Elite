import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const formData = await request.formData();
  const password = String(formData.get("password") ?? "");
  const expectedPassword = process.env.APP_PASSWORD ?? "ABI2027";

  if (password !== expectedPassword) {
    return NextResponse.redirect(
      new URL("/login?error=1", request.url),
      303
    );
  }

  const cookieStore = await cookies();
  const sessionToken =
    process.env.APP_SESSION_TOKEN ?? "lokale-entwicklung-hb-elite";

  cookieStore.set("hb_elite_access", sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return NextResponse.redirect(
    new URL("/dashboard", request.url),
    303
  );
}