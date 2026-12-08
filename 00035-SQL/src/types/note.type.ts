

export interface INote {
    id: number
    content: string
    description: string
    user: number
}

export type InputNote = Omit<INote, "id">