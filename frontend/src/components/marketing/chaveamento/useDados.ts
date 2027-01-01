import { useEffect, useState } from 'react'
import { getMatches, getModalities } from '../../../services/competition'
import type { CopaEdition, Modality, ScheduledMatch } from '../../../types/competition'
import { logoPath } from '../../bracket/logos'
import { carregarDoSite } from './arquivos'
import { FONTES_DO_SITE } from './estilo'

export interface Dados {
    edition: CopaEdition
    /** Only the modalities with a bracket built. */
    modalidades: Modality[]
    semChave: Modality[]
    partidas: Map<string, ScheduledMatch[]>
    times: { id: number; nome: string }[]
    escudos: Map<string, HTMLImageElement>
    logos: { branca: HTMLImageElement | null; preta: HTMLImageElement | null }
}

async function carregar(edition: CopaEdition): Promise<Dados> {
    const [todas, jogos] = await Promise.all([getModalities(edition.id), getMatches(edition.id)])
    const partidas = new Map<string, ScheduledMatch[]>()
    const times = new Map<number, string>()
    for (const jogo of jogos) {
        partidas.set(jogo.modality_code, [...(partidas.get(jogo.modality_code) ?? []), jogo])
        if (jogo.team_a_id !== null && jogo.team_a_name) times.set(jogo.team_a_id, jogo.team_a_name)
        if (jogo.team_b_id !== null && jogo.team_b_name) times.set(jogo.team_b_id, jogo.team_b_name)
    }
    const enderecos = [...new Set([...times.values()].map(logoPath).filter((e) => e !== null))]
    // The canvas does not wait for fonts or images: everything is ready before the first drawing.
    const [imagens, branca, preta] = await Promise.all([
        Promise.all(enderecos.map(carregarDoSite)),
        carregarDoSite('/LEU/branco_transparente.webp'),
        carregarDoSite('/LEU/preto_transparente.webp'),
        ...FONTES_DO_SITE.map((f) => document.fonts.load(f.css(40, true)).catch(() => [])),
    ])
    const escudos = new Map<string, HTMLImageElement>()
    enderecos.forEach((endereco, i) => {
        const imagem = imagens[i]
        if (imagem) escudos.set(endereco, imagem)
    })
    const chaves = todas.filter((m) => m.type === 'chaveamento')
    return {
        edition,
        modalidades: chaves.filter((m) => partidas.has(m.code)),
        semChave: chaves.filter((m) => !partidas.has(m.code)),
        partidas,
        times: [...times].map(([id, nome]) => ({ id, nome })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
        escudos,
        logos: { branca, preta },
    }
}

/**
 * Brackets of an edition, with the images they use. `dados` is null until the first one arrives; while another edition
 * loads it stays on the one before, so the editor keeps what was already chosen.
 */
export function useDados(edition: CopaEdition | null): { dados: Dados | null; erro: boolean } {
    const [dados, setDados] = useState<Dados | null>(null)
    const [erroDe, setErroDe] = useState<CopaEdition | null>(null)
    useEffect(() => {
        if (!edition) return
        let cancelado = false
        carregar(edition).then((novos) => {
            if (cancelado) return
            setDados(novos)
            setErroDe(null)
        }, () => !cancelado && setErroDe(edition))
        return () => { cancelado = true }
    }, [edition])
    return { dados, erro: edition !== null && erroDe === edition }
}
