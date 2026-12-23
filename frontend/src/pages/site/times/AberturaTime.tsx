import { IconArrowLeft } from '@tabler/icons-react'
import { useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { IconeCheers, IconeInstagram, LinkRede } from '../../../components/ui'
import { tamanhoCapa } from '../../../data/capasTimes'
import { cx } from '../../../lib/cx'
import { urlInstagram } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import CapaTime from './CapaTime'
import FotoTime from './FotoTime'

interface Props {
    time: Time
    nome: string
    /** Handle without the @. */
    instagram?: string
    cheers?: string
}

const icone = '-my-3 ml-1 align-middle hover:text-leu-red-on-dark sm:ml-2'

/** Height of the strip from tablets up: the shield (104px) or the link and one line of name, plus the padding. */
const FAIXA = '150px'

/**
 * Opening of a team page, on black under the floating header: the photo from edge to edge (when there is one) and,
 * always below it, a strip with shield, name and social links. From tablets up the photo shrinks so that both fit
 * the first screen; the strip never does, so a name in two lines only takes height from the photo.
 */
export default function AberturaTime({ time, nome, instagram, cheers }: Props) {
    const { search } = useLocation()
    const [falhou, setFalhou] = useState(false)
    const temCapa = temDado(time.capa) && !falhou
    const palavras = nome.split(' ')
    const medidas = { '--faixa': FAIXA, '--foto-min': tamanhoCapa(time.id).alturaMinima ?? '0px' } as CSSProperties

    return (
        <header
            style={medidas}
            className={cx('on-dark flex flex-col bg-leu-black text-leu-paper', temCapa ? 'md:max-h-[max(100svh,calc(var(--foto-min)+var(--faixa)))]' : 'pt-(--header-h)')}
        >
            {temCapa && <CapaTime id={time.id} capa={time.capa!} alt={`Foto da equipe de ${nome}`} onError={() => setFalhou(true)} />}
            <div className="flex shrink-0 items-center py-6 md:min-h-(--faixa) md:py-4">
                <div className="container-site grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 md:gap-x-8">
                    <FotoTime
                        time={time}
                        prioridade
                        alt={`Escudo de ${nome}`}
                        className="size-24 border-0 md:row-span-2 md:size-26"
                    />
                    <Link to={{ pathname: '/times', search }} className="inline-flex min-h-(--tap-min) items-center gap-2 justify-self-end font-semibold text-leu-paper hover:text-leu-red-on-dark md:self-end md:justify-self-start">
                        <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os times
                    </Link>
                    {/* The icons are tied to the last word, so they stay beside the name when it wraps. */}
                    <h1 aria-label={nome} className="col-span-2 mt-5 mb-0 text-[length:clamp(2.25rem,5vw,4rem)] leading-none md:col-span-1 md:mt-1 md:self-start">
                        {palavras.slice(0, -1).join(' ')}{' '}
                        <span className="whitespace-nowrap">
                            {palavras.at(-1)}
                            {instagram && <LinkRede href={urlInstagram(instagram)} nome="Ver perfil no Instagram" descricao={`Perfil no Instagram @${instagram}`} icone={<IconeInstagram tamanho={34} />} className={icone} />}
                            {cheers && <LinkRede href={cheers} nome="Loja na Cheers" descricao="Loja do time na Cheers" icone={<IconeCheers tamanho={34} />} className={icone} />}
                        </span>
                    </h1>
                </div>
            </div>
        </header>
    )
}
