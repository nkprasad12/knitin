import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { defaultProjectDetails, type Project, type ProjectDetails } from '../common_types';

const DB_NAME = 'knitin_v1';
const PROJECTS_STORE_NAME = 'projectsV1';
const PROJECT_DETAILS_STORE_NAME = 'projectDetailsV1';
const MAX_ATTEMPTS = 3;

interface ProjectsV1Db extends DBSchema {
  [PROJECTS_STORE_NAME]: {
    key: string;
    value: Project;
  };
  [PROJECT_DETAILS_STORE_NAME]: {
    key: string;
    value: ProjectDetails;
  };
}

let dbPromise: Promise<IDBPDatabase<ProjectsV1Db>> | undefined;
let failedAttempts = 0;

function getDb(): Promise<IDBPDatabase<ProjectsV1Db>> {
  if (dbPromise) {
    return dbPromise;
  }
  if (failedAttempts >= MAX_ATTEMPTS) {
    return Promise.reject(new Error(`Failed to open database after ${MAX_ATTEMPTS} attempts`));
  }
  // Concurrent callers share the same attempt
  dbPromise = openDB<ProjectsV1Db>(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(PROJECTS_STORE_NAME)) {
        db.createObjectStore(PROJECTS_STORE_NAME);
      }
      if (!db.objectStoreNames.contains(PROJECT_DETAILS_STORE_NAME)) {
        db.createObjectStore(PROJECT_DETAILS_STORE_NAME);
      }
    },
  }).catch((error: unknown) => {
    failedAttempts += 1;
    dbPromise = undefined;
    throw error;
  });
  return dbPromise;
}

export async function saveProject(project: Project): Promise<void> {
  const db = await getDb();
  const tx = db.transaction([PROJECTS_STORE_NAME, PROJECT_DETAILS_STORE_NAME], 'readwrite');
  const projects = tx.objectStore(PROJECTS_STORE_NAME);
  const details = tx.objectStore(PROJECT_DETAILS_STORE_NAME);

  const isNew = (await projects.getKey(project.id)) === undefined;
  const promises: Promise<unknown>[] = [projects.put(project, project.id)];
  if (isNew) {
    promises.push(details.put(defaultProjectDetails(), project.id));
  }
  await Promise.all(promises);
  await tx.done;
}

export async function restoreProject(id: string): Promise<Project | undefined> {
  return (await getDb()).get(PROJECTS_STORE_NAME, id);
}

export async function listProjects(): Promise<Project[]> {
  return (await getDb()).getAll(PROJECTS_STORE_NAME);
}

export async function setProjectDetails(id: string, details: ProjectDetails): Promise<void> {
  await (await getDb()).put(PROJECT_DETAILS_STORE_NAME, details, id);
}

export async function getProjectDetails(id: string): Promise<ProjectDetails | undefined> {
  return (await getDb()).get(PROJECT_DETAILS_STORE_NAME, id);
}
