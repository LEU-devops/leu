import SimboloDoUrsao from '../../../../components/site/ursao/SimboloDoUrsao'
import { edicoesDoEvento, type Evento } from '../../../../data/historicoCampeoes'
import { chaveEsporte } from '../../../../data/iconesEsportes'
import type { TextoEvento } from '../../../../data/paginasEventos'

/** Year of the next edition: the one after the last with a champion, or this one, if the site is behind. */
function proximaEdicao(evento: Evento, hoje = new Date()): number {
    return Math.max((edicoesDoEvento(evento)[0]?.ano ?? 0) + 1, hoje.getFullYear())
}

/** Last place of the grid of modalities: which of the two that take turns is in the next edition, and when the other one comes back. */
export default function ModalidadeDoAno({ evento, rodizio }: { evento: Evento; rodizio: NonNullable<TextoEvento['rodizio']> }) {
    const ano = proximaEdicao(evento)
    const [tem, volta] = ano % 2 === 0 ? [rodizio.par, rodizio.impar] : [rodizio.impar, rodizio.par]
    return (
        <div className="flex items-center gap-4 leu-md:gap-6">
            <SimboloDoUrsao esporte={chaveEsporte(tem.nome)} className="block size-[clamp(96px,30vw,128px)] shrink-0 leu-md:size-40" />
            <div>
                <p className="m-0 text-[24px] leading-[1.05] font-extrabold text-balance leu-md:text-[32px]">Em <span className="num">{ano}</span> tem <span className="text-leu-red">{tem.nome.toLowerCase()}</span>.</p>
                <p className="m-0 mt-2 text-lg leading-snug text-leu-gray-700">{volta.artigo} {volta.nome.toLowerCase()} volta em <span className="num">{ano + 1}</span>.</p>
            </div>
        </div>
    )
}
