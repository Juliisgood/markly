import Dexie, { type Table } from "dexie";

export interface MarkdownDocument {
    id: string;
    title: string;
    content: string;
    createdAt: number;
    updatedAt: number;
}

class MarklyDatabase extends Dexie {
    project!: Table<MarkdownDocument, string>;

    constructor() {
        super('MarklyDatabase')
        this.version(1).stores({
            projects:"id, title, updateAt",
        })

      
    }
}

export const database = new MarklyDatabase();