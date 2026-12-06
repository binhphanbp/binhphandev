import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { notFound } from "next/navigation";

export type TeamMember = {
  name: string;
  role: string;
  avatar: string;
  linkedIn: string;
};

export type PostMetadata = {
  title: string;
  subtitle?: string;
  publishedAt: string;
  summary: string;
  image?: string;
  images: string[];
  tag?: string;
  team: TeamMember[];
  link?: string;
};

export type PostItem = {
  metadata: PostMetadata;
  slug: string;
  content: string;
};

function getMDXFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    notFound();
  }

  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

function readMDXFile(filePath: string): { metadata: PostMetadata; content: string } {
  if (!fs.existsSync(filePath)) {
    notFound();
  }

  const rawContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(rawContent);

  const metadata: PostMetadata = {
    title: data.title || "",
    subtitle: data.subtitle || "",
    publishedAt: data.publishedAt || "",
    summary: data.summary || "",
    image: data.image || "",
    images: Array.isArray(data.images) ? data.images : [],
    tag: typeof data.tag === "string" ? data.tag : "",
    team: Array.isArray(data.team) ? data.team : [],
    link: data.link || "",
  };

  return { metadata, content };
}

function getMDXData(dir: string): PostItem[] {
  const mdxFiles = getMDXFiles(dir);
  return mdxFiles.map((file) => {
    const { metadata, content } = readMDXFile(path.join(dir, file));
    const slug = path.basename(file, path.extname(file));

    return {
      metadata,
      slug,
      content,
    };
  });
}

export function getPosts(customPath = ["src", "app", "blog", "posts"]): PostItem[] {
  const key = customPath.join("/");
  if (key === "src/app/blog/posts") {
    return getMDXData(path.join(process.cwd(), "src", "app", "blog", "posts"));
  }
  if (key === "src/app/work/projects") {
    return getMDXData(path.join(process.cwd(), "src", "app", "work", "projects"));
  }
  const normalized = customPath.filter((seg) => seg && seg !== "src" && seg !== "app");
  return getMDXData(path.join(process.cwd(), "src", "app", ...normalized));
}
