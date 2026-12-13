import styles from './project.module.css';

export interface Project {
  id: string;
  name: string;
  pattern: File;
}

export function ProjectView(props: { project: Project }) {
  return (
    <div class={styles.project}>
      <h2>{props.project.name}</h2>
      <iframe src={URL.createObjectURL(props.project.pattern)} />
    </div>
  );
}
