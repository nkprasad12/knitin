import { createSignal, Show, useContext } from 'solid-js';
import styles from './root.module.css';
import { Project } from '../projects/project_view';
import { AppContext } from './root_context';
import { Header } from './header';
import { LandingPage } from './landing';
import { ProjectPage } from './project_page';

function MainContent() {
  const common = useContext(AppContext);

  return (
    <Show when={common.selectedProject()} fallback={<LandingPage />}>
      {(project) => <ProjectPage params={{ id: project().id }} />}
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
