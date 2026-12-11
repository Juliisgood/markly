import { database } from "../Databse/database";
import type {Project} from '../types/Project'



export async function getAllProject(): Promise<Project[]> {
    return database.projects.orderBy('updatedAt').reverse().toArray()
}

export async function getOneProject(id: string): Promise<Project | undefined>{
    return database.projects.get(id)
}


export async function createProject(): Promise<Project> {
    const now = Date.now();
    const project: Project = {
        id: crypto.randomUUID(),
        title:"Untitled Project",
        content:'# New Project\n\nStart writing...',
        createdAt:now,
        updatedAt:now,
    };

    await database.projects.add(project)
    return project;
}


export async function updateProject(
    id:string,
    title:string,
    content:string,
): Promise <number> {
    return database.projects.update(id, {
        title,
        content,
        updatedAt:Date.now(),
    });
}


export async function deleteProject(id: string): Promise<void> {
    return database.projects.delete(id)
}


