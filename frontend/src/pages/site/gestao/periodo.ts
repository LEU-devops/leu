export interface Periodo {
    started_on: string
    ended_on: string | null
}

export function periodoValido({ started_on, ended_on }: Periodo): boolean {
    return started_on !== '' && (ended_on === null || (ended_on !== '' && ended_on >= started_on))
}
