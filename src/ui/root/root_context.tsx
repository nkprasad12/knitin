import { SourceAccessor, Setter, createContext } from 'solid-js';
import { Project } from '../projects/project_view';

export interface AppCommonData {
  selectedProject: SourceAccessor<Project | null>;
  setSelectedProject: Setter<Project | null>;
}

export const AppContext = createContext<AppCommonData>();
