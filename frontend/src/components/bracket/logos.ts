const LOGOS_MAP: Record<string, string> = {
    AAAECA: 'AAAECA',
    AAAETA: 'AAAETA',
    AAAFEA: 'AAAFEA',
    AAAFEAGRI: 'AAAFEAGRI',
    AAAFEE: 'AAAFEE',
    AAAFEQ: 'AAAFEQ',
    AAAMEC: 'AAAMEC',
    AAAKI: 'AAAKI',
    AAAXD: 'AAAXD',
    ECA: 'AAAECA',
    ETA: 'AAAETA',
    FEA: 'AAAFEA',
    FEAGRI: 'AAAFEAGRI',
    FEE: 'AAAFEE',
    FEEC: 'AAAFEE',
    FEQ: 'AAAFEQ',
    EQ: 'AAAFEQ',
    MEC: 'AAAMEC',
    AKI: 'AAAKI',
    KI: 'AAAKI',
    XD: 'AAAXD',
}

/** Address of a team's logo, by its name in the edition; null when there is none. */
export function logoPath(name: string): string | null {
    const imageName = LOGOS_MAP[name]
    return imageName ? `/logos/${imageName}.webp` : null
}
