import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Project } from '../projects/project_view';

const DB_NAME = 'knitin_v1';
const STORE_NAME = 'projectsV1';
const MAX_ATTEMPTS = 3;

interface ProjectsV1Db extends DBSchema {
  [STORE_NAME]: {
    key: string;
    value: Project;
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
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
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
  await (await getDb()).put(STORE_NAME, project, project.id);
}

export async function restoreProject(id: string): Promise<Project | undefined> {
  return (await getDb()).get(STORE_NAME, id);
}

export async function listProjects(): Promise<Project[]> {
  return (await getDb()).getAll(STORE_NAME);
}
