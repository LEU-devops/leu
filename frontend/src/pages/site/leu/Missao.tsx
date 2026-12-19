import { Card, SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'

const t = textos.missao

export default function Missao() {
    return (
        <section className="py-(--section-y)" aria-labelledby="missao-titulo">
            <div className="container-site">
                <SectionTitle id="missao-titulo" rotulo={t.rotulo}>{t.titulo}</SectionTitle>
                <ol className="m-0 grid list-none gap-5 p-0 leu-md:grid-cols-3">
                    {t.itens.map((item) => (
                        <li key={item.numero}>
                            <Card className="h-full gap-3 p-7 [&_p]:m-0 [&_p]:text-leu-gray-700" como="div">
                                <span className="font-display text-[40px] leading-none text-leu-red" aria-hidden="true">{item.numero}</span>
                                <h3>{item.titulo}</h3>
                                <p>{item.texto}</p>
                            </Card>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    )
}
