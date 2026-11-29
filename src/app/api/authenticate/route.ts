import { deriveAuthToken, timingSafeEqualString } from "@/utils/authToken";
import * as cookie from "cookie";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body?.password !== "string") {
      return NextResponse.json({ message: "Password is required" }, { status: 400 });
    }
    password = body.password;
  } catch {
    return NextResponse.json({ message: "Invalid JSON payload" }, { status: 400 });
  }

  const correctPassword = process.env.PAGE_ACCESS_PASSWORD;
  if (!correctPassword) {
    console.error("PAGE_ACCESS_PASSWORD environment variable is not set");
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }

  if (timingSafeEqualString(password, correctPassword)) {
    const response = NextResponse.json({ success: true }, { status: 200 });
    const signedToken = deriveAuthToken(correctPassword);

    response.headers.set(
      "Set-Cookie",
      cookie.serialize("authToken", signedToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60,
        sameSite: "strict",
        path: "/",
      }),
    );

    return response;
  }

  return NextResponse.json({ message: "Incorrect password" }, { status: 401 });
}
