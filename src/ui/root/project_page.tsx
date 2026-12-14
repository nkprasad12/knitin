import styles from './root.module.css';
import { createMemo, Loading, Show } from 'solid-js';
import { restoreProject } from '../storage/project_storage';

export function ProjectPage(props: { params: { id: string } }) {
  const project = createMemo(() => restoreProject(props.params.id));

  return (
    <div class={styles.project}>
      <Loading fallback={<span>Loading project...</span>}>
        <Show when={project()} fallback={<span>Project not found</span>}>
          {(currentProject) => (
            <>
              <h2>{currentProject().name}</h2>
              <div>{currentProject().pattern.name}</div>
              <iframe src={URL.createObjectURL(currentProject().pattern)} />
            </>
          )}
        </Show>
      </Loading>
    </div>
  );
}
