// Generates content.json from the CMS database — the public site reads this at runtime.
// Shape = { projects: VideoProject[], photoProjects: PhotoProject[] }, matching
// src/types/project.type.ts (Content).
//   npm run cms:generate
import Database from "better-sqlite3";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import type { VideoProject, PhotoProject, Photo, ProjectCategory } from "@/types/project.type";

const here = dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.CMS_DB ?? join(here, "content.db");
const OUT = process.env.CONTENT_OUT ?? join(here, "..", "public", "content.json");

const db = new Database(DB_PATH, { readonly: true });

// ── Videos ───────────────────────────────────────────────────────────────────
type VideoRow = { id: string; title: string; source: string; placeholder: string | null };
const videoRows = db
  .prepare("SELECT id, title, source, placeholder FROM projects WHERE type = 'video' ORDER BY position ASC")
  .all() as VideoRow[];
const catsOf = db.prepare("SELECT category FROM project_categories WHERE project_id = ? ORDER BY category");
const detailsOf = db.prepare(
  "SELECT title, content FROM project_details WHERE project_id = ? ORDER BY position ASC",
);

const projects: VideoProject[] = videoRows.map((row) => ({
  id: row.id,
  type: "video",
  title: row.title,
  source: row.source,
  placeholder: row.placeholder ?? "",
  categories: (catsOf.all(row.id) as { category: ProjectCategory }[]).map((c) => c.category),
  details: detailsOf.all(row.id) as { title: string; content: string }[],
}));

// ── Photo projects ───────────────────────────────────────────────────────────
type PhotoProjectRow = { id: string; name: string; description: string };
type PhotoRow = { id: string; source: string; aspect_ratio: number };
const ppRows = db
  .prepare("SELECT id, name, description FROM photo_projects WHERE enabled = 1 ORDER BY position ASC")
  .all() as PhotoProjectRow[];
const ppCatsOf = db.prepare(
  "SELECT category FROM photo_project_categories WHERE photo_project_id = ? ORDER BY category",
);
const photosOf = db.prepare(
  "SELECT id, source, aspect_ratio FROM photos WHERE photo_project_id = ? AND enabled = 1 ORDER BY position ASC",
);

const photoProjects: PhotoProject[] = ppRows.map((row) => ({
  id: row.id,
  name: row.name,
  description: row.description ?? "",
  categories: (ppCatsOf.all(row.id) as { category: ProjectCategory }[]).map((c) => c.category),
  photos: (photosOf.all(row.id) as PhotoRow[]).map(
    (p): Photo => ({ id: p.id, source: p.source, aspectRatio: p.aspect_ratio }),
  ),
}));

writeFileSync(OUT, JSON.stringify({ projects, photoProjects }, null, 2));
console.log(`Wrote ${projects.length} videos + ${photoProjects.length} photo projects → ${OUT}`);
db.close();
