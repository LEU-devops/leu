/**
 * Fila única dos salvamentos das copas. A tela muda na hora e o servidor recebe uma mudança de cada
 * vez, na ordem em que foram feitas, mesmo que a pessoa já tenha ido para outra página.
 */

export interface Falha {
    id: number
    texto: string
    /** Só quando tentar de novo pode funcionar (sem internet, servidor fora do ar). */
    repetir?: () => void
    /** A tela que fez a mudança; sem ela aberta, não há como repetir. */
    dono: object
}

export interface EstadoSalvamentos {
    /** Mudanças que o servidor ainda não confirmou. */
    pendentes: number
    falhas: Falha[]
}

let estado: EstadoSalvamentos = { pendentes: 0, falhas: [] }
let fila: Promise<void> = Promise.resolve()
let proximaFalha = 1
const ouvintes = new Set<() => void>()

function mudar(novo: Partial<EstadoSalvamentos>) {
    estado = { ...estado, ...novo }
    ouvintes.forEach((avisar) => avisar())
}

export function lerSalvamentos(): EstadoSalvamentos {
    return estado
}

export function ouvirSalvamentos(avisar: () => void): () => void {
    ouvintes.add(avisar)
    return () => ouvintes.delete(avisar)
}

/** Põe um salvamento no fim da fila. A tarefa cuida dos próprios erros. */
export function enfileirar(tarefa: () => Promise<void>): void {
    mudar({ pendentes: estado.pendentes + 1 })
    fila = fila
        .then(tarefa)
        .catch(() => undefined)
        .then(() => mudar({ pendentes: estado.pendentes - 1 }))
}

/** Espera o que já está na fila: quem carrega dados logo depois de uma mudança não pode ler os antigos. */
export function salvamentosConcluidos(): Promise<void> {
    return fila
}

export function avisarFalha(falha: Omit<Falha, 'id'>): void {
    mudar({ falhas: [...estado.falhas, { ...falha, id: proximaFalha++ }] })
}

export function dispensarFalha(id: number): void {
    mudar({ falhas: estado.falhas.filter((falha) => falha.id !== id) })
}

/** A tela fechou: os avisos dela continuam, mas sem "Tentar de novo". */
export function impedirRepeticao(dono: object): void {
    if (estado.falhas.some((falha) => falha.dono === dono && falha.repetir))
        mudar({ falhas: estado.falhas.map((falha) => (falha.dono === dono ? { ...falha, repetir: undefined } : falha)) })
}
