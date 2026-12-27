import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'
import { numerosParceiros } from '../../../data/numerosParceiros'
import { formatarNumero } from '../../../lib/numeros'

const t = textos.parceiros.ondeAparece
const mil = formatarNumero(numerosParceiros.milSeguidoresInstagram)

/**
 * What a sponsor gets: a real shirt with two brands on it, up to the edge of the screen, and the places where a brand shows.
 * Only places that the LEU has confirmed: no promise of format, event or audience.
 */
export default function OndeAparece() {
    return (
        <section className="grid md:min-h-[600px] md:grid-cols-[39%_1fr] leu-md:min-h-[min(84svh,760px)]" aria-labelledby="onde-aparece">
            <div className="relative overflow-hidden max-md:aspect-[4/5] max-md:max-h-[80svh] max-md:w-full">
                <img src="/times/fotos/basquete-masculino/05-camisa-1.webp" alt={t.foto} loading="lazy" decoding="async" className="absolute inset-0 block size-full object-cover object-[50%_45%]" />
            </div>
            <div className="self-center px-(--gutter) py-(--section-y) md:pr-[max(var(--gutter),calc((100vw-var(--content-max))/2))] md:pl-10 leu-md:pl-12 leu-lg:pl-16">
                <h2 id="onde-aparece" className="m-0 max-w-[18ch] text-balance">{t.titulo}</h2>
                <dl className="m-0 mt-8 border-b border-leu-gray-200 leu-md:mt-10">
                    {t.lugares.map((l) => (
                        <div key={l.nome} className="grid gap-x-6 gap-y-1 border-t border-leu-gray-200 py-5 leu-lg:grid-cols-[210px_1fr] leu-lg:items-baseline leu-lg:py-6">
                            <dt className="text-xl font-bold">{l.nome}</dt>
                            <dd className="m-0"><TextoLongo className="max-w-[52ch] text-[17px] text-leu-gray-700 sm:text-lg">{l.texto(mil)}</TextoLongo></dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    )
}
