export type ProjectCategory = "documentary" | "sport" | "lifestyle" | "auto" | "tech";

export type VideoProject = {
  id: string;
  type: "video";
  title: string;
  source: string;
  placeholder: string;
  categories: ProjectCategory[];
};

export type PhotoProject = {
  id: string;
  type: "photo";
  title: string;
  source: string;
  aspectRatio: number;
  categories: ProjectCategory[];
};

export type Project = VideoProject | PhotoProject;
