import { IconArrowLeft } from '@tabler/icons-react'
import { useState } from 'react'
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

/**
 * Opening of a team page, on black under the floating header: team photo (when there is one), shield, name and
 * social links. From tablets up the name sits over the bottom of the photo; on phones, and for photos where it
 * would cover people (`nomeAbaixo`), it goes right below it.
 */
export default function AberturaTime({ time, nome, instagram, cheers }: Props) {
    const { search } = useLocation()
    const [falhou, setFalhou] = useState(false)
    const temCapa = temDado(time.capa) && !falhou
    const { nomeAbaixo } = tamanhoCapa(time.id)
    const palavras = nome.split(' ')

    return (
        <header className="on-dark relative bg-leu-black text-leu-paper">
            {temCapa && <CapaTime id={time.id} capa={time.capa!} alt={`Foto da equipe de ${nome}`} onError={() => setFalhou(true)} />}
            <div
                className={cx(
                    temCapa ? 'pb-8 md:pb-10' : 'pt-[calc(var(--header-h)+24px)] pb-10 md:pt-[calc(var(--header-h)+56px)] md:pb-16',
                    temCapa && nomeAbaixo && 'md:pt-8',
                    temCapa && !nomeAbaixo && 'md:absolute md:inset-x-0 md:bottom-0 md:bg-[linear-gradient(0deg,rgb(14_14_14/0.92)_0%,rgb(14_14_14/0.72)_50%,transparent_100%)] md:pt-14 md:pb-8',
                    temCapa && nomeAbaixo !== 'sempre' && 'leu-md:absolute leu-md:inset-x-0 leu-md:bottom-0 leu-md:bg-[linear-gradient(0deg,rgb(14_14_14/0.92)_0%,rgb(14_14_14/0.72)_50%,transparent_100%)] leu-md:pt-24 leu-md:pb-8',
                )}
            >
                <div className="container-site grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 md:gap-x-8">
                    <FotoTime
                        time={time}
                        prioridade
                        alt={`Escudo de ${nome}`}
                        className={cx('border-0 md:row-span-2', temCapa ? 'relative z-10 -mt-8 size-24 md:mt-0 md:size-32' : 'size-24 md:size-44')}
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
