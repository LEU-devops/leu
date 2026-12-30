import { useState } from 'react'
import { Link } from 'react-router-dom'
import EscudoAtletica from '../../../components/site/EscudoAtletica'
import { cx } from '../../../lib/cx'
import type { Atletica } from '../../../types/site'
import Disco from './botao/Disco'
import { ladoDe, noPreto, travada, type Escolha } from './escudosNaQuadra'

/**
 * One of the nine shields of the court. In the presentation it is only the shield, a link to its atlética. With `escolha`, the
 * button of the table grows in its place, one after the other round the court, to be chosen. What is clicked is a layer on top.
 */
export default function EscudoDaQuadra({ atletica: a, i, escolha, className, tamanho }: { atletica: Atletica; i: number; escolha?: Escolha; className?: string; tamanho: string }) {
    const escolhida = ladoDe(escolha, i) >= 0
    // The buttons are only downloaded by whoever opens the game, and stay for the way back.
    const [abriu, setAbriu] = useState(false)
    if (escolha && !abriu) setAbriu(true)
    // And the shields of the presentation, only by who sees it: the page of the game begins without it.
    const [apresentou, setApresentou] = useState(false)
    if (!escolha && !apresentou) setApresentou(true)
    const [falhou, setFalhou] = useState(false)
    const desenho = cx(tamanho, !escolha && noPreto[a.siglaCompleta])
    const camada = 'absolute inset-0 rounded-full focus-visible:rounded-full'
    const atraso = { transitionDelay: `${i * 30}ms` }
    return (
        <div className={cx('relative flex items-center justify-center rounded-full', className, escolhida ? 'max-leu-md:opacity-35' : escolha?.esperando && 'opacity-35')}>
            <span data-escudo style={atraso} className={cx('flex transition-[scale,opacity] duration-300', escolha && 'scale-50 opacity-0')}>
                {/* public/logos/quadra: the shields in the size they have here, because shrunk by the browser the small letters blur. */}
                {!apresentou ? <span className="size-(--tamanho)" /> : a.escudo?.url.startsWith('/logos/') && !falhou
                    ? <img src={`/logos/quadra/${a.siglaCompleta}-184.webp`} srcSet={`/logos/quadra/${a.siglaCompleta}-92.webp 92w, /logos/quadra/${a.siglaCompleta}-184.webp 184w`} sizes="(min-width: 60rem) 92px, 10vw" width={92} height={92} alt="" loading="lazy" decoding="async" onError={() => setFalhou(true)} className={cx('size-(--tamanho) max-w-none', desenho)} />
                    : <EscudoAtletica atletica={a} decorativo semMoldura className={desenho} />}
            </span>
            <span style={atraso} className={cx('absolute inset-0 transition-[scale] duration-300', escolha ? 'scale-100 ease-elastico' : 'scale-0 ease-in')}>
                {abriu && <Disco atletica={a} />}
            </span>
            {escolha
                ? <button type="button" aria-label={a.siglaCompleta} aria-pressed={escolhida} disabled={travada(escolha, i)} onClick={() => escolha.aoEscolher(i)} className={cx(camada, 'cursor-pointer border-0 bg-transparent p-0 disabled:cursor-default')} />
                : <Link to={`/atleticas/${a.siglaCompleta}`} aria-label={a.siglaCompleta} className={camada} />}
        </div>
    )
}
