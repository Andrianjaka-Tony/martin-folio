-- SQLite schema for the martin-folio CMS.
-- Mirrors the TypeScript types in src/types/project.type.ts (no reinvention):
--   Project / VideoProject / PhotoProject, with the array fields normalised
--   (categories, details) and an explicit `position` for display order, since
--   the public site relies on order (video next/prev + photo gallery).

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS projects (
  id            TEXT PRIMARY KEY,                                    -- slug, e.g. "bolzy"
  type          TEXT NOT NULL CHECK (type IN ('video', 'photo')),
  title         TEXT NOT NULL,
  source        TEXT NOT NULL,                                       -- /media/videos/… | /media/images/…
  placeholder   TEXT,                                                -- video only (poster)
  aspect_ratio  REAL,                                                -- photo only
  position      INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ProjectCategory[] — fixed enum, many per project
CREATE TABLE IF NOT EXISTS project_categories (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category   TEXT NOT NULL CHECK (category IN ('documentary', 'sport', 'lifestyle', 'auto', 'tech')),
  PRIMARY KEY (project_id, category)
);

-- Detail[] — video only, ordered { title, content }
CREATE TABLE IF NOT EXISTS project_details (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  content    TEXT NOT NULL,
  position   INTEGER NOT NULL DEFAULT 0
);

-- ── Photo projects ────────────────────────────────────────────────────────────
-- Photos are grouped under a project (name + description). Videos stay in the
-- `projects` table above; photos live here, decoupled.

CREATE TABLE IF NOT EXISTS photo_projects (
  id          TEXT PRIMARY KEY,                                        -- slug, e.g. "aigle"
  name        TEXT NOT NULL,                                           -- e.g. "Aigle"
  description TEXT NOT NULL DEFAULT '',
  position    INTEGER NOT NULL DEFAULT 0,
  enabled     INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ProjectCategory[] — at the photo-project level
CREATE TABLE IF NOT EXISTS photo_project_categories (
  photo_project_id TEXT NOT NULL REFERENCES photo_projects(id) ON DELETE CASCADE,
  category         TEXT NOT NULL CHECK (category IN ('documentary', 'sport', 'lifestyle', 'auto', 'tech')),
  PRIMARY KEY (photo_project_id, category)
);

CREATE TABLE IF NOT EXISTS photos (
  id               TEXT PRIMARY KEY,
  photo_project_id TEXT NOT NULL REFERENCES photo_projects(id) ON DELETE CASCADE,
  source           TEXT NOT NULL,                                      -- /media/images/…
  aspect_ratio     REAL NOT NULL DEFAULT 1,
  position         INTEGER NOT NULL DEFAULT 0,
  enabled          INTEGER NOT NULL DEFAULT 1,
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_projects_position ON projects(position);
CREATE INDEX IF NOT EXISTS idx_categories_project ON project_categories(project_id);
CREATE INDEX IF NOT EXISTS idx_details_project ON project_details(project_id);
CREATE INDEX IF NOT EXISTS idx_photo_projects_position ON photo_projects(position);
CREATE INDEX IF NOT EXISTS idx_photo_categories_project ON photo_project_categories(photo_project_id);
CREATE INDEX IF NOT EXISTS idx_photos_project ON photos(photo_project_id, position);
