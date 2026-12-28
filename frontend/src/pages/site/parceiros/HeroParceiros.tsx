import Hero from '../../../components/site/Hero'
import type { PataNaFoto } from '../../../components/site/patada/SimboloNoUniforme'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { cx } from '../../../lib/cx'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { rolarAte } from '../../../lib/rolar'
import { celularEmPe, emPe } from '../../../lib/telas'
import type { Imagem } from '../../../types/site'
import type { EstadoParceiros } from './tipos'

const t = textos.parceiros.hero
const foto: Imagem = {
    url: '/fotos/parcerias.webp',
    alt: 'Atleta segura o escudo da LEU no peito, com a marca de um patrocinador na camisa do time',
}
const fotoCelular: Imagem = { url: '/fotos/parcerias-celular.webp', alt: foto.alt }
/** The LEU shield the athlete holds, in each file: the phone one is a cut of the other. */
const pata: PataNaFoto = { foto: [1638, 1365], centro: [1210.6, 759.6], largura: 49.3, giro: 2.4, inclina: 2.3, estica: 0.945, tecido: ['#ff1735', '#8c0b1c'] }
const pataCelular: PataNaFoto = { ...pata, foto: [727, 1365], centro: [544.6, 759.6] }

/** Cover: a sponsor where it really shows, on the shirt of a team. The text goes over the dark gym beside the athlete, above the banner; on phones, over the shirt, below the shield of the LEU; on upright tablets, the title beside the athlete and the rest at the bottom. */
export default function HeroParceiros({ parceiros }: { parceiros: EstadoParceiros }) {
    const celular = useMediaQuery(celularEmPe)
    const vertical = useMediaQuery(emPe)
    // While the list is on its way the button is already there, so that it does not blink nor push the other one.
    const temPatrocinio = parceiros.status === 'carregando' || (parceiros.dados ?? []).some((p) => p.tipo === 'patrocinador')
    return (
        <Hero
            tom="preto"
            idTitulo="hero-parceiros"
            altura={celular ? 'aspect-[727/1365] max-h-svh' : 'aspect-[1638/1365] max-h-svh'}
            classeFoto={celular ? 'object-top' : 'object-[center_8%]'}
            classeTexto={celular ? 'justify-end [--sombra:0.92]' : vertical ? '[--sombra-antes:4rem] [--sombra:0.9]' : 'md:[&_p]:max-w-[38ch] leu-md:pt-[calc(var(--header-h)+max(24px,5svh))]'}
            titulo={<span className="md:block md:max-w-[5.4em]">{t.titulo}</span>}
            texto={t.texto}
            separado={vertical && !celular}
            sombreado={vertical}
            foto={celular ? fotoCelular : foto}
            pata={celular ? pataCelular : pata}
            acoes={
                <>
                    <Button to="/contato?assunto=patrocinio" className="max-sm:grow max-sm:px-2.5 max-[379px]:text-[15px]">{t.botaoSejaParceiro}</Button>
                    {temPatrocinio && <Button href="#patrocinadores" onClick={rolarAte} variante="contornoClaro" className={cx('max-sm:grow max-sm:px-2.5 max-[379px]:text-[15px]', celular && 'bg-leu-black/45')}>{t.botaoVer}</Button>}
                </>
            }
        />
    )
}
