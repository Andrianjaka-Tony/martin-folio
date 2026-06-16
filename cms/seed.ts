// Seeds the CMS database from the original hardcoded data (src/data/projects.data.ts).
// Run once to bootstrap; the admin (built later) becomes the source of truth afterwards.
//   npm run cms:seed
import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { PROJECTS } from "@/data/projects.data";
import type { VideoProject, PhotoProject } from "@/types/project.type";

const here = dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.CMS_DB ?? join(here, "content.db");

// Media moved from /videos|/images (bundled) to /media/* (served from the VPS media dir).
const toMediaPath = (p: string) =>
  p.replace(/^\/videos\//, "/media/videos/").replace(/^\/images\//, "/media/images/");

const db = new Database(DB_PATH);
db.pragma("foreign_keys = ON");
db.exec(readFileSync(join(here, "schema.sql"), "utf8"));

db.exec("DELETE FROM project_details; DELETE FROM project_categories; DELETE FROM projects;");

const insertProject = db.prepare(
  `INSERT INTO projects (id, type, title, source, placeholder, aspect_ratio, position)
   VALUES (@id, @type, @title, @source, @placeholder, @aspect_ratio, @position)`,
);
const insertCategory = db.prepare(
  "INSERT INTO project_categories (project_id, category) VALUES (?, ?)",
);
const insertDetail = db.prepare(
  "INSERT INTO project_details (project_id, title, content, position) VALUES (?, ?, ?, ?)",
);

const seed = db.transaction(() => {
  PROJECTS.forEach((project, i) => {
    insertProject.run({
      id: project.id,
      type: project.type,
      title: project.title,
      source: toMediaPath(project.source),
      placeholder: project.type === "video" ? toMediaPath((project as VideoProject).placeholder) : null,
      aspect_ratio: project.type === "photo" ? (project as PhotoProject).aspectRatio : null,
      position: i,
    });
    project.categories.forEach((category) => insertCategory.run(project.id, category));
    if (project.type === "video") {
      (project as VideoProject).details.forEach((d, di) =>
        insertDetail.run(project.id, d.title, d.content, di),
      );
    }
  });
});

seed();
console.log(`Seeded ${PROJECTS.length} projects → ${DB_PATH}`);
db.close();
