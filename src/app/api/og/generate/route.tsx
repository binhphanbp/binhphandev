import fs from "node:fs";
import path from "node:path";
import { baseURL, person } from "@/resources";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";

function loadLocalAvatarDataUri(): string | null {
  try {
    const relativePath = person.avatar.replace(/^\/+/, "");
    const absPath = path.join(process.cwd(), "public", relativePath);
    if (!fs.existsSync(absPath)) return null;
    const ext = path.extname(absPath).toLowerCase();
    const mime = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    const base64 = fs.readFileSync(absPath).toString("base64");
    return `data:${mime};base64,${base64}`;
  } catch {
    return null;
  }
}

async function loadGoogleFont(font: string): Promise<ArrayBuffer | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const cssRes = await fetch(`https://fonts.googleapis.com/css2?family=${font}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!cssRes.ok) return null;

    const css = await cssRes.text();
    const resource = css.match(/src: url\(([^)]+)\) format\('(opentype|truetype)'\)/);
    if (!resource) return null;

    const fontRes = await fetch(resource[1]);
    if (fontRes.status === 200) {
      return await fontRes.arrayBuffer();
    }
  } catch {
    // Gracefully fall back if Google Fonts is unreachable
  }
  return null;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawTitle = (url.searchParams.get("title") || `${person.name}'s Portfolio`).trim();
  const title = rawTitle.slice(0, 120);
  const avatarSrc = loadLocalAvatarDataUri() ?? `${baseURL}${person.avatar}`;

  const [interFont, geistFont] = await Promise.all([
    loadGoogleFont("Inter:wght@600"),
    loadGoogleFont("Geist:wght@600"),
  ]);

  const fonts: { name: string; data: ArrayBuffer; style: "normal" }[] = [];
  if (geistFont) {
    fonts.push({ name: "Geist", data: geistFont, style: "normal" });
  }
  if (interFont) {
    fonts.push({ name: "Inter", data: interFont, style: "normal" });
  }

  const titleFontSize = title.length > 52 ? "4rem" : title.length > 32 ? "5rem" : "6rem";
  const titleLineHeight = title.length > 52 ? "5rem" : title.length > 32 ? "6.2rem" : "7.2rem";

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: "5.5rem",
        background: "linear-gradient(135deg, #090d16 0%, #111827 100%)",
        fontFamily: fonts.length > 0 ? "Geist, Inter, sans-serif" : "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "3.5rem",
          fontStyle: "normal",
          color: "white",
          width: "100%",
        }}
      >
        <span
          style={{
            fontSize: titleFontSize,
            lineHeight: titleLineHeight,
            letterSpacing: "-0.04em",
            whiteSpace: "pre-wrap",
            overflow: "hidden",
          }}
        >
          {title}
        </span>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "3.5rem",
          }}
        >
          <img
            src={avatarSrc}
            alt={person.name}
            style={{
              width: "10.5rem",
              height: "10.5rem",
              objectFit: "cover",
              borderRadius: "100%",
              border: "3px solid rgba(34, 211, 238, 0.45)",
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            <span
              style={{
                fontSize: "4rem",
                lineHeight: "4.2rem",
                whiteSpace: "pre-wrap",
              }}
            >
              {person.name}
            </span>
            <span
              style={{
                fontSize: "2.25rem",
                lineHeight: "2.5rem",
                whiteSpace: "pre-wrap",
                color: "#67e8f9",
              }}
            >
              {person.role}
            </span>
          </div>
        </div>
      </div>
    </div>,
    {
      width: 1280,
      height: 720,
      ...(fonts.length > 0 ? { fonts } : {}),
    },
  );
}
