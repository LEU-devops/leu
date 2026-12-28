import { useEffect, type CSSProperties, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { iniciais } from '../../auth/permissoes'
import { rotasConta } from '../../config/navegacao'
import { cx } from '../../lib/cx'
import type { Usuario } from '../../types/site'
import { Button, IconeSeta, IconeUsuario } from '../ui'
import { avatar as classeAvatar, avatarCompacto, iconeBotao } from './estilosHeader'
import { usePopover } from './usePopover'

/**
 * Right side of the header.
 * Visitor: "Entrar" button opening the "Acesse sua conta" panel. It is the only button of the header, in the `cores` that stand out there.
 * Logged in: pill with avatar + nickname opening the user menu.
 * `compacto` (mobile): icon-only trigger.
 */
/** Floating panel under the account button. */
const painel = 'absolute top-[calc(100%+12px)] right-0 z-60 m-0 box-border flex w-[260px] list-none flex-col gap-2.5 rounded-card border border-leu-gray-200 bg-leu-paper p-5 text-leu-black shadow-[0_12px_32px_rgb(0_0_0/0.18)] [text-shadow:none]'
const menuItem = 'box-border flex min-h-(--tap-min) w-full cursor-pointer items-center rounded-[10px] border-0 bg-transparent px-3 text-left text-base font-medium text-leu-black hover:bg-leu-gray-100 focus-visible:bg-leu-gray-100'

export default function MenuConta({ compacto = false, cores }: { compacto?: boolean; cores?: CSSProperties }) {
    const { usuario, carregando } = useAuth()
    if (carregando) return <span className={cx('inline-block h-(--tap-min) w-[81px]', compacto && 'w-(--tap-min)')} aria-hidden="true" />
    return usuario ? <MenuUsuario compacto={compacto} usuario={usuario} /> : <PainelVisitante compacto={compacto} cores={cores} />
}

function PainelVisitante({ compacto, cores }: { compacto: boolean; cores?: CSSProperties }) {
    const { aberto, alternar, gatilhoRef, painelRef, painelId } = usePopover()
    const gatilho = { ref: gatilhoRef, type: 'button' as const, onClick: alternar, 'aria-expanded': aberto, 'aria-controls': painelId }

    return (
        <div className="relative">
            {compacto ? (
                <button {...gatilho} className={iconeBotao} aria-label="Acessar sua conta">
                    <IconeUsuario />
                </button>
            ) : (
                <button {...gatilho} style={cores} className="inline-flex min-h-(--tap-min) cursor-pointer items-center rounded-full border-0 px-6 text-base font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-300 ease-elastico [text-shadow:none] hover:scale-[1.05] active:scale-95">
                    Entrar
                </button>
            )}
            {aberto && (
                <div ref={painelRef} id={painelId} className={painel} role="dialog" aria-labelledby={`${painelId}-titulo`}>
                    <p id={`${painelId}-titulo`} className="m-0 mb-1.5 text-base font-bold">Acesse sua conta</p>
                    <Button to={rotasConta.entrar} larguraTotal>Entrar</Button>
                    <Button to={rotasConta.criarConta} variante="contorno" larguraTotal>Criar conta</Button>
                </div>
            )}
        </div>
    )
}

function MenuUsuario({ compacto, usuario: { apelido, gerenciaGestao, gerenciaEntidade, perfis } }: { compacto: boolean; usuario: Usuario }) {
    const { aberto, abrir, alternar, fechar, gatilhoRef, painelRef, painelId } = usePopover<HTMLUListElement>()
    const { sair } = useAuth()

    // Move focus into the menu when it opens.
    useEffect(() => {
        if (aberto) painelRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    }, [aberto, painelRef])

    function itens() {
        return Array.from(painelRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
    }

    function aoTeclarMenu(e: KeyboardEvent<HTMLUListElement>) {
        const lista = itens()
        const atual = lista.indexOf(document.activeElement as HTMLElement)
        const ir = (i: number) => lista[(i + lista.length) % lista.length]?.focus()
        if (e.key === 'ArrowDown') { e.preventDefault(); ir(atual + 1) }
        else if (e.key === 'ArrowUp') { e.preventDefault(); ir(atual - 1) }
        else if (e.key === 'Home') { e.preventDefault(); ir(0) }
        else if (e.key === 'End') { e.preventDefault(); ir(lista.length - 1) }
        else if (e.key === 'Tab') fechar()
    }

    function aoTeclarGatilho(e: KeyboardEvent<HTMLButtonElement>) {
        if (e.key === 'ArrowDown' && !aberto) { e.preventDefault(); abrir() }
    }

    const avatar = <span className={cx(classeAvatar, compacto && avatarCompacto)} aria-hidden="true">{iniciais(apelido)}</span>

    return (
        <div className="relative">
            <button
                ref={gatilhoRef}
                type="button"
                className={compacto ? iconeBotao : 'inline-flex min-h-(--tap-min) cursor-pointer items-center gap-2.5 rounded-full border border-leu-gray-200 bg-leu-paper py-1 pr-3.5 pl-1 text-sm font-semibold text-leu-black hover:border-leu-black aria-expanded:border-leu-black'}
                aria-haspopup="menu"
                aria-expanded={aberto}
                aria-controls={painelId}
                aria-label={compacto ? `Menu da conta de ${apelido}` : undefined}
                onClick={alternar}
                onKeyDown={aoTeclarGatilho}
            >
                {avatar}
                {!compacto && (
                    <>
                        <span className="max-w-40 truncate">{apelido}</span>
                        <IconeSeta />
                    </>
                )}
            </button>
            {aberto && (
                <ul ref={painelRef} id={painelId} role="menu" aria-label="Sua conta" className={cx(painel, 'gap-0 p-2')} onKeyDown={aoTeclarMenu}>
                    <li role="none"><Link role="menuitem" to={rotasConta.minhaArea} className={menuItem}>Minha área</Link></li>
                    {gerenciaGestao && <li role="none"><Link role="menuitem" to={rotasConta.gestao} className={menuItem}>Gerenciar gestão</Link></li>}
                    {gerenciaEntidade && <li role="none"><Link role="menuitem" to={rotasConta.entidade} className={menuItem}>Gerenciar entidade</Link></li>}
                    {perfis.includes('diretoria_leu') && <li role="none"><Link role="menuitem" to={rotasConta.contatos} className={menuItem}>Contatos</Link></li>}
                    <li role="none" className="mt-1.5 border-t border-leu-gray-200 pt-1.5">
                        <button role="menuitem" type="button" className={menuItem} onClick={() => { sair(); fechar(true) }}>Sair</button>
                    </li>
                </ul>
            )}
        </div>
    )
}
