import { IconX } from '@tabler/icons-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { entreAspas, formatarCurso } from '../../../lib/formato'
import { temDado } from '../../../lib/temDado'
import type { Time } from '../../../types/site'
import IconeDoEsporte from './IconeDoEsporte'
import { rotuloNaipe } from './naipes'

const t = textos.times.painel
const FOCAVEIS = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

interface Props {
    time: Time
    onFechar: () => void
}

/** Team profile in an accessible modal window: focus kept inside, Esc / click outside / "Fechar" close it. */
export default function PerfilTime({ time, onFechar }: Props) {
    const janela = useRef<HTMLDivElement>(null)
    const botaoFechar = useRef<HTMLButtonElement>(null)
    const [fotoFalhou, setFotoFalhou] = useState(false)
    const tituloId = `perfil-${time.id}`
    const fechar = useRef(onFechar)
    useEffect(() => { fechar.current = onFechar })

    const d = time.diretorModalidade
    const diretor = d && temDado(d.apelido) ? [entreAspas(d.apelido), temDado(d.curso) ? formatarCurso(d.curso) : ''].filter(Boolean).join(', ') : ''
    const tecnico = temDado(time.tecnico) ? time.tecnico : ''
    const treinos = time.treinos.filter(temDado)
    const competicoes = time.competicoes.filter(temDado)
    const instagram = temDado(time.instagram) ? time.instagram : undefined
    const linkTreinar = temDado(time.linkTreinar) ? time.linkTreinar : undefined
    const temFoto = temDado(time.foto?.url) && !fotoFalhou

    useEffect(() => {
        const anterior = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        botaoFechar.current?.focus()
        function aoTeclar(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                e.preventDefault()
                fechar.current()
                return
            }
            if (e.key !== 'Tab' || !janela.current) return
            const itens = [...janela.current.querySelectorAll<HTMLElement>(FOCAVEIS)]
            if (itens.length === 0) return
            const primeiro = itens[0]
            const ultimo = itens[itens.length - 1]
            if (e.shiftKey && document.activeElement === primeiro) {
                e.preventDefault()
                ultimo.focus()
            } else if (!e.shiftKey && document.activeElement === ultimo) {
                e.preventDefault()
                primeiro.focus()
            } else if (!janela.current.contains(document.activeElement)) {
                e.preventDefault()
                primeiro.focus()
            }
        }
        document.addEventListener('keydown', aoTeclar)
        return () => {
            document.body.style.overflow = anterior
            document.removeEventListener('keydown', aoTeclar)
        }
    }, [])

    const rotulo = 'm-0 mb-1 num text-label font-semibold text-leu-red'

    return (
        <div className="perfil-fade fixed inset-0 z-100 flex items-end justify-center bg-leu-black/60 leu-md:items-center leu-md:p-6" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
            <div ref={janela} role="dialog" aria-modal="true" aria-labelledby={tituloId} className="perfil-sobe flex h-dvh w-full flex-col overflow-y-auto bg-leu-paper text-leu-black leu-md:h-auto leu-md:max-h-[calc(100dvh-48px)] leu-md:max-w-[560px] leu-md:rounded-[4px]">
                <div className="sticky top-0 z-1 flex justify-end bg-leu-paper px-3 pt-3">
                    <button ref={botaoFechar} type="button" className="inline-flex min-h-(--tap-min) cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent px-4 text-base font-semibold text-leu-black hover:bg-leu-gray-100" onClick={onFechar}>
                        <IconX size={20} stroke={1.5} aria-hidden="true" />
                        {t.fechar}
                    </button>
                </div>

                <div className="flex flex-col gap-6 px-6 pt-2 pb-8 sm:px-8">
                    <div className="flex items-center gap-4">
                        {temFoto ? (
                            <img src={time.foto!.url} alt="" width={96} height={96} className="size-24 shrink-0 rounded-full object-cover" onError={() => setFotoFalhou(true)} />
                        ) : (
                            <span className="flex size-24 shrink-0 items-center justify-center rounded-full bg-[#8A0000] p-5 text-leu-paper" aria-hidden="true"><IconeDoEsporte modalidade={time.modalidade} size="100%" /></span>
                        )}
                        <div className="min-w-0">
                            <h2 id={tituloId} className="m-0 text-(length:--text-h2)">{time.modalidade}</h2>
                            <p className="m-0 mt-1 text-sm font-semibold text-leu-gray-700">{rotuloNaipe[time.naipe]}</p>
                        </div>
                    </div>

                    {treinos.length > 0 && (
                        <div>
                            <h3 className={rotulo}>{t.treinos}</h3>
                            <ul className="m-0 grid list-none gap-1 p-0">
                                {treinos.map((tr, i) => <li key={i}>{[tr.dias, tr.horario, tr.local].filter(temDado).join(', ')}</li>)}
                            </ul>
                        </div>
                    )}
                    {diretor && (
                        <div>
                            <h3 className={rotulo}>{t.diretor}</h3>
                            <p className="m-0">{diretor}</p>
                        </div>
                    )}
                    {tecnico && (
                        <div>
                            <h3 className={rotulo}>{t.tecnico}</h3>
                            <p className="m-0">{tecnico}</p>
                        </div>
                    )}
                    {competicoes.length > 0 && (
                        <div>
                            <h3 className={rotulo}>{t.competicoes}</h3>
                            <ul className="m-0 grid list-none gap-1 p-0">
                                {competicoes.map((c, i) => (
                                    <li key={i}><strong>{c.competicao}</strong>{[c.resultado, c.ano].filter(temDado).length > 0 && `: ${[c.resultado, c.ano].filter(temDado).join(', ')}`}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {(instagram || linkTreinar) && (
                        <div className="flex flex-wrap gap-3">
                            {instagram && (
                                <Button href={`https://www.instagram.com/${instagram}/`} target="_blank" rel="noopener noreferrer" variante="contorno">
                                    Instagram do time<span className="sr-only"> (abre em nova aba)</span>
                                </Button>
                            )}
                            {linkTreinar && <Button href={linkTreinar}>{t.treinar}</Button>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
