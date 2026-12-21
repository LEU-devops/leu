import { useId, useState, type FormEvent } from 'react'
import { MIN_MENSAGEM, textosContato, type AssuntoContato, type OrigemContato } from '../content/contato'
import { chaveTurnstile } from '../lib/turnstile'
import { enviarContato, ErroContato } from '../services/leu/contato'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export interface ValoresContato {
    nome: string
    email: string
    mensagem: string
    empresa: string
    cargo: string
    telefone: string
    instituicao: string
    curso: string
    atletica: string
    tema: string
    interesses: string[]
    aceite: boolean
}
export type CampoContato = keyof ValoresContato
type Erros = Partial<Record<CampoContato | 'turnstile', string>>

const vazio: ValoresContato = { nome: '', email: '', mensagem: '', empresa: '', cargo: '', telefone: '', instituicao: '', curso: '', atletica: '', tema: '', interesses: [], aceite: false }

/** Fields in the order they appear, so the first wrong one gets the focus. */
const ORDEM: Record<AssuntoContato, CampoContato[]> = {
    patrocinio: ['empresa', 'nome', 'email', 'mensagem', 'aceite'],
    aluno: ['nome', 'email', 'mensagem', 'aceite'],
    liga: ['instituicao', 'nome', 'email', 'mensagem', 'aceite'],
    outros: ['nome', 'email', 'mensagem', 'aceite'],
}

function validar(assunto: AssuntoContato, v: ValoresContato): Erros {
    const e = textosContato.erros
    const erros: Erros = {}
    if (!v.nome.trim()) erros.nome = e.nome
    if (!EMAIL.test(v.email.trim())) erros.email = e.email
    if (v.mensagem.trim().length < MIN_MENSAGEM) erros.mensagem = e.mensagem
    if (!v.aceite) erros.aceite = e.aceite
    if (assunto === 'patrocinio' && !v.empresa.trim()) erros.empresa = e.empresa
    if (assunto === 'liga' && !v.instituicao.trim()) erros.instituicao = e.instituicao
    return erros
}

export type EstadoEnvio = 'pronto' | 'enviando' | 'enviado' | 'erro'

/** State, validation (field by field, focus on the first error) and sending of a contact form. */
export function useFormularioContato(assunto: AssuntoContato, origem: OrigemContato) {
    const prefixo = useId()
    const [valores, setValores] = useState<ValoresContato>(vazio)
    const [tocados, setTocados] = useState<Partial<Record<CampoContato, boolean>>>({})
    const [errosServidor, setErrosServidor] = useState<Erros>({})
    const [estado, setEstado] = useState<EstadoEnvio>('pronto')
    const [token, setToken] = useState('')
    const [falhouCaptcha, setFalhouCaptcha] = useState(false)
    const [armadilha, setArmadilha] = useState('')
    const [enviadoPara, setEnviadoPara] = useState('')
    const [rodada, setRodada] = useState(0)

    const erros = validar(assunto, valores)
    const idDe = (campo: CampoContato) => `${prefixo}-${campo}`
    const erroDe = (campo: CampoContato): string | undefined => (tocados[campo] ? erros[campo] : undefined) ?? errosServidor[campo]

    function definir<K extends CampoContato>(campo: K, valor: ValoresContato[K]) {
        setValores((atual) => ({ ...atual, [campo]: valor }))
        setErrosServidor((atual) => ({ ...atual, [campo]: undefined }))
        if (estado === 'erro') setEstado('pronto')
    }
    const aoSair = (campo: CampoContato) => setTocados((atual) => ({ ...atual, [campo]: true }))
    const alternarInteresse = (opcao: string) =>
        definir('interesses', valores.interesses.includes(opcao) ? valores.interesses.filter((i) => i !== opcao) : [...valores.interesses, opcao])

    async function enviar(evento: FormEvent) {
        evento.preventDefault()
        if (estado === 'enviando') return
        const todos = Object.fromEntries(ORDEM[assunto].map((c) => [c, true])) as Partial<Record<CampoContato, boolean>>
        setTocados(todos)
        const primeiro = ORDEM[assunto].find((c) => erros[c])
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
            const so = (usa: boolean, valor: string) => (usa && valor.trim() ? valor.trim() : undefined)
            await enviarContato({
                assunto,
                origem,
                nome: valores.nome.trim(),
                email: valores.email.trim(),
                mensagem: valores.mensagem.trim(),
                consentimento: true,
                telefone: so(assunto === 'patrocinio', valores.telefone),
                empresa: so(assunto === 'patrocinio', valores.empresa),
                cargo: so(assunto === 'patrocinio', valores.cargo),
                instituicao: so(assunto === 'liga' || assunto === 'outros', valores.instituicao),
                curso: so(assunto === 'aluno', valores.curso),
                atletica: so(assunto === 'aluno', valores.atletica),
                interesses: assunto === 'patrocinio' ? valores.interesses : assunto === 'aluno' && valores.tema ? [valores.tema] : [],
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
        valores, definir, aoSair, alternarInteresse, idDe, erroDe,
        estado, enviar, reiniciar, enviadoPara,
        armadilha, setArmadilha,
        token, setToken, rodada,
        erroCaptcha: falhouCaptcha && !token ? textosContato.erros.turnstile : errosServidor.turnstile,
    }
}

export type FormularioContatoApi = ReturnType<typeof useFormularioContato>
