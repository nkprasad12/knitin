export interface Project {
  id: string;
  name: string;
  pattern: File;
}

export interface ProjectDetails {
  rowCount: number;
}

export function defaultProjectDetails(): ProjectDetails {
  return { rowCount: 1 };
}
