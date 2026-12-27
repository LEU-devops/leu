import { Link } from 'react-router-dom'
import Contagem from '../../../components/site/Contagem'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { anosDeHistoria, contarModalidades } from '../../../lib/numeros'
import { listarTimes } from '../../../services/leu'

/** The size of the league in one line: years, atléticas, courses and the modalities of the teams page. Each number counts up when it comes on screen, and the ones with a page of their own lead to it. */
export default function NumerosLeu() {
    const t = textos.home.numeros
    const times = useAsync(listarTimes, []).dados
    const numeros = [
        { valor: anosDeHistoria(), rotulo: t.anos },
        { valor: t.totalAtleticas, rotulo: t.atleticas, para: '/atleticas' },
        { valor: t.totalCursos, rotulo: t.cursos },
        { valor: times && contarModalidades(times), rotulo: t.modalidades, para: '/times' },
    ]
    return (
        <ul className="m-0 mt-14 grid list-none grid-cols-2 gap-x-6 gap-y-10 p-0 leu-md:mt-20 leu-md:grid-cols-4">
            {numeros.map(({ valor, rotulo, para }, i) => {
                const conteudo = (
                    <>
                        <span className="num -ml-[0.03em] block text-[clamp(88px,26vw,120px)] leading-[0.8] font-extrabold leu-md:text-[clamp(110px,13vw,190px)]">{valor ? <Contagem valor={valor} atraso={i * 120} /> : '\u00a0'}</span>
                        <span className={cx('mt-4 block text-lg leading-snug font-semibold', para && 'underline decoration-2 underline-offset-4 group-hover:decoration-4')}>{rotulo}</span>
                    </>
                )
                return <li key={rotulo}>{para ? <Link to={para} className="group block w-fit text-inherit transition-colors duration-150 hover:text-leu-red">{conteudo}</Link> : conteudo}</li>
            })}
        </ul>
    )
}
