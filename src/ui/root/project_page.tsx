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
    <div class="projectPage">
      <Loading fallback={<span>Loading project...</span>}>
        <Show when={project()} fallback={<span>Project not found</span>}>
          {(currentProject) => (
            <>
              <h2 class="projectTitle">
                {currentProject().name} <span class="pdfName">{currentProject().pattern.name}</span>
              </h2>
              <div class="projectPageContent">
                <div class="rowCount" onClick={() => setRowCount(rowCount() + 1)}>
                  Row {rowCount()}
                </div>
                <iframe src={URL.createObjectURL(currentProject().pattern)} />
              </div>
            </>
          )}
        </Show>
      </Loading>
    </div>
  );
}
