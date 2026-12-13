import { createSignal } from "solid-js";
import styles from "./App.module.css";
import { AddProjectDialog } from "./projects/add_project";
import { Project, ProjectView } from "./projects/project_view";

export function App() {
  const [projects, setProjects] = createSignal<Project[]>([]);

  return (
    <main class={styles.page}>
      <AddProjectDialog
        onSubmit={(newProject) => setProjects([...projects(), newProject])}
      />
      <div>
        <h1 class={styles.title}>knitin</h1>
        <p class={styles.subtitle}>Greetings!</p>
        <button
          class={styles.addButton}
          onClick={() =>
            // @ts-expect-error
            document.getElementById("add-project-dialog")?.showModal()
          }
        >
          Add Project
        </button>
      </div>
      <div class={styles.projects}>
        {projects().map((project) => (
          <ProjectView project={project} />
        ))}
      </div>
    </main>
  );
}
