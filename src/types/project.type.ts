// Categories are dynamic: managed from the backoffice and shipped in content.json.
export type ProjectCategory = string;

export type Detail = {
  title: string;
  content: string;
};

export type VideoProject = {
  id: string;
  type: "video";
  title: string;
  source: string;
  placeholder: string;
  categories: ProjectCategory[];
  // Whether the project shows under the sidebar's "All" filter (default true;
  // optional so an older content.json without the field still works).
  includeInAll?: boolean;
  details: Detail[];
};

// A single photo, belonging to a PhotoProject (the group).
export type Photo = {
  id: string;
  source: string;
  aspectRatio: number;
};

// A photo project groups several photos under a name + description.
export type PhotoProject = {
  id: string;
  name: string;
  description: string;
  categories: ProjectCategory[];
  // Credits, mirroring video projects (optional so an older content.json works).
  details?: Detail[];
  // Whether the project shows under the sidebar's "All" filter (default true;
  // optional so an older content.json without the field still works).
  includeInAll?: boolean;
  photos: Photo[];
};

// Runtime content.json shape: videos and photo projects are two separate lists.
export type Content = {
  categories?: ProjectCategory[];
  projects: VideoProject[];
  photoProjects: PhotoProject[];
};
