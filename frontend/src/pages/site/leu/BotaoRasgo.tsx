import { BotaoSimbolo } from '../../../components/site/patada/SimboloLeu'
import { cx } from '../../../lib/cx'

/** The LEU, alone in the centre of the court. `aoVoltar`: on phones, with the court of a sport open, clicking it also goes back to the multi-sport floor. */
export default function BotaoRasgo({ className, aoVoltar }: { className?: string; aoVoltar?: () => void }) {
    return <BotaoSimbolo cor="branco" rotulo={aoVoltar && 'LEU: voltar à quadra poliesportiva'} onClick={aoVoltar} className={cx('absolute top-1/2 left-1/2 -translate-1/2 transition-transform duration-300 ease-elastico hover:scale-105 active:scale-95', className)} />
}
