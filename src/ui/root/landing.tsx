import { createSignal, createStore, For, onCleanup, refresh, Refreshable, Show } from 'solid-js';
import { AddProjectDialog } from '../projects/add_project';
import { ProjectView } from '../projects/project_view';
import { saveProject, listProjects } from '../storage/project_storage';
import { Project } from '../common_types';

function AddNewProject(props: { projects: Refreshable<Project[]> }) {
  const [isAddProjectDialogOpen, setIsAddProjectDialogOpen] = createSignal(false);
  return (
    <span>
      <AddProjectDialog
        open={isAddProjectDialogOpen()}
        setOpen={setIsAddProjectDialogOpen}
        onSubmit={(newProject) => saveProject(newProject).then(() => refresh(props.projects))}
      />
      <button class="addButton" onClick={() => setIsAddProjectDialogOpen(true)}>
        Add Project
      </button>
    </span>
  );
}

function useMediaQuery(query: string) {
  const result = window.matchMedia(query);
  const [matches, setMatches] = createSignal(result.matches);
  const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
  result.addEventListener('change', onChange);
  onCleanup(() => result.removeEventListener('change', onChange));

  return matches;
}

export function LandingPage() {
  const isPwa = useMediaQuery('(display-mode: standalone)');
  const [projects] = createStore(async () => listProjects(), [] as Project[]);

  return (
    <main class="landing">
      <Show
        when={isPwa()}
        fallback={
          <p class="subtitle">Greetings! Tap Share and then Add to Home Screen to get started.</p>
        }
      >
        <div>
          <p class="subtitle">
            Greetings! <AddNewProject projects={projects} />
          </p>
        </div>
        <div>
          <For each={projects}>{(project) => <ProjectView project={project} />}</For>
        </div>
      </Show>
    </main>
  );
}
