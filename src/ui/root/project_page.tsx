import { createMemo, Loading, refresh, Show } from 'solid-js';
import { getProjectDetails, restoreProject, setProjectDetails } from '../storage/project_storage';
import { Project, ProjectDetails } from '../common_types';
import { RouteProps } from '@solidjs/router';

function getProject(id: string | undefined): Promise<Project | undefined> {
  if (id === undefined) {
    return Promise.resolve(undefined);
  }
  return restoreProject(id);
}

function projectDetails(id: string | undefined): Promise<ProjectDetails | undefined> {
  if (id === undefined) {
    return Promise.resolve(undefined);
  }
  return getProjectDetails(id);
}

export function ProjectPage(props: RouteProps<{ id: string }>) {
  const project = createMemo(() => getProject(props.params.id));
  const details = createMemo(() => projectDetails(props.params.id));

  async function incrementRow() {
    const id = props.params.id;
    if (id === undefined) {
      return;
    }
    const currentDetails = details();
    if (currentDetails === undefined) {
      // Ignore a tap during loading, when the user may not expect it.
      return;
    }
    await setProjectDetails(id, { rowCount: currentDetails.rowCount + 1 });
    await refresh(details);
  }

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
                <div class="rowCount" onClick={() => incrementRow()}>
                  <Show when={details()} fallback={<>Loading...</>}>
                    {(currentDetails) => <>Row {currentDetails().rowCount}</>}
                  </Show>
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
