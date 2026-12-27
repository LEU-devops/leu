import { chaveEsporte, esportes } from '../../../data/iconesEsportes'
import { IconBallBasketball } from '@tabler/icons-react'

interface Props {
    modalidade: string
    size?: number | string
    stroke?: number
}

/** Icon of a sport, looked up in data/iconesEsportes.ts. */
export default function IconeDoEsporte({ modalidade, size = 24, stroke = 1.5 }: Props) {
    const Icone = esportes[chaveEsporte(modalidade)]?.icone ?? IconBallBasketball
    return <Icone size={size} stroke={stroke} aria-hidden="true" />
}
