import { IconCheck, IconX } from '@tabler/icons-react'
import { useEffect, useId, useLayoutEffect, useRef, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { CampoEscolha, CampoMensagem } from '../../../components/contato/Campos'
import { Button, IconeInstagram } from '../../../components/ui'
import { motivoDe, motivos, textosMensagem as t } from '../../../content/mensagemParaTime'
import { useAreaVisivel } from '../../../hooks/useAreaVisivel'
import { urlDmInstagram, urlInstagram } from '../../../lib/formato'
import type { MensagemDoTime } from './useMensagemParaTime'

const opcoesDosMotivos = motivos.map((m) => ({ valor: m.id, rotulo: m.rotulo }))
const link = 'toque font-semibold text-leu-paper underline underline-offset-4 hover:no-underline'

interface Props {
    time: { id: string; nome: string }
    instagram: string
    mensagem: MensagemDoTime
    /** The contact form, with the team and the reason picked. */
    paraContato: string
    onFechar: () => void
}

/**
 * Window with a ready message to a team: what it is about, in two lists, and the text, which can be changed. Instagram has no
 * way to open a conversation with the text in it, so the button copies the text and opens the conversation. Mounted only while
 * open. Native modal <dialog>, as in EscolhaNaipe: the browser handles Esc, the focus trap and giving the focus back.
 *
 * The <dialog> is the free part of the screen, see-through (useAreaVisivel), and the window is the panel in it: with the
 * keyboard of the phone open the panel gets shorter and rolls inside, with the button always at its foot.
 */
export default function MensagemParaTime({ time, instagram, mensagem: m, paraContato, onFechar }: Props) {
    const dialogo = useRef<HTMLDialogElement>(null)
    const id = useId()
    const motivo = motivoDe(m.escolha.motivo)
    useAreaVisivel(dialogo)

    // Layout effect: on unmount it closes the dialog while still in the page, which gives the focus back.
    useLayoutEffect(() => {
        const d = dialogo.current
        d?.showModal()
        document.getElementById(`${id}-motivo`)?.focus()
        return () => d?.close()
    }, [id])

    // To copy by hand, or to write what is missing.
    useEffect(() => {
        if (m.copia !== 'falhou' && m.copia !== 'vazia') return
        const campo = document.getElementById(`${id}-mensagem`) as HTMLTextAreaElement | null
        campo?.focus()
        campo?.select()
    }, [m.copia, id])

    function copiarEAbrir(e: MouseEvent) {
        if (!m.copiar()) e.preventDefault()
    }

    return (
        <dialog
            ref={dialogo}
            aria-modal="true"
            aria-labelledby={`${id}-titulo`}
            onCancel={(e) => { e.preventDefault(); onFechar() }}
            // The panel does not fill the dialog: a click on the dialog itself is a click outside.
            onClick={(e) => { if (e.target === e.currentTarget) onFechar() }}
            className="fixed inset-x-0 top-(--topo,0px) m-0 flex h-(--altura,100dvh) max-h-none w-full max-w-none items-start justify-center overflow-hidden border-0 bg-transparent p-4 backdrop:bg-black/60 sm:pt-[min(10svh,96px)] [@media(max-height:720px)]:py-3"
        >
            <div className="on-dark scheme-dark flex max-h-full w-full max-w-[560px] animate-abrir flex-col overflow-hidden rounded-xl bg-leu-black text-leu-paper">
                <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-6 sm:pt-6 [@media(max-height:560px)]:pt-3 [@media(max-height:560px)]:pb-2">
                    <h2 id={`${id}-titulo`} className="text-[length:var(--text-h3)]!">{t.titulo(time)}</h2>
                    <button type="button" aria-label="Fechar" onClick={onFechar} className="-mt-2 -mr-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-leu-paper hover:bg-leu-graphite">
                        <IconX size={22} stroke={1.5} aria-hidden="true" />
                    </button>
                </div>

                <div className="min-h-0 scroll-pb-28 overflow-y-auto overscroll-contain px-5 [--recuo:10px] sm:px-6 [@media(max-height:560px)]:[--recuo:6px]">
                    <div className="grid gap-3">
                        <CampoEscolha id={`${id}-motivo`} rotulo={t.motivo} obrigatorio opcoes={opcoesDosMotivos} vazio={t.vazio} value={m.escolha.motivo} onChange={(e) => m.escolherMotivo(e.target.value)} />
                        {motivo && motivo.opcoes.length > 1 && (
                            <CampoEscolha id={`${id}-opcao`} rotulo={t.opcao} obrigatorio opcoes={motivo.opcoes.map((o) => ({ valor: o.id, rotulo: o.rotulo }))} vazio={t.vazio} value={m.escolha.opcao} onChange={(e) => m.escolherOpcao(e.target.value)} />
                        )}
                        {m.perguntar && (
                            <div role="alert" className="rounded-campo border border-leu-gray-400 p-4">
                                <p className="m-0 max-w-none text-base">{t.trocar.pergunta}</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    <Button variante="contornoClaro" tamanho="sm" onClick={m.manter}>{t.trocar.nao}</Button>
                                    <Button variante="contornoClaro" tamanho="sm" onClick={m.trocar}>{t.trocar.sim}</Button>
                                </div>
                            </div>
                        )}
                        {m.temMensagem && <CampoMensagem id={`${id}-mensagem`} rotulo={t.mensagem} obrigatorio erro={m.copia === 'vazia' ? t.vazia : undefined} value={m.texto} onChange={(e) => m.escrever(e.target.value)} />}
                    </div>

                    {m.temMensagem && (
                        <div className="sticky bottom-0 bg-leu-black pt-4 pb-3 [@media(max-height:560px)]:pt-2 [@media(max-height:560px)]:pb-2">
                            <Button href={urlDmInstagram(instagram)} target="_blank" rel="noopener noreferrer" larguraTotal className="min-h-14 text-lg max-[360px]:px-3 max-[360px]:text-base [@media(max-height:560px)]:min-h-11 [@media(max-height:560px)]:py-2" onClick={copiarEAbrir}>
                                <IconeInstagram tamanho={22} /> {t.copiarEAbrir}
                                <span className="sr-only"> (abre em nova aba)</span>
                            </Button>
                            <p className="m-0 mt-2 max-w-none text-center text-sm text-leu-gray-400 [@media(max-height:560px)]:mt-1">{t.depois}</p>
                        </div>
                    )}
                    {/* Always in the window: a screen reader only announces what changes inside a region that was already there. */}
                    <div role="status">
                        {m.copia === 'copiada' && (
                            <p className="m-0 flex max-w-none items-center justify-center gap-2 font-semibold"><IconCheck size={20} stroke={2} aria-hidden="true" /> {t.copiada}</p>
                        )}
                        {m.copia === 'falhou' && <p className="m-0 max-w-none text-center font-semibold text-leu-red-on-dark">{t.falhou}</p>}
                    </div>
                    {m.temMensagem && (
                        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-base">
                            {m.copia && m.copia !== 'vazia' && <button type="button" onClick={() => m.copiar()} className={`${link} cursor-pointer border-0 bg-transparent p-0 font-body`}>{t.copiarDeNovo}</button>}
                            <a href={urlInstagram(instagram)} target="_blank" rel="noopener noreferrer" className={link}>{t.perfil(instagram)}<span className="sr-only"> (abre em nova aba)</span></a>
                        </div>
                    )}
                    <p className="m-0 mt-4 max-w-none pb-5 text-center text-base text-leu-gray-400 sm:pb-6">{t.semInstagram} <Link to={paraContato} className={link}>{t.peloSite}</Link>.</p>
                </div>
            </div>
        </dialog>
    )
}
