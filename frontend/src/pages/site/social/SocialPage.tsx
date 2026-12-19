import Janela from '../../../components/site/Janela'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import AcoesAno from './AcoesAno'
import Comissao from './Comissao'
import Contribui from './Contribui'
import CtaTorcida from './CtaTorcida'
import Galeria from './Galeria'
import HeroSocial from './HeroSocial'
import Torcida from './Torcida'

export default function SocialPage() {
    usePageMeta(textos.paginas.social.titulo, textos.paginas.social.descricao)
    return (
        <>
            <HeroSocial />
            <Janela>
                <Torcida />
                <Contribui />
                <AcoesAno />
                <Comissao />
                <Galeria />
                <CtaTorcida />
            </Janela>
        </>
    )
}
