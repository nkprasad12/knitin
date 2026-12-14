import { createSignal, createStore, For, refresh, Refreshable } from 'solid-js';
import styles from './root.module.css';
import { AddProjectDialog } from '../projects/add_project';
import { Project, ProjectView } from '../projects/project_view';
import { saveProject, listProjects } from '../storage/project_storage';

function AddNewProject(props: { projects: Refreshable<Project[]> }) {
  const [isAddProjectDialogOpen, setIsAddProjectDialogOpen] = createSignal(false);
  return (
    <span>
      <AddProjectDialog
        open={isAddProjectDialogOpen()}
        setOpen={setIsAddProjectDialogOpen}
        onSubmit={(newProject) => saveProject(newProject).then(() => refresh(props.projects))}
      />
      <button class={styles.addButton} onClick={() => setIsAddProjectDialogOpen(true)}>
        Add Project
      </button>
    </span>
  );
}

export function LandingPage() {
  const [projects] = createStore(async () => listProjects(), [] as Project[]);

  return (
    <main>
      <div>
        <p class={styles.subtitle}>
          Greetings! <AddNewProject projects={projects} />
        </p>
      </div>
      <div class={styles.projects}>
        <For each={projects}>{(project) => <ProjectView project={project} />}</For>
      </div>
    </main>
  );
}
