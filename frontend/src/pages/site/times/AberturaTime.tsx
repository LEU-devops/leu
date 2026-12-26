import { IconArrowLeft, IconSend } from '@tabler/icons-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button, IconeCheers, IconeInstagram, LinkRede } from '../../../components/ui'
import { escudosBrancos } from '../../../data/capasTimes'
import { cx } from '../../../lib/cx'
import { urlDmInstagram, urlInstagram } from '../../../lib/formato'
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

const destaque = 'portrait:hover:text-leu-red landscape:hover:text-leu-red-on-dark'
/** Icons of the networks. On portrait screens they are over white, so the label is black. */
const rede = { posicao: 'acima', className: cx('-my-3 ml-1 align-middle sm:ml-2', destaque), classeEtiqueta: 'portrait:bg-leu-black portrait:text-leu-paper' } as const

/** Darkens only the base of the photo, in eased steps, so that it has no visible edge. */
const sombra = 'landscape:bg-[linear-gradient(0deg,rgb(10_10_10/0.86)_0%,rgb(10_10_10/0.72)_28%,rgb(10_10_10/0.42)_55%,rgb(10_10_10/0.14)_80%,transparent_100%)]'

/**
 * Opening of a team page, in two layouts chosen by the orientation of the screen, under the floating header.
 * Landscape: shield, name, links and the button to talk to the team inside the photo, at its bottom left.
 * Portrait: photo on top and white below it, with the shield half over each and the name in black, like a profile, and the button.
 * Without a photo, black takes its place in both, tall enough for the shade of the header not to reach the shield.
 */
export default function AberturaTime({ time, nome, instagram, cheers }: Props) {
    const { search } = useLocation()
    const [falhou, setFalhou] = useState(false)
    const temCapa = temDado(time.capa) && !falhou
    const palavras = nome.split(' ')

    return (
        <header className="relative landscape:bg-leu-black landscape:[&_:focus-visible]:shadow-(--focus-ring-dark)">
            {temCapa
                ? <CapaTime id={time.id} capa={time.capa!} alt={`Foto da equipe de ${nome}`} onError={() => setFalhou(true)} />
                : <div data-capa className="h-[calc(var(--header-h)+100px)] bg-leu-black md:h-[calc(var(--header-h)+116px)] landscape:h-(--header-h)" />}
            {/* Without a photo, on landscape screens, the black goes down to the name: the header stays clear until its end. */}
            {!temCapa && <span data-capa aria-hidden="true" className="absolute bottom-0 portrait:hidden" />}
            <div
                className={cx(
                    'relative portrait:text-leu-black landscape:py-8 landscape:text-leu-paper landscape:[@media(max-height:499px)]:py-5',
                    temCapa ? 'landscape:absolute landscape:inset-x-0 landscape:bottom-0 landscape:pt-32 landscape:[@media(max-height:499px)]:pt-20' : 'landscape:pt-12 landscape:[@media(max-height:499px)]:pt-12',
                    temCapa && sombra,
                )}
            >
                <div className="container-site grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 md:gap-x-8 landscape:[@media(max-height:499px)]:gap-x-5">
                    <FotoTime
                        time={time}
                        prioridade
                        alt={`Escudo de ${nome}`}
                        className={cx(
                            'border-0 portrait:-mt-12 portrait:size-24 portrait:ring-4 portrait:ring-leu-paper portrait:md:-mt-16 portrait:md:size-32',
                            'landscape:row-span-2 landscape:size-26 landscape:leu-lg:size-32 landscape:[@media(max-height:499px)]:size-16',
                            escudosBrancos.has(time.id) && 'portrait:border',
                        )}
                    />
                    <Link to={{ pathname: '/times', search }} className={cx('inline-flex min-h-(--tap-min) items-center gap-2 self-end font-semibold portrait:justify-self-end landscape:justify-self-start landscape:[@media(max-height:499px)]:-mb-2', destaque)}>
                        <IconArrowLeft size={20} stroke={1.5} aria-hidden="true" /> Voltar para os times
                    </Link>
                    {/* The icons are tied to the last word, so they stay beside the name when it wraps. */}
                    <h1 aria-label={nome} data-transicao-destino className="m-0 text-[length:clamp(2.75rem,6vw,5.5rem)] leading-[0.92] portrait:col-span-2 portrait:mt-4 landscape:mt-1 landscape:self-start landscape:[@media(max-height:499px)]:text-[length:32px]">
                        {palavras.slice(0, -1).join(' ')}{' '}
                        <span className="whitespace-nowrap">
                            {palavras.at(-1)}
                            {instagram && <LinkRede href={urlInstagram(instagram)} nome="Ver perfil no Instagram" descricao={`Perfil no Instagram @${instagram}`} icone={<IconeInstagram tamanho={34} />} {...rede} />}
                            {cheers && <LinkRede href={cheers} nome="Loja na Cheers" descricao="Loja do time na Cheers" icone={<IconeCheers tamanho={34} />} {...rede} />}
                        </span>
                    </h1>
                    {instagram && (
                        <div className="portrait:col-span-2 portrait:mt-5 landscape:col-start-2 landscape:mt-5 landscape:[@media(max-height:499px)]:mt-3">
                            <Button href={urlDmInstagram(instagram)} target="_blank" rel="noopener noreferrer" icone={<IconSend size={18} stroke={1.75} />} className="min-h-12 max-sm:w-full">
                                Chamar no Instagram<span className="sr-only"> @{instagram} (abre em nova aba)</span>
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}
