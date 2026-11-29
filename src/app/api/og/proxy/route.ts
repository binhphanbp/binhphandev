import { assertSafeExternalUrl } from "@/utils/urlSafety";
import { type NextRequest, NextResponse } from "next/server";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 5000;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get("url");

  if (!rawUrl) {
    return NextResponse.json({ error: "Missing URL parameter" }, { status: 400 });
  }

  let safeUrl: URL;
  try {
    safeUrl = await assertSafeExternalUrl(rawUrl);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "URL not allowed" },
      { status: 400 },
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(safeUrl.toString(), {
      signal: controller.signal,
      redirect: "error",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioImageProxy/1.0)",
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch image: ${response.status}` },
        { status: 502 },
      );
    }

    const rawContentType = (response.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (!ALLOWED_IMAGE_TYPES.has(rawContentType)) {
      return NextResponse.json({ error: "Unsupported image content type" }, { status: 415 });
    }

    const contentLength = Number.parseInt(response.headers.get("content-length") || "0", 10);
    if (contentLength > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Image exceeds maximum allowed size" }, { status: 413 });
    }

    const imageData = await response.arrayBuffer();
    if (imageData.byteLength > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Image exceeds maximum allowed size" }, { status: 413 });
    }

    return new NextResponse(imageData, {
      headers: {
        "Content-Type": rawContentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    clearTimeout(timeoutId);
    console.error("Error proxying image:", error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: "Failed to proxy image" }, { status: 502 });
  }
}
