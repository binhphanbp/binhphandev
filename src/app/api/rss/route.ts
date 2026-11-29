import fs from "node:fs";
import path from "node:path";
import { baseURL, blog, person } from "@/resources";
import { getPosts } from "@/utils/utils";
import { NextResponse } from "next/server";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getEnclosureMeta(imagePath: string): { mime: string; length: number } {
  const ext = path.extname(imagePath).toLowerCase();
  const mime = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
  let length = 0;
  try {
    const absPath = path.join(process.cwd(), "public", imagePath.replace(/^\/+/, ""));
    if (fs.existsSync(absPath)) {
      length = fs.statSync(absPath).size;
    }
  } catch {
    length = 0;
  }
  return { mime, length };
}

export async function GET() {
  const posts = getPosts(["src", "app", "blog", "posts"]);

  const sortedPosts = posts.sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  const authorField = escapeXml(`${person.email} (${person.name})`);

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(blog.title)}</title>
    <link>${baseURL}/blog</link>
    <description>${escapeXml(blog.description)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseURL}/api/rss" rel="self" type="application/rss+xml" />
    <managingEditor>${authorField}</managingEditor>
    <webMaster>${authorField}</webMaster>
    <image>
      <url>${baseURL}${person.avatar}</url>
      <title>${escapeXml(blog.title)}</title>
      <link>${baseURL}/blog</link>
    </image>
    ${sortedPosts
      .map((post) => {
        const enclosure = post.metadata.image
          ? (() => {
              const { mime, length } = getEnclosureMeta(post.metadata.image);
              return `<enclosure url="${escapeXml(`${baseURL}${post.metadata.image}`)}" length="${length}" type="${mime}" />`;
            })()
          : "";
        return `
    <item>
      <title>${escapeXml(post.metadata.title)}</title>
      <link>${baseURL}/blog/${post.slug}</link>
      <guid>${baseURL}/blog/${post.slug}</guid>
      <pubDate>${new Date(post.metadata.publishedAt).toUTCString()}</pubDate>
      <description><![CDATA[${post.metadata.summary}]]></description>
      ${enclosure}
      ${post.metadata.tag ? `<category>${escapeXml(post.metadata.tag)}</category>` : ""}
      <author>${authorField}</author>
    </item>`;
      })
      .join("")}
  </channel>
</rss>`;

  return new NextResponse(rssXml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
