import { Project } from "./project_view";


interface AddProjectDialogProps {
  onSubmit: (data: Project) => void;
}

export function AddProjectDialog({ onSubmit }: AddProjectDialogProps) {

    function handleSubmit(event: Event) {
        event.preventDefault();
        const form = event.target as HTMLFormElement;
        const formData = new FormData(form);
        const data: Project = {
            id: Date.now().toString() + Math.random().toString(36).substring(2, 15),
            name: formData.get("projectName") as string,
            description: formData.get("projectDescription") as string,
        };
        onSubmit(data);
        form.reset();
        (document.getElementById("add-project-dialog") as HTMLDialogElement).close();
    }

    return (
    <dialog id="add-project-dialog">
      <h2>Add New Project</h2>
      <form onSubmit={handleSubmit}>
        <label for="projectName">Project Name:</label>
        <input type="text" id="projectName" name="projectName" required />
        <label for="projectDescription">Project Description:</label>
        <textarea id="projectDescription" name="projectDescription"></textarea>
        <button type="submit">Add Project</button>
      </form>
    </dialog>
  );
}
