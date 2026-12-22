import { useState, type ReactNode, type Ref } from 'react'
import { capaPequena, fundoDoEscudo } from '../../../data/times'
import { textoSobre } from '../../../lib/contraste'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'

interface Props {
    time: Time
    /** Text laid over the base: on the photo it sits on a light darkening; on the escudo colour it takes the contrasting colour. */
    legenda?: ReactNode
    /** Size and position of the escudo when there is no cover (default: centred, 60% of the height). */
    classeEscudo?: string
    /** Above the fold: load now instead of lazily. */
    prioridade?: boolean
    altCapa?: string
    altEscudo?: string
    /** Thumbnail: use the 960px cover instead of the 1600px one. */
    pequena?: boolean
    ref?: Ref<HTMLDivElement>
}

const escudoCentral = 'absolute left-1/2 top-1/2 h-[60%] -translate-x-1/2 -translate-y-1/2'

/**
 * Fills its (positioned, sized) parent with the team's cover photo; without one, with its escudo
 * (public/times/<id>.webp) on the escudo's own background colour from data/times.ts.
 */
export default function MidiaTime({ time, legenda, classeEscudo = escudoCentral, prioridade, altCapa = '', altEscudo = '', pequena, ref }: Props) {
    const [capaFalhou, setCapaFalhou] = useState(false)
    const [escudoFalhou, setEscudoFalhou] = useState(false)
    const carregamento = prioridade ? 'eager' : 'lazy'
    const prioridadeBusca = prioridade ? 'high' : 'auto'

    if (temDado(time.capa) && !capaFalhou) {
        return (
            <div ref={ref} className="absolute inset-0 overflow-hidden bg-leu-black text-white">
                <img
                    src={pequena ? capaPequena(time.capa!) : time.capa}
                    alt={altCapa}
                    width={1600}
                    height={1065}
                    loading={carregamento}
                    fetchPriority={prioridadeBusca}
                    className="size-full object-cover object-[center_10%] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    onError={() => setCapaFalhou(true)}
                />
                {legenda && (
                    <>
                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/65 to-transparent" aria-hidden="true" />
                        <div className="absolute inset-x-0 bottom-0">{legenda}</div>
                    </>
                )}
            </div>
        )
    }

    const fundo = fundoDoEscudo(time.id)
    const temEscudo = temDado(time.foto?.url) && !escudoFalhou
    return (
        <div
            ref={ref}
            className={`absolute inset-0 overflow-hidden ${fundo.borda ? 'border border-leu-gray-200' : ''}`}
            style={{ backgroundColor: fundo.cor, color: textoSobre(fundo.cor) }}
        >
            {temEscudo && (
                <img
                    src={time.foto!.url}
                    alt={altEscudo}
                    width={400}
                    height={400}
                    loading={carregamento}
                    fetchPriority={prioridadeBusca}
                    className={`${classeEscudo} aspect-square w-auto max-w-[90%] object-contain`}
                    onError={() => setEscudoFalhou(true)}
                />
            )}
            {legenda && <div className="absolute inset-x-0 bottom-0">{legenda}</div>}
        </div>
    )
}
