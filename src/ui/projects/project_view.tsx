import styles from './project.module.css';

export interface Project {
  id: string;
  name: string;
  description?: string;
}

export const SAMPLE_PROJECTS: Project[] = [
  {
    id: '1',
    name: 'Project 1',
    description: 'Description for Project 1',
  },
  {
    id: '2',
    name: 'Project 2',
    description: 'Description for Project 2',
  },
];

export function ProjectView({ project }: { project: Project }) {
  return (
    <div class={styles.project}>
      <h2>{project.name}</h2>
      {project.description && <p>{project.description}</p>}
    </div>
  );
}
