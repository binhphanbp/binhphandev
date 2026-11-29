import { deriveAuthToken, timingSafeEqualString } from "@/utils/authToken";
import * as cookie from "cookie";
import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const correctPassword = process.env.PAGE_ACCESS_PASSWORD;
  if (!correctPassword) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const cookieHeader = request.headers.get("cookie") || "";
  const cookies = cookie.parse(cookieHeader);
  const expectedToken = deriveAuthToken(correctPassword);

  if (
    typeof cookies.authToken === "string" &&
    timingSafeEqualString(cookies.authToken, expectedToken)
  ) {
    return NextResponse.json({ authenticated: true }, { status: 200 });
  }

  return NextResponse.json({ authenticated: false }, { status: 401 });
}
