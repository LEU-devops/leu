import { useId, useState, type FormEvent } from 'react'
import { textosContato } from '../content/contato'
import { chaveTurnstile } from '../lib/turnstile'
import { enviarContato, ErroContato } from '../services/leu/contato'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export interface ValoresContato {
    nome: string
    email: string
    telefone: string
    assunto: string
    mensagem: string
    aceite: boolean
}
export type CampoContato = keyof ValoresContato
type Erros = Partial<Record<CampoContato | 'turnstile', string>>

const vazio: ValoresContato = { nome: '', email: '', telefone: '', assunto: '', mensagem: '', aceite: false }

/** Required fields in the order they appear, so the first wrong one gets the focus. */
const ORDEM: CampoContato[] = ['nome', 'email', 'assunto', 'mensagem', 'aceite']

function validar(v: ValoresContato): Erros {
    const e = textosContato.erros
    const erros: Erros = {}
    if (!v.nome.trim()) erros.nome = e.nome
    if (!EMAIL.test(v.email.trim())) erros.email = e.email
    if (!v.assunto.trim()) erros.assunto = e.assunto
    if (!v.mensagem.trim()) erros.mensagem = e.mensagem
    if (!v.aceite) erros.aceite = e.aceite
    return erros
}

/**
 * The API still has no field for a free subject, nor keeps the phone of a message like this one. Until it does, both
 * go at the top of the message, so that nothing the visitor wrote is lost. The labels also keep the text above the 20
 * characters the API asks for: the page itself has no minimum.
 */
function mensagemCompleta(v: ValoresContato): string {
    const linhas = [`Assunto: ${v.assunto.trim()}`]
    if (v.telefone.trim()) linhas.push(`Telefone: ${v.telefone.trim()}`)
    return `${linhas.join('\n')}\n\nMensagem:\n${v.mensagem.trim()}`
}

export type EstadoEnvio = 'pronto' | 'enviando' | 'enviado' | 'erro'

/** State, validation (field by field, focus on the first error) and sending of the contact form. */
export function useFormularioContato(assuntoInicial = '') {
    const prefixo = useId()
    const [valores, setValores] = useState<ValoresContato>({ ...vazio, assunto: assuntoInicial })
    const [tocados, setTocados] = useState<Partial<Record<CampoContato, boolean>>>({})
    const [errosServidor, setErrosServidor] = useState<Erros>({})
    const [estado, setEstado] = useState<EstadoEnvio>('pronto')
    const [token, setToken] = useState('')
    const [falhouCaptcha, setFalhouCaptcha] = useState(false)
    const [armadilha, setArmadilha] = useState('')
    const [enviadoPara, setEnviadoPara] = useState('')
    const [rodada, setRodada] = useState(0)

    const erros = validar(valores)
    const idDe = (campo: CampoContato) => `${prefixo}-${campo}`
    const erroDe = (campo: CampoContato): string | undefined => (tocados[campo] ? erros[campo] : undefined) ?? errosServidor[campo]

    function definir<K extends CampoContato>(campo: K, valor: ValoresContato[K]) {
        setValores((atual) => ({ ...atual, [campo]: valor }))
        setErrosServidor((atual) => ({ ...atual, [campo]: undefined }))
        if (estado === 'erro') setEstado('pronto')
    }
    const aoSair = (campo: CampoContato) => setTocados((atual) => ({ ...atual, [campo]: true }))

    async function enviar(evento: FormEvent) {
        evento.preventDefault()
        if (estado === 'enviando') return
        setTocados(Object.fromEntries(ORDEM.map((c) => [c, true])))
        const primeiro = ORDEM.find((c) => erros[c])
        if (primeiro) {
            document.getElementById(idDe(primeiro))?.focus()
            return
        }
        if (chaveTurnstile && !token) {
            setFalhouCaptcha(true)
            return
        }
        setFalhouCaptcha(false)
        setEstado('enviando')
        try {
            await enviarContato({
                assunto: 'outros',
                origem: 'contato',
                nome: valores.nome.trim(),
                email: valores.email.trim(),
                mensagem: mensagemCompleta(valores),
                consentimento: true,
                turnstileToken: token || undefined,
                website: armadilha,
            })
            setEnviadoPara(valores.email.trim())
            setEstado('enviado')
        } catch (erro) {
            // The Turnstile token is single use: ask for a new one.
            setToken('')
            setRodada((n) => n + 1)
            if (erro instanceof ErroContato && Object.keys(erro.campos).length > 0) setErrosServidor(erro.campos as Erros)
            setEstado('erro')
        }
    }

    function reiniciar() {
        setValores(vazio)
        setTocados({})
        setErrosServidor({})
        setToken('')
        setRodada((n) => n + 1)
        setEstado('pronto')
    }

    return {
        valores, definir, aoSair, idDe, erroDe,
        estado, enviar, reiniciar, enviadoPara,
        armadilha, setArmadilha,
        setToken, rodada,
        erroCaptcha: falhouCaptcha && !token ? textosContato.erros.turnstile : errosServidor.turnstile,
    }
}
