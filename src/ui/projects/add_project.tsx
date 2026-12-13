import { Dialog } from '../basics/dialog';
import { Project } from './project_view';

interface AddProjectDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  onSubmit: (data: Project) => void;
}

export function AddProjectDialog(props: AddProjectDialogProps) {
  function handleSubmit(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const data: Project = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 15),
      name: formData.get('projectName') as string,
      description: formData.get('projectDescription') as string,
    };
    props.onSubmit(data);
    form.reset();
    props.setOpen(false);
  }

  return (
    <Dialog open={props.open} onClose={() => props.setOpen(false)}>
      <h2>Add New Project</h2>
      <form onSubmit={handleSubmit}>
        <label for="projectName">Project Name:</label>
        <input type="text" id="projectName" name="projectName" required />
        <label for="projectDescription">Project Description:</label>
        <textarea id="projectDescription" name="projectDescription" />
        <button type="submit">Add Project</button>
      </form>
    </Dialog>
  );
}
