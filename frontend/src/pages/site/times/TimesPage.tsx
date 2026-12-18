import { useParams } from 'react-router-dom'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { listarTimes } from '../../../services/leu'
import CtaModalidade from './CtaModalidade'
import GradeTimes from './GradeTimes'
import HeroTimes from './HeroTimes'
import { rotuloNaipe } from './naipes'

/** /times and /times/:id: the open team lives in the URL. */
export default function TimesPage() {
    const { id } = useParams()
    const times = useAsync(listarTimes, [])
    const aberto = id ? times.dados?.find((t) => t.id === id) : undefined

    usePageMeta(
        aberto ? `${aberto.modalidade} ${rotuloNaipe[aberto.naipe]} · ${textos.paginas.times.titulo}` : textos.paginas.times.titulo,
        aberto ? `${aberto.modalidade} ${rotuloNaipe[aberto.naipe]}: treinos, competições e como entrar no time.` : textos.paginas.times.descricao,
    )

    return (
        <>
            <HeroTimes />
            <GradeTimes estado={times} idAberto={id} />
            <CtaModalidade />
        </>
    )
}
