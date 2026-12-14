import { useContext } from 'solid-js';
import { AppContext } from '../root/root_context';
import styles from './project.module.css';

export interface Project {
  id: string;
  name: string;
  pattern: File;
}

export function ProjectView(props: { project: Project }) {
  const common = useContext(AppContext);

  return (
    <div class={styles.project} onClick={() => common.setSelectedProject(props.project)}>
      <h2>{props.project.name}</h2>
      <div>{props.project.pattern.name}</div>
    </div>
  );
}
