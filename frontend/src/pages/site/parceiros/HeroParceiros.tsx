import Hero from '../../../components/site/Hero'
import { Button, Esqueleto } from '../../../components/ui'
import { textos } from '../../../content/textos'
import LogoParceiro from './LogoParceiro'
import type { EstadoParceiros } from './tipos'

const t = textos.parceiros.hero
const ORDEM = { patrocinador: 0, beneficio: 1, outro: 2 } as const

/** Black hero with a wall of 6 logos (sponsors first). */
export default function HeroParceiros({ parceiros }: { parceiros: EstadoParceiros }) {
    const mural = [...(parceiros.dados ?? [])]
        .sort((a, b) => ORDEM[a.tipo] - ORDEM[b.tipo] || (a.tipo === 'patrocinador' && b.tipo === 'patrocinador' ? (a.cota === 'master' ? -1 : 1) : 0))
        .slice(0, 6)
    const vagas = Math.max(0, 6 - mural.length)

    const lateral = (
        <ul className="m-0 grid list-none grid-cols-3 gap-3 p-0" aria-label="Alguns parceiros">
            {parceiros.status === 'carregando'
                ? Array.from({ length: 6 }, (_, i) => <li key={i} aria-hidden="true"><Esqueleto proporcao={3 / 2} sobreEscuro /></li>)
                : (
                    <>
                        {mural.map((p) => (
                            <li key={p.id}>
                                <LogoParceiro logo={p.logo} nome={p.nome} className="border-transparent" />
                                <span className="sr-only">{p.nome}</span>
                            </li>
                        ))}
                        {Array.from({ length: vagas }, (_, i) => (
                            <li key={`vaga-${i}`} aria-hidden="true"><LogoParceiro logo={null} nome="" className="border-transparent" /></li>
                        ))}
                    </>
                )}
        </ul>
    )

    return (
        <Hero
            tom="preto"
            idTitulo="hero-parceiros"
            rotulo={t.rotulo}
            titulo={t.titulo}
            texto={t.texto}
            lateral={lateral}
            acoes={
                <>
                    <Button href="#seja-parceiro">{t.botaoSejaParceiro}</Button>
                    <Button href="#patrocinadores" variante="contornoClaro">{t.botaoVer}</Button>
                </>
            }
        />
    )
}
