import { IconTrophy } from '@tabler/icons-react'
import { useState } from 'react'
import { corMedalha, type Medalha } from '../../../lib/conquistas'
import { conquistasDaAtletica, nomeEvento, type Evento, type Posicao, type ResumoEvento } from '../../../data/historicoCampeoes'

const medalhaDaPosicao: Record<Posicao, Medalha> = { 1: 'ouro', 2: 'prata', 3: 'bronze' }
const rotuloPosicao: Record<Posicao, string> = { 1: 'Campeã', 2: 'Vice-campeã', 3: '3º lugar' }

type Grupo = 'todos' | 'copa-bixe' | 'copa-eng' | 'jubileu' | 'outros'
const grupos: { id: Grupo; rotulo: string }[] = [
    { id: 'todos', rotulo: 'Todos' },
    { id: 'copa-bixe', rotulo: 'Copa Bixe' },
    { id: 'copa-eng', rotulo: 'Copa Eng' },
    { id: 'jubileu', rotulo: 'JubiLEU' },
    { id: 'outros', rotulo: 'Outros' },
]

function grupoDe(evento: Evento): Exclude<Grupo, 'todos'> {
    return evento === 'copa-bixe' || evento === 'copa-eng' || evento === 'jubileu' ? evento : 'outros'
}

function plural(n: number, singular: string, pluralForma: string) {
    return `${n} ${n === 1 ? singular : pluralForma}`
}

/** Only what the atlética won: "9 títulos · 3 vices", never "0 terceiros". */
function linhaResumo(r: ResumoEvento) {
    return [
        r.titulos > 0 && plural(r.titulos, 'título', 'títulos'),
        r.vices > 0 && plural(r.vices, 'vice', 'vices'),
        r.terceiros > 0 && plural(r.terceiros, 'terceiro', 'terceiros'),
    ].filter(Boolean).join(' · ')
}

interface Linha {
    chave: string
    ano: number
    rotulo: string
    posicao?: Posicao
    detalhe?: string
    grupo: Exclude<Grupo, 'todos'>
}

/** Results of an atlética in Copa Bixe, Copa Eng, JubiLEU and the other events, from data/historicoCampeoes.ts. */
export default function HistoricoAtletica({ id }: { id: string }) {
    const [grupo, setGrupo] = useState<Grupo>('todos')
    const { resumo, resultados, torcida } = conquistasDaAtletica(id)

    const linhas: Linha[] = [
        ...resultados.map((r) => ({ chave: `${r.evento}-${r.ano}`, ano: r.ano, rotulo: nomeEvento[r.evento], posicao: r.posicao, grupo: grupoDe(r.evento) })),
        ...torcida.map((t) => ({ chave: `torcida-${t.evento}-${t.ano}`, ano: t.ano, rotulo: 'Troféu Torcida', detalhe: nomeEvento[t.evento], grupo: 'outros' as const })),
    ].sort((a, b) => b.ano - a.ano)

    if (linhas.length === 0) return <p className="m-0 text-[#4D483F]">Ainda sem pódio registrado no histórico da LEU.</p>

    const abas = grupos.filter((g) => g.id === 'todos' || linhas.some((l) => l.grupo === g.id))
    const visiveis = grupo === 'todos' ? linhas : linhas.filter((l) => l.grupo === grupo)

    return (
        <div>
            <ul className="m-0 mb-6 grid list-none gap-1 p-0">
                {resumo.map((r) => (
                    <li key={r.evento}>
                        <strong>{nomeEvento[r.evento]}</strong> <span className="text-[#4D483F]">— {linhaResumo(r)}</span>
                    </li>
                ))}
                {torcida.length > 0 && (
                    <li>
                        <strong>Troféu Torcida</strong> <span className="text-[#4D483F]">— {plural(torcida.length, 'troféu', 'troféus')}</span>
                    </li>
                )}
            </ul>

            <div role="tablist" aria-label="Evento" className="mb-4 flex flex-wrap gap-2">
                {abas.map((g) => {
                    const ativa = g.id === grupo
                    return (
                        <button
                            key={g.id}
                            type="button"
                            role="tab"
                            aria-selected={ativa}
                            onClick={() => setGrupo(g.id)}
                            className={`inline-flex min-h-(--tap-min) cursor-pointer items-center rounded-full border px-4 text-sm font-semibold ${ativa ? 'border-leu-black bg-leu-black text-leu-paper' : 'border-leu-gray-200 bg-white text-leu-black hover:border-leu-black'}`}
                        >
                            {g.rotulo}
                        </button>
                    )
                })}
            </div>

            <ul className="m-0 list-none border-t border-leu-gray-200 p-0">
                {visiveis.map((l) => (
                    <li key={l.chave} className="grid grid-cols-[3.5rem_1.5rem_1fr] items-center gap-x-3 border-b border-leu-gray-200 py-3">
                        <span className="num text-[#4D483F]">{l.ano}</span>
                        {l.posicao ? <IconTrophy size={22} stroke={1.75} className={corMedalha[medalhaDaPosicao[l.posicao]]} aria-hidden="true" /> : <span aria-hidden="true" />}
                        <span>
                            <span className="font-semibold">{l.rotulo}</span>
                            {l.detalhe && <span className="text-[#4D483F]"> · {l.detalhe}</span>}
                            {l.posicao && <span className={l.posicao === 1 ? 'font-bold text-[#C10000]' : 'text-[#4D483F]'}> · {rotuloPosicao[l.posicao]}</span>}
                        </span>
                    </li>
                ))}
            </ul>

            <p className="m-0 mt-4 text-sm text-[#4D483F]">Pódios completos apenas nas edições com classificação oficial registrada. Fonte: arquivo da LEU.</p>
        </div>
    )
}
