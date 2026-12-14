import { createSignal, createStore, For, refresh, Refreshable, Show, useContext } from 'solid-js';
import styles from './root.module.css';
import { AddProjectDialog } from '../projects/add_project';
import { Project, ProjectView } from '../projects/project_view';
import { saveProject, listProjects } from '../storage/project_storage';
import { AppContext } from './root_context';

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

function ProjectPage(props: { project: Project }) {
  return (
    <div class={styles.project}>
      <h2>{props.project.name}</h2>
      <div>{props.project.pattern.name}</div>
      <iframe src={URL.createObjectURL(props.project.pattern)} />
    </div>
  );
}

function MainContent() {
  const common = useContext(AppContext);

  return (
    <Show when={common.selectedProject()} fallback={<LandingPage />}>
      {(project) => <ProjectPage project={project()} />}
    </Show>
  );
}

export function App() {
  const [selectedProject, setSelectedProject] = createSignal<Project | null>(null);

  return (
    <AppContext value={{ selectedProject, setSelectedProject }}>
      <div class={styles.page}>
        <Header />
        <MainContent />
      </div>
    </AppContext>
  );
}
