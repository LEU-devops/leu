import Janela from '../../../components/site/Janela'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import BalancoSocial from './BalancoSocial'
import HeroSocial from './HeroSocial'
import Participar from './Participar'

export default function SocialPage() {
    usePageMeta(textos.paginas.social.titulo, textos.paginas.social.descricao)
    return (
        <>
            <HeroSocial />
            <Janela>
                <BalancoSocial />
                <Participar />
            </Janela>
        </>
    )
}
