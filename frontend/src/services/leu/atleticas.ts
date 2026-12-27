import { atleticasMock } from '../../mocks/atleticas'
import type { Atletica } from '../../types/site'
import { buscar, urlArquivo } from './fonte'

/**
 * Colours the database was first filled with, before the official ones were known. While an atlética still has
 * its provisional colour, the site shows the official palette; one edited in "Gerenciar entidade" is kept.
 */
const PROVISORIAS: Record<string, string> = {
    AAAFEE: '#9f1239',
    AAAFEA: '#854d0e',
    AAAFEAGRI: '#4d7c0f',
    AAAFEQ: '#9a3412',
    AAAMEC: '#334155',
    AAAECA: '#1e3a8a',
    AAAETA: '#0f766e',
    AAAKI: '#14532d',
    AAAXD: '#0f172a',
}

/** Fills what the database does not have yet: official colours, Instagram, Cheers and LinkedIn. */
function comOficiais(a: Atletica): Atletica {
    const oficial = atleticasMock.find((m) => m.siglaCompleta === a.siglaCompleta)
    if (!oficial) return a
    const provisoria = a.paleta.primaria.toLowerCase() === PROVISORIAS[a.siglaCompleta]
    return { ...a, paleta: provisoria ? oficial.paleta : a.paleta, instagram: a.instagram || oficial.instagram, cheers: a.cheers || oficial.cheers, linkedin: a.linkedin || oficial.linkedin }
}

/** The uploaded shield, or the default one in public/logos. */
function comEscudo(a: Atletica): Atletica {
    const escudo = a.escudo
        ? { ...a.escudo, url: urlArquivo(a.escudo.url) }
        : { url: `/logos/${a.siglaCompleta}.webp`, alt: `Escudo da atlética ${a.sigla}`, proporcao: 1 }
    return { ...a, escudo }
}

export async function listarAtleticas(): Promise<Atletica[]> {
    return (await buscar('/atleticas', () => atleticasMock)).map(comOficiais).map(comEscudo)
}
