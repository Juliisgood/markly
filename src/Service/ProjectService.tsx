import { database } from "../Databse/database";
import type {Project} from '../types/Project'



export async function getAllProject() {
    return database.project.orderBy('updatedAt').reverse().toArray()
}

export async function getProject(id: string){
    return database.project.get(id)
}


export async function createProject() {
    const now = Date.now();

    const project: Project = {
        id: crypto.randomUUID(),
        title:"Untitled Project"
    }
}



