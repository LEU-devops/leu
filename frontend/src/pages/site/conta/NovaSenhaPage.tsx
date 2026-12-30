import { useId, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { criarOutraSenha } from '../../../services/leu/conta'
import { ErroServico } from '../../../services/leu/fonte'
import CampoSenha from './CampoSenha'
import { botaoEnviar, erroGeral, formulario } from './estilos'
import MolduraConta, { Aviso } from './MolduraConta'
import { erroDaSenhaNova } from './validacao'

const t = textos.conta.novaSenha
const pagina = textos.paginas.novaSenha

/** /nova-senha#<token>: where the link of the e-mail opens. The token stays after the "#", which the browser does not send to anyone. */
export default function NovaSenhaPage() {
    usePageMeta(pagina.titulo, pagina.descricao)
    const id = useId()
    const token = useLocation().hash.slice(1)
    const [senha, setSenha] = useState('')
    const [erroSenha, setErroSenha] = useState<string | true>()
    const [erro, setErro] = useState('')
    const [estado, setEstado] = useState<'pronto' | 'enviando' | 'salva' | 'vencida'>(token ? 'pronto' : 'vencida')

    async function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault()
        if (estado === 'enviando') return
        setErro('')
        const invalida = erroDaSenhaNova(senha)
        setErroSenha(invalida)
        if (invalida) return document.getElementById(id)?.focus()
        setEstado('enviando')
        try {
            await criarOutraSenha(token, senha)
            setEstado('salva')
        } catch (falha) {
            const status = falha instanceof ErroServico ? falha.status : undefined
            setEstado(status === 410 ? 'vencida' : 'pronto')
            // The rules were already checked here: what the API still refuses is a password of a known leak.
            if (status === 400) setErroSenha(textos.conta.erros.senhaVazada)
            else if (status !== 410) setErro(textos.conta.erros.indisponivel)
        }
    }

    if (estado === 'salva' || estado === 'vencida') {
        const { titulo, texto, botao } = t[estado]
        return (
            <MolduraConta titulo={pagina.titulo}>
                <Aviso titulo={titulo} texto={texto}><Button to={estado === 'salva' ? rotasConta.entrar : rotasConta.esqueciSenha} className={botaoEnviar}>{botao}</Button></Aviso>
            </MolduraConta>
        )
    }

    return (
        <MolduraConta titulo={pagina.titulo} texto={t.subtitulo}>
            <form className={formulario} onSubmit={enviar} noValidate>
                <CampoSenha id={id} rotulo={t.campo} name="senha" nova value={senha} erro={erroSenha} onChange={(e) => { setSenha(e.target.value); setErroSenha(undefined) }} />
                <p role="alert" className={erroGeral}>{erro}</p>
                <Button type="submit" larguraTotal className={botaoEnviar} disabled={estado === 'enviando'}>{estado === 'enviando' ? t.enviando : t.botao}</Button>
            </form>
        </MolduraConta>
    )
}
