import { useState, type InputHTMLAttributes } from 'react'
import { IconEye, IconEyeOff } from '@tabler/icons-react'
import { CampoTexto } from '../../../components/contato/Campos'
import { textos } from '../../../content/textos'
import { regrasDaSenha } from './validacao'

const t = textos.conta

/**
 * The rules, always on screen. From the first letter on, or after an attempt to send, the ones that what was typed does not follow
 * are in red, with an asterisk, and the others are ticked.
 */
function RegrasDaSenha({ senha, cobrar }: { senha: string; cobrar: boolean }) {
    return (
        <ul className="m-0 grid list-none gap-1 p-0">
            {regrasDaSenha.map(({ rotulo, vale }) => {
                const feita = vale(senha)
                const falta = !feita && (cobrar || senha !== '')
                return (
                    <li key={rotulo} className={falta ? 'font-semibold text-leu-red-on-dark' : feita ? 'text-leu-paper' : undefined}>
                        <span aria-hidden="true" className="inline-block w-4">{feita ? '✓' : '*'}</span>
                        {rotulo}
                        <span className="sr-only">: {feita ? t.regras.feita : t.regras.falta}</span>
                    </li>
                )
            })}
        </ul>
    )
}

type Props = { id: string; rotulo: string; erro?: string | true; value: string; /** A new password shows its rules. */ nova?: boolean } & InputHTMLAttributes<HTMLInputElement>

/** Password, with the eye that shows it. */
export default function CampoSenha({ nova, value, ...resto }: Props) {
    const [visivel, setVisivel] = useState(false)
    const Olho = visivel ? IconEyeOff : IconEye
    return (
        <CampoTexto
            autoComplete={nova ? 'new-password' : 'current-password'}
            {...resto}
            value={value}
            obrigatorio
            type={visivel ? 'text' : 'password'}
            autoCapitalize="none"
            spellCheck={false}
            dica={nova && <RegrasDaSenha senha={value} cobrar={!!resto.erro} />}
            acao={(
                <button
                    type="button"
                    className="absolute inset-y-0 right-0 grid w-14 cursor-pointer place-items-center rounded-campo border-0 bg-transparent p-0 text-leu-gray-400 hover:text-leu-paper"
                    aria-label={`${visivel ? t.campos.ocultar : t.campos.mostrar}: ${resto.rotulo}`}
                    onClick={() => setVisivel((v) => !v)}
                >
                    <Olho aria-hidden="true" size={24} stroke={1.75} />
                </button>
            )}
        />
    )
}
