import styles from './root.module.css';
import { createMemo, createSignal, Loading, Show } from 'solid-js';
import { restoreProject } from '../storage/project_storage';
import { Project } from '../projects/project_view';
import { RouteProps } from '@solidjs/router';

function getProject(id: string | undefined): Promise<Project | undefined> {
  if (id === undefined) {
    return Promise.resolve(undefined);
  }
  return restoreProject(id);
}

export function ProjectPage(props: RouteProps<{ id: string }>) {
  const project = createMemo(() => getProject(props.params.id));
  const [rowCount, setRowCount] = createSignal(1);

  return (
    <div class={styles.project}>
      <Loading fallback={<span>Loading project...</span>}>
        <Show when={project()} fallback={<span>Project not found</span>}>
          {(currentProject) => (
            <>
              <h2>{currentProject().name}</h2>
              <div>{currentProject().pattern.name}</div>
              <iframe src={URL.createObjectURL(currentProject().pattern)} />
              <div class={styles.rowCount} onClick={() => setRowCount(rowCount() + 1)}>
                Row {rowCount()}
              </div>
            </>
          )}
        </Show>
      </Loading>
    </div>
  );
}
