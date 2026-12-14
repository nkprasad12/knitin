import { createSignal, createStore, For, refresh } from 'solid-js';
import styles from './App.module.css';
import { AddProjectDialog } from './projects/add_project';
import { Project, ProjectView } from './projects/project_view';
import { saveProject, listProjects } from './storage/project_storage';

export function App() {
  const [isAddProjectDialogOpen, setIsAddProjectDialogOpen] = createSignal(false);
  const [projects] = createStore(async () => listProjects(), [] as Project[]);

  return (
    <main class={styles.page}>
      <AddProjectDialog
        open={isAddProjectDialogOpen()}
        setOpen={setIsAddProjectDialogOpen}
        onSubmit={(newProject) => saveProject(newProject).then(() => refresh(projects))}
      />
      <div>
        <h1 class={styles.title}>knitin</h1>
        <p class={styles.subtitle}>Greetings!</p>
        <button class={styles.addButton} onClick={() => setIsAddProjectDialogOpen(true)}>
          Add Project
        </button>
      </div>
      <div class={styles.projects}>
        <For each={projects}>{(project) => <ProjectView project={project} />}</For>
      </div>
    </main>
  );
}
