/** Atléticas of engineering courses that are not in the LEU, by name, with their networks: Instagram without the @ and the page on Cheers, both from the list of links of each one. No LinkedIn page of theirs was found (30/12/2026). */
export const atleticasDeFora = {
    AAACEC: { instagram: '_aaacec', cheers: 'https://cheers.com.br/pagina/aaacec' },
    AAACeL: { instagram: 'polvounicamp', cheers: 'https://cheers.com.br/pagina/atletica-cesar-lattes~4993' },
} satisfies Record<string, { instagram: string; linkedin?: string; cheers?: string }>

export type AtleticaDeFora = keyof typeof atleticasDeFora

/**
 * The 14 courses of engineering of the Unicamp and the atlética of each one, for "Qual é a minha atlética?" (/atleticas). In
 * alphabetical order of what comes after "Engenharia".
 */
export type CursoEngenharia = { curso: string } & (
    /** Full name of an atlética of the LEU (route /atleticas/<id>). */
    | { atletica: string }
    /** Atléticas that are not in the LEU: name, the answer that completes "Sua atlética é a …" and, when the course plays the Copas with an atlética of the LEU, which one. */
    | { deFora: AtleticaDeFora; resposta: string; nasCopas?: string }
)

export const cursosEngenharia: CursoEngenharia[] = [
    { curso: 'Engenharia Agrícola', atletica: 'AAAFEAGRI' },
    { curso: 'Engenharia de Alimentos', atletica: 'AAAFEA' },
    { curso: 'Engenharia Ambiental', atletica: 'AAAETA' },
    { curso: 'Engenharia Civil', atletica: 'AAAXD' },
    { curso: 'Engenharia de Computação', deFora: 'AAACEC', nasCopas: 'AAAFEE', resposta: 'É a mesma da Ciência da Computação e não faz parte da LEU. Mesmo assim, você joga as copas da LEU com a Elétrica, pela FEEC, e pode entrar nos times.' },
    { curso: 'Engenharia de Controle e Automação', atletica: 'AAAECA' },
    { curso: 'Engenharia Elétrica', atletica: 'AAAFEE' },
    { curso: 'Engenharia Física', deFora: 'AAACeL', resposta: 'É a Associação Atlética Acadêmica César Lattes e não faz parte da LEU. Mesmo assim, os times da LEU estão abertos para você.' },
    { curso: 'Engenharia de Manufatura', atletica: 'AAAKI' },
    { curso: 'Engenharia Mecânica', atletica: 'AAAMEC' },
    { curso: 'Engenharia de Produção', atletica: 'AAAKI' },
    { curso: 'Engenharia Química', atletica: 'AAAFEQ' },
    { curso: 'Engenharia de Telecomunicações', atletica: 'AAAETA' },
    { curso: 'Engenharia de Transportes', atletica: 'AAAETA' },
]

/** The API keeps the course without "Engenharia": "Elétrica", "Alimentos". */
export const semEngenharia = (curso: string) => curso.replace(/^Engenharia (de )?/, '')

/** The courses in a list to choose from, with the value that the API keeps. */
export const opcoesDeCurso = cursosEngenharia.map(({ curso }) => ({ valor: semEngenharia(curso), rotulo: curso }))
