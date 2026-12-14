import styles from './root.module.css';
import { Project } from '../projects/project_view';

export function ProjectPage(props: { project: Project }) {
  return (
    <div class={styles.project}>
      <h2>{props.project.name}</h2>
      <div>{props.project.pattern.name}</div>
      <iframe src={URL.createObjectURL(props.project.pattern)} />
    </div>
  );
}
