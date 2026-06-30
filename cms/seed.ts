// Seeds the CMS database from the original hardcoded data (src/data/projects.data.ts).
// Run once to bootstrap; the admin (built later) becomes the source of truth afterwards.
// Videos go into `projects`; photos are grouped by filename prefix (<prefix>_photo_n)
// into photo_projects + photos.
//   npm run cms:seed
import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { PROJECTS } from "@/data/projects.data";
import type { ProjectCategory } from "@/types/project.type";

const here = dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.CMS_DB ?? join(here, "content.db");

// Media moved from /videos|/images (bundled) to /media/* (served from the VPS media dir).
const toMediaPath = (p: string) =>
  p.replace(/^\/videos\//, "/media/videos/").replace(/^\/images\//, "/media/images/");

// "/media/images/aigle_photo_1.webp" → "aigle"; name → "Aigle".
function photoPrefix(source: string): string | null {
  const m = source.match(/\/([^/]+)_photo_\d+\.webp$/i);
  return m ? m[1] : null;
}
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const db = new Database(DB_PATH);
db.pragma("foreign_keys = ON");
db.exec(readFileSync(join(here, "schema.sql"), "utf8"));

db.exec(`
  DELETE FROM photos;
  DELETE FROM photo_project_categories;
  DELETE FROM photo_projects;
  DELETE FROM project_details;
  DELETE FROM project_categories;
  DELETE FROM projects;
`);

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
const insertPhotoProject = db.prepare(
  `INSERT INTO photo_projects (id, name, description, position) VALUES (@id, @name, @description, @position)`,
);
const insertPhotoCategory = db.prepare(
  "INSERT INTO photo_project_categories (photo_project_id, category) VALUES (?, ?)",
);
const insertPhoto = db.prepare(
  `INSERT INTO photos (id, photo_project_id, source, aspect_ratio, position)
   VALUES (@id, @photo_project_id, @source, @aspect_ratio, @position)`,
);

type Group = {
  id: string;
  name: string;
  position: number;
  categories: Set<ProjectCategory>;
  photos: { id: string; source: string; aspectRatio: number }[];
};

const seed = db.transaction(() => {
  const groups = new Map<string, Group>();
  let videoPos = 0;
  let groupPos = 0;

  for (const project of PROJECTS) {
    if (project.type === "video") {
      insertProject.run({
        id: project.id,
        type: "video",
        title: project.title,
        source: toMediaPath(project.source),
        placeholder: toMediaPath(project.placeholder),
        aspect_ratio: null,
        position: videoPos++,
      });
      project.categories.forEach((c) => insertCategory.run(project.id, c));
      project.details.forEach((d, di) => insertDetail.run(project.id, d.title, d.content, di));
      continue;
    }

    // photo → group by filename prefix
    const source = toMediaPath(project.source);
    const prefix = photoPrefix(source);
    if (!prefix) {
      console.warn(`Skipping photo without <prefix>_photo_n pattern: ${project.source}`);
      continue;
    }
    let group = groups.get(prefix);
    if (!group) {
      group = { id: prefix, name: capitalize(prefix), position: groupPos++, categories: new Set(), photos: [] };
      groups.set(prefix, group);
    }
    project.categories.forEach((c) => group.categories.add(c));
    group.photos.push({ id: project.id, source, aspectRatio: project.aspectRatio });
  }

  for (const group of groups.values()) {
    insertPhotoProject.run({ id: group.id, name: group.name, description: "", position: group.position });
    [...group.categories].forEach((c) => insertPhotoCategory.run(group.id, c));
    group.photos.forEach((p, i) =>
      insertPhoto.run({
        id: p.id,
        photo_project_id: group.id,
        source: p.source,
        aspect_ratio: p.aspectRatio,
        position: i,
      }),
    );
  }

  console.log(`Seeded ${videoPos} videos + ${groups.size} photo projects (${DB_PATH})`);
});

seed();
db.close();
