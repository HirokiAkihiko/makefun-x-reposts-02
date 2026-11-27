// Entry program for the makefun-x-reposts-02 bounty on make.fun.
// The real entry is a set of posts on X; this program only has one job:
// hand the grader a byte-identical copy of the POSTS.json that sits in
// the repository root, placed under the output directory.
//
// Paths follow the harness convention: the repository is mounted at
// /bot and results go to /output. Two environment variables let the
// same file run on a developer machine without those mounts.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function sourceDir(): string {
  const fromEnv = process.env.MAKEFUN_BOT_DIR;
  return fromEnv && fromEnv.length > 0 ? fromEnv : "/bot";
}

function targetDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv && fromEnv.length > 0 ? fromEnv : "/output";
}

function readPostList(raw: string): string[] {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("POSTS.json must hold a JSON object");
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    throw new Error("POSTS.json must hold a \"posts\" array");
  }
  for (const item of posts) {
    if (typeof item !== "string" || item.length === 0) {
      throw new Error("every entry in \"posts\" must be a non-empty string");
    }
  }
  if (posts.length > 15) {
    throw new Error("POSTS.json may name at most 15 posts");
  }
  return posts as string[];
}

function main(): void {
  const inputPath = join(sourceDir(), "POSTS.json");
  const rawBytes = readFileSync(inputPath);
  // Parse once so a malformed file fails loudly here instead of
  // silently copying broken bytes into the output directory.
  readPostList(rawBytes.toString("utf8"));
  const outDir = targetDir();
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "POSTS.json"), rawBytes);
}

try {
  main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`makefun-x-reposts-02: ${message}`);
  process.exit(1);
}
