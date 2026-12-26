import Hero from '../../../components/site/Hero'
import { Button, Esqueleto } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { cx } from '../../../lib/cx'
import { temDado } from '../../../lib/temDado'
import LogoParceiro from './LogoParceiro'
import type { EstadoParceiros } from './tipos'

const t = textos.parceiros.hero
const ORDEM = { patrocinador: 0, beneficio: 1, outro: 2 } as const

/** Black hero with a wall of 6 logos (sponsors first). Below 960px it would repeat the list right under it, so it is hidden. */
export default function HeroParceiros({ parceiros }: { parceiros: EstadoParceiros }) {
    const mural = [...(parceiros.dados ?? [])]
        .filter((p) => temDado(p.logo?.url))
        .sort((a, b) => ORDEM[a.tipo] - ORDEM[b.tipo] || (a.tipo === 'patrocinador' && b.tipo === 'patrocinador' ? (a.cota === 'master' ? -1 : 1) : 0))
        .slice(0, 6)
    const temPatrocinio = (parceiros.dados ?? []).some((p) => p.tipo === 'patrocinador')

    const lateral = parceiros.status !== 'carregando' && mural.length === 0 ? undefined : (
        <ul className={cx('m-0 hidden list-none gap-3 p-0 leu-md:grid', mural.length === 4 ? 'grid-cols-2' : 'grid-cols-3')} aria-label="Alguns parceiros">
            {parceiros.status === 'carregando'
                ? Array.from({ length: 6 }, (_, i) => <li key={i} aria-hidden="true"><Esqueleto proporcao={3 / 2} sobreEscuro /></li>)
                : (
                    <>
                        {mural.map((p) => (
                            <li key={p.id}>
                                <LogoParceiro logo={p.logo} nome={p.nome} fundo={p.tipo === 'patrocinador' ? p.fundo : undefined} className="border-transparent" />
                                <span className="sr-only">{p.nome}</span>
                            </li>
                        ))}
                    </>
                )}
        </ul>
    )

    return (
        <Hero
            tom="preto"
            idTitulo="hero-parceiros"
            titulo={t.titulo}
            texto={t.texto}
            lateral={lateral}
            acoes={
                <>
                    <Button to="/contato?assunto=patrocinio">{t.botaoSejaParceiro}</Button>
                    {temPatrocinio && <Button href="#patrocinadores" variante="contornoClaro">{t.botaoVer}</Button>}
                </>
            }
        />
    )
}
