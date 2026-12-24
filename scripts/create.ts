import { readFileSync, writeFileSync } from "node:fs";
import { slugify } from "../src/lib/schema";
const [, , type, ...args] = process.argv;
const title = args.join(" ").trim();
const slug = slugify(title);
const dir =
  type === "project" ? "projects" : type === "article" ? "writing" : "learn";
if (!slug || !["project", "article", "lesson", "subject"].includes(type))
  throw Error("Supply an entry type and title");
const path = "content/" + dir + "/" + slug + ".mdx";
writeFileSync(
  path,
  readFileSync("content/templates/" + type + ".mdx", "utf8").replace('""', () =>
    JSON.stringify(title),
  ),
  { flag: "wx" },
);
console.log("Created draft " + path);
