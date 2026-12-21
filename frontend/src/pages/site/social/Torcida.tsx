import { Card, Imagem, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { temDado } from '../../../lib/temDado'
import { obterImagensSite } from '../../../services/leu'

const t = textos.social.torcida

/** Supporters: text, 3 mini-cards and a photo of the mascot or flags. */
export default function Torcida() {
    const imagens = useAsync(obterImagensSite, [])
    return (
        <section id="torcida" className="py-(--section-y)" aria-labelledby="torcida-titulo">
            <div className={cx('container-site grid items-start gap-10 leu-md:items-center leu-md:gap-16', temDado(imagens.dados?.torcida?.url) && 'leu-md:grid-cols-[1.4fr_1fr]')}>
                <div>
                    <SectionTitle id="torcida-titulo" subtitulo={t.texto}>{t.titulo}</SectionTitle>
                    <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
                        {t.cards.map((c) => (
                            <li key={c.titulo}>
                                <Card tom="cinza" className="h-full gap-1.5 p-5">
                                    <h3 className="m-0 text-lg">{c.titulo}</h3>
                                    <p className="m-0 text-sm text-leu-gray-700">{c.texto}</p>
                                </Card>
                            </li>
                        ))}
                    </ul>
                </div>
                <Imagem imagem={imagens.dados?.torcida} proporcao={4 / 5} />
            </div>
        </section>
    )
}
