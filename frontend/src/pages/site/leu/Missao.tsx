import { SectionTitle } from '../../../components/ui'
import { textos } from '../../../content/textos'

const t = textos.missao

export default function Missao() {
    return (
        <section className="py-(--section-y)" aria-labelledby="missao-titulo">
            <div className="container-site">
                <SectionTitle id="missao-titulo" rotulo={t.rotulo}>{t.titulo}</SectionTitle>
                <ol className="m-0 grid list-none gap-x-8 gap-y-12 p-0 leu-md:grid-cols-3">
                    {t.itens.map((item) => (
                        <li key={item.numero} className="flex flex-col gap-4 border-t-4 border-leu-black pt-6 [&_p]:m-0 [&_p]:max-w-[40ch] [&_p]:text-lg [&_p]:text-leu-gray-700">
                            <h3 className="text-[length:calc(var(--text-h3)*1.3)]">{item.titulo}</h3>
                            <p>{item.texto}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    )
}
