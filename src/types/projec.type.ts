export type ProjectCategory = "documentary" | "sport" | "lifestyle" | "auto" | "tech";

export type VideoProject = {
  id: string;
  type: "video";
  title: string;
  source: string;
  placeholder: string;
  types: ProjectCategory[];
};

export type PhotoProject = {
  type: "photo";
  title: string;
  source: string;
  category: "documentary" | "sport" | "lifestyle";
};

export type Project = { id: string } & (VideoProject | PhotoProject);
