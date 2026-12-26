import Hero from '../../../components/site/Hero'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import type { Imagem } from '../../../types/site'
import type { EstadoParceiros } from './tipos'

const t = textos.parceiros.hero
const foto: Imagem = {
    url: '/fotos/parcerias.webp',
    alt: 'Atleta segura o escudo da LEU no peito, com a marca de um patrocinador na camisa do time',
    proporcao: 1638 / 1365,
    variantes: [{ larguraMax: 767, url: '/fotos/parcerias-celular.webp', proporcao: 1 }],
}

/** Cover: a sponsor where it really shows, on the shirt of a team. On phones the photo comes first and the text goes over its base. */
export default function HeroParceiros({ parceiros }: { parceiros: EstadoParceiros }) {
    const temPatrocinio = (parceiros.dados ?? []).some((p) => p.tipo === 'patrocinador')
    return (
        <Hero
            tom="preto"
            idTitulo="hero-parceiros"
            tituloAbaixo
            sobreposicao="max-md:-mt-[22%]"
            sobreFotoLarga
            classeFoto="md:max-h-svh md:object-[center_22%]"
            titulo={<span className="md:block md:max-w-[5.4em]">{t.titulo}</span>}
            texto={<span className="md:block md:max-w-[38ch]">{t.texto}</span>}
            foto={foto}
            acoes={
                <>
                    <Button to="/contato?assunto=patrocinio">{t.botaoSejaParceiro}</Button>
                    {temPatrocinio && <Button href="#patrocinadores" variante="contornoClaro">{t.botaoVer}</Button>}
                </>
            }
        />
    )
}
