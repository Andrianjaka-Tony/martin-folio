// Generates content.json from the CMS database — the public site reads this at runtime.
// The shape is exactly { projects: Project[] } matching src/types/project.type.ts.
//   npm run cms:generate
import Database from "better-sqlite3";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import type { Project } from "@/types/project.type";

const here = dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.CMS_DB ?? join(here, "content.db");
const OUT = process.env.CONTENT_OUT ?? join(here, "..", "public", "content.json");

const db = new Database(DB_PATH, { readonly: true });

type ProjectRow = {
  id: string;
  type: "video" | "photo";
  title: string;
  source: string;
  placeholder: string | null;
  aspect_ratio: number | null;
};

const rows = db.prepare("SELECT * FROM projects ORDER BY position ASC").all() as ProjectRow[];
const categoriesOf = db.prepare(
  "SELECT category FROM project_categories WHERE project_id = ? ORDER BY category",
);
const detailsOf = db.prepare(
  "SELECT title, content FROM project_details WHERE project_id = ? ORDER BY position ASC",
);

const projects: Project[] = rows.map((row) => {
  const categories = (categoriesOf.all(row.id) as { category: string }[]).map(
    (c) => c.category,
  ) as Project["categories"];

  if (row.type === "video") {
    return {
      id: row.id,
      type: "video",
      title: row.title,
      source: row.source,
      placeholder: row.placeholder ?? "",
      categories,
      details: detailsOf.all(row.id) as { title: string; content: string }[],
    };
  }
  return {
    id: row.id,
    type: "photo",
    title: row.title,
    source: row.source,
    aspectRatio: row.aspect_ratio ?? 1,
    categories,
  };
});

writeFileSync(OUT, JSON.stringify({ projects }, null, 2));
console.log(`Wrote ${projects.length} projects → ${OUT}`);
db.close();
