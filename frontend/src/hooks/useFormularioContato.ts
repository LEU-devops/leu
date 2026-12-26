import { useId, useState, type FormEvent } from 'react'
import { OUTRO_ASSUNTO, textosContato, topicosContato } from '../content/contato'
import { chaveTurnstile } from '../lib/turnstile'
import { enviarContato, ErroContato } from '../services/leu/contato'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export interface ValoresContato {
    nome: string
    email: string
    topico: string
    assuntoLivre: string
    empresa: string
    telefone: string
    mensagem: string
    aceite: boolean
}
export type CampoContato = keyof ValoresContato
type Erros = Partial<Record<CampoContato | 'turnstile', string>>

const vazio: ValoresContato = { nome: '', email: '', topico: '', assuntoLivre: '', empresa: '', telefone: '', mensagem: '', aceite: false }

/** Fields that can be wrong, in the order they appear, so the first wrong one gets the focus. */
const ORDEM: CampoContato[] = ['nome', 'email', 'topico', 'assuntoLivre', 'empresa', 'mensagem', 'aceite']

/** Fields whose name in the API is another one. */
const CAMPO_DA_API: Record<string, CampoContato> = { interesses: 'topico', consentimento: 'aceite' }

const pedeEmpresa = (topico: string) => topicosContato.some((t) => t.valor === topico && t.pedeEmpresa)

function validar(v: ValoresContato): Erros {
    const e = textosContato.erros
    const erros: Erros = {}
    if (!v.nome.trim()) erros.nome = e.nome
    if (!EMAIL.test(v.email.trim())) erros.email = e.email
    if (!v.topico) erros.topico = e.topico
    if (v.topico === OUTRO_ASSUNTO && !v.assuntoLivre.trim()) erros.assuntoLivre = e.assuntoLivre
    if (pedeEmpresa(v.topico) && !v.empresa.trim()) erros.empresa = e.empresa
    if (!v.mensagem.trim()) erros.mensagem = e.mensagem
    if (!v.aceite) erros.aceite = e.aceite
    return erros
}

export type EstadoEnvio = 'pronto' | 'enviando' | 'enviado' | 'erro'

/** State, validation (field by field, focus on the first error) and sending of the contact form. */
export function useFormularioContato(inicial?: Partial<Pick<ValoresContato, 'topico' | 'assuntoLivre'>>) {
    const prefixo = useId()
    const [valores, setValores] = useState<ValoresContato>({ ...vazio, ...inicial })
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
                assunto: pedeEmpresa(valores.topico) ? 'patrocinio' : 'outros',
                origem: 'contato',
                nome: valores.nome.trim(),
                email: valores.email.trim(),
                telefone: valores.telefone.trim(),
                empresa: valores.empresa.trim(),
                interesses: [valores.topico],
                assuntoLivre: valores.topico === OUTRO_ASSUNTO ? valores.assuntoLivre.trim() : undefined,
                mensagem: valores.mensagem.trim(),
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
            if (erro instanceof ErroContato && Object.keys(erro.campos).length > 0) setErrosServidor(Object.fromEntries(Object.entries(erro.campos).map(([campo, texto]) => [CAMPO_DA_API[campo] ?? campo, texto])))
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
        escreveAssunto: valores.topico === OUTRO_ASSUNTO, exigeEmpresa: pedeEmpresa(valores.topico),
        estado, enviar, reiniciar, enviadoPara,
        armadilha, setArmadilha,
        setToken, rodada,
        erroCaptcha: falhouCaptcha && !token ? textosContato.erros.turnstile : errosServidor.turnstile,
    }
}
