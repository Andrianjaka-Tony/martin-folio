export type ProjectCategory = "documentary" | "sport" | "lifestyle" | "auto" | "tech";

export type VideoProject = {
  type: "video";
  title: string;
  source: string;
  placeholder: string;
  categories: ProjectCategory[];
};

export type PhotoProject = {
  type: "photo";
  title: string;
  source: string;
  aspectRatio: number;
  categories: ProjectCategory[];
};

export type Project = { id: string } & (VideoProject | PhotoProject);
