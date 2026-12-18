import { useEffect, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { iniciais } from '../../auth/permissoes'
import { rotasConta } from '../../config/navegacao'
import { cx } from '../../lib/cx'
import { Button, IconeSeta, IconeUsuario } from '../ui'
import styles from './Header.module.css'
import { usePopover } from './usePopover'

/**
 * Right side of the header.
 * Visitor: red "Entrar" button opening the "Acesse sua conta" panel.
 * Logged in: pill with avatar + nickname opening the user menu.
 * `compacto` (mobile): icon-only trigger.
 */
export default function MenuConta({ compacto = false }: { compacto?: boolean }) {
    const { usuario, estado, carregando } = useAuth()
    if (carregando) return <span className={cx(styles.contaEsqueleto, compacto && styles.contaEsqueletoCompacto)} aria-hidden="true" />
    return usuario ? <MenuUsuario compacto={compacto} apelido={usuario.apelido} gestor={estado === 'gestor'} /> : <PainelVisitante compacto={compacto} />
}

function PainelVisitante({ compacto }: { compacto: boolean }) {
    const { aberto, alternar, gatilhoRef, painelRef, painelId } = usePopover()
    const gatilho = { ref: gatilhoRef, type: 'button' as const, onClick: alternar, 'aria-expanded': aberto, 'aria-controls': painelId }

    return (
        <div className={styles.contaWrap}>
            {compacto ? (
                <button {...gatilho} className={styles.iconeBotao} aria-label="Acessar sua conta">
                    <IconeUsuario />
                </button>
            ) : (
                <button {...gatilho} className={styles.botaoEntrar}>
                    <IconeUsuario />
                    Entrar
                </button>
            )}
            {aberto && (
                <div ref={painelRef} id={painelId} className={styles.painel} role="dialog" aria-labelledby={`${painelId}-titulo`}>
                    <p id={`${painelId}-titulo`} className={styles.painelTitulo}>Acesse sua conta</p>
                    <Button to={rotasConta.entrar} larguraTotal>Entrar</Button>
                    <Button to={rotasConta.criarConta} variante="contorno" larguraTotal>Criar conta</Button>
                </div>
            )}
        </div>
    )
}

function MenuUsuario({ compacto, apelido, gestor }: { compacto: boolean; apelido: string; gestor: boolean }) {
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

    const avatar = <span className={styles.avatar} aria-hidden="true">{iniciais(apelido)}</span>

    return (
        <div className={styles.contaWrap}>
            <button
                ref={gatilhoRef}
                type="button"
                className={compacto ? styles.iconeBotao : styles.pilulaUsuario}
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
                        <span className={styles.apelido}>{apelido}</span>
                        <IconeSeta />
                    </>
                )}
            </button>
            {aberto && (
                <ul ref={painelRef} id={painelId} role="menu" aria-label="Sua conta" className={cx(styles.painel, styles.menu)} onKeyDown={aoTeclarMenu}>
                    <li role="none"><Link role="menuitem" to={rotasConta.minhaArea} className={styles.menuItem}>Minha área</Link></li>
                    <li role="none"><Link role="menuitem" to={rotasConta.carteirinha} className={styles.menuItem}>Carteirinha Club LEU</Link></li>
                    {gestor && <li role="none"><Link role="menuitem" to={rotasConta.gestao} className={styles.menuItem}>Painel de gestão</Link></li>}
                    <li role="none" className={styles.menuSeparador}>
                        <button role="menuitem" type="button" className={styles.menuItem} onClick={() => { sair(); fechar(true) }}>Sair</button>
                    </li>
                </ul>
            )}
        </div>
    )
}
