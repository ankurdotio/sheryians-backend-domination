

export interface INote {
    id: number
    content: string
    description: string
}

export type InputNote = Omit<INote, "id">