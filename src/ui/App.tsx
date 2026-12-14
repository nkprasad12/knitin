import { createSignal, createStore, For, refresh, Refreshable } from 'solid-js';
import styles from './App.module.css';
import { AddProjectDialog } from './projects/add_project';
import { Project, ProjectView } from './projects/project_view';
import { saveProject, listProjects } from './storage/project_storage';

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

function Header() {
  return (
    <header>
      <h1 class={styles.title}>
        knitin{' '}
        <img src="/icon.svg" alt="knitin logo" width="64" height="64" class={styles.headerIcon} />
      </h1>
    </header>
  );
}

function LandingPage() {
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

export function App() {
  return (
    <div class={styles.page}>
      <Header />
      <LandingPage />
    </div>
  );
}
