import { useNavigate } from '@solidjs/router';
import { Router } from '../router/router';

export interface Project {
  id: string;
  name: string;
  pattern: File;
}

export function ProjectView(props: { project: Project }) {
  const navigate = useNavigate();
  return (
    <div class="projectItem" onClick={() => navigate(Router.paths.project(props.project.id))}>
      <h2>{props.project.name}</h2>
      <div>{props.project.pattern.name}</div>
    </div>
  );
}
