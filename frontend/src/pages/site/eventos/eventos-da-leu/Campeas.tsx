import { useState, type ReactNode } from 'react'
import { cx } from '../../../../lib/cx'
import Secao from './Secao'

const modos = [['atletica', 'Por atlética'], ['ano', 'Por ano']] as const

/** Champions of a Copa in one place, seen by number of titles of each atlética or year by year. */
export default function Campeas({ porAtletica, porAno }: { porAtletica: ReactNode; porAno: ReactNode }) {
    const [modo, setModo] = useState<'atletica' | 'ano'>('atletica')
    return (
        <Secao id="campeas" titulo="Campeãs" principal>
            <div role="group" aria-label="Como ver as campeãs" className="mb-8 inline-flex rounded-full bg-leu-gray-100 p-1">
                {modos.map(([chave, rotulo]) => (
                    <button
                        key={chave}
                        type="button"
                        aria-pressed={modo === chave}
                        onClick={() => setModo(chave)}
                        className={cx('min-h-11 cursor-pointer rounded-full border-0 px-5 text-base font-semibold transition-colors duration-150', modo === chave ? 'bg-leu-black text-leu-paper' : 'bg-transparent text-leu-black hover:text-leu-red')}
                    >
                        {rotulo}
                    </button>
                ))}
            </div>
            {modo === 'atletica' ? porAtletica : porAno}
        </Secao>
    )
}
