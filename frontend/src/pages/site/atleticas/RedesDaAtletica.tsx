import { IconeCheers, IconeInstagram, IconeLinkedin, LinkRede } from '../../../components/ui'
import { urlInstagram } from '../../../lib/formato'

interface Props {
    /** Full name of the atlética. */
    nome: string
    /** Handle, without the @. */
    instagram?: string
    linkedin?: string
    cheers?: string
    posicao: 'acima' | 'abaixo'
    classeEtiqueta?: string
}

/** Networks of an atlética, by their symbols: only the ones it has. */
export default function RedesDaAtletica({ nome, instagram, linkedin, cheers, ...rede }: Props) {
    return (
        <>
            {instagram && <LinkRede href={urlInstagram(instagram)} nome="Instagram" descricao={`Instagram @${instagram}`} icone={<IconeInstagram tamanho={34} />} {...rede} />}
            {linkedin && <LinkRede href={linkedin} nome="LinkedIn" descricao={`LinkedIn da ${nome}`} icone={<IconeLinkedin tamanho={34} />} {...rede} />}
            {cheers && <LinkRede href={cheers} nome="Cheers" descricao={`Loja e eventos da ${nome} na Cheers`} icone={<IconeCheers tamanho={34} />} {...rede} />}
        </>
    )
}
