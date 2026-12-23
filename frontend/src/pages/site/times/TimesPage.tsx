import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { EstadoAsync } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { listarTimes } from '../../../services/leu'
import CtaModalidade from './CtaModalidade'
import GradeTimes from './GradeTimes'
import HeroTimes from './HeroTimes'
import { subtituloDoTime } from './naipes'
import PaginaTime from './PaginaTime'

/** /times (list of sports) and /times/:id (page of one team). */
export default function TimesPage() {
    const { id } = useParams()
    const { search } = useLocation()
    const times = useAsync(listarTimes, [])
    const time = id ? times.dados?.find((t) => t.id === id) : undefined

    // Going from one team to another starts at the top.
    const aberto = time?.id
    useEffect(() => {
        if (aberto) window.scrollTo(0, 0)
    }, [aberto])

    usePageMeta(
        time ? `${time.modalidade} ${subtituloDoTime(time)}` : textos.paginas.times.titulo,
        time ? `${time.modalidade} ${subtituloDoTime(time)}: sobre, treinos, conquistas e como entrar no time.` : textos.paginas.times.descricao,
        time ? `${time.modalidade} ${subtituloDoTime(time)} | Times | LEU` : undefined,
    )

    if (id) {
        return (
            <>
                {/* The header floats over these pages: while there is no team to show, it needs something dark behind it. */}
                {!time && <div className="h-[calc(var(--header-h)+48px)] bg-leu-black" />}
                <EstadoAsync estado={times} mensagemVazio="Nenhum time cadastrado ainda.">
                    {() =>
                        time ? (
                            <PaginaTime key={time.id} time={time} todos={times.dados ?? []} />
                        ) : (
                            <div className="container-site py-16">
                                <p className="m-0 mb-4 text-lg font-semibold">Não encontramos esse time.</p>
                                <Link to={{ pathname: '/times', search }} className="toque font-semibold underline">Voltar para os times</Link>
                            </div>
                        )
                    }
                </EstadoAsync>
            </>
        )
    }

    return (
        <>
            <HeroTimes />
            <GradeTimes estado={times} />
            <CtaModalidade />
        </>
    )
}
