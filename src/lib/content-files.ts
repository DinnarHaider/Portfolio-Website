import { readdirSync } from "node:fs";

export function contentFiles(directory: string): string[] {
  try {
    return readdirSync(directory).filter((name) => /\.mdx?$/.test(name));
  } catch (error) {
    // Serverless bundles omit empty collection directories.
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
