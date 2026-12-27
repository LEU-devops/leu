import TextoLongo from '../../../components/site/TextoLongo'
import { textos } from '../../../content/textos'

const t = textos.social.porque

/** Why sport and giving go together, for who does not know the LEU: what the championships ask of each atlética. */
export default function PorQue() {
    return (
        <section className="py-12 leu-md:py-(--section-y)" aria-labelledby="porque-titulo">
            <div className="container-site grid gap-x-16 gap-y-5 leu-md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <h2 id="porque-titulo" className="text-balance">{t.titulo}</h2>
                <div className="grid gap-4 text-[17px] leading-[1.6] sm:text-lg leu-lg:text-[22px]">
                    {t.paragrafos.map((p) => <TextoLongo key={p} className="max-w-[60ch]">{p}</TextoLongo>)}
                </div>
            </div>
        </section>
    )
}
