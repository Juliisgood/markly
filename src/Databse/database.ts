import Dexie, { type Table } from "dexie";
import type { Project } from "../types/Project";

class MarklyDatabase extends Dexie {
    projects!: Table<Project, string>;

    constructor() {
        super("MarklyDatabase");

        this.version(1).stores({
            projects: "id, title, updatedAt",
        });
    }
}

export const database = new MarklyDatabase();