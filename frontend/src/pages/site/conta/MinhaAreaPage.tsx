import { useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../auth/useAuth'
import { CampoEscolha, CampoTexto } from '../../../components/contato/Campos'
import { Button, EstadoAsync } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { apelidoDe } from '../../../data/atleticas'
import { cursosEngenharia, opcoesDeCurso, semEngenharia } from '../../../data/cursosEngenharia'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { obterDadosDaConta, salvarDadosDaConta, type DadosDaConta } from '../../../services/leu/conta'
import type { Usuario } from '../../../types/site'
import { botaoEnviar, erroGeral, formulario } from './estilos'
import MolduraConta, { BlocoDaLeu } from './MolduraConta'
import { erroDoApelido } from './validacao'

const t = textos.conta.area
const pagina = textos.paginas.minhaArea

/** Name, nickname and course: how the LEU and the atlética know who the person is. */
function Dados({ dados, aoSalvar }: { dados: DadosDaConta; aoSalvar: () => void }) {
    const id = useId()
    const [valores, setValores] = useState({ apelido: dados.nickname, nome: dados.full_name ?? '', curso: dados.course ?? '' })
    const [erroApelido, setErroApelido] = useState<string>()
    const [recado, setRecado] = useState<{ erro?: boolean; texto: string }>()
    const [enviando, setEnviando] = useState(false)
    // A course that is not in the list stays as it is until the person picks another.
    const cursos = dados.course && !opcoesDeCurso.some((o) => o.valor === dados.course) ? [{ valor: dados.course, rotulo: dados.course }, ...opcoesDeCurso] : opcoesDeCurso

    const mudar = (campo: keyof typeof valores) => (e: { target: { value: string } }) => {
        setValores((atual) => ({ ...atual, [campo]: e.target.value }))
        setErroApelido(undefined)
        setRecado(undefined)
    }

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault()
        if (enviando) return
        const invalido = erroDoApelido(valores.apelido)
        setErroApelido(invalido)
        if (invalido) return document.getElementById(`${id}-apelido`)?.focus()
        setEnviando(true)
        try {
            await salvarDadosDaConta({ nickname: valores.apelido.trim(), full_name: valores.nome.trim() || null, course: valores.curso || null })
            setRecado({ texto: t.salvo })
            aoSalvar()
        } catch {
            setRecado({ erro: true, texto: textos.conta.erros.indisponivel })
        }
        setEnviando(false)
    }

    return (
        <form className={formulario} onSubmit={salvar} noValidate>
            <CampoTexto id={`${id}-apelido`} rotulo={textos.conta.campos.apelido} obrigatorio dica={textos.conta.campos.apelidoDica} name="nickname" autoComplete="nickname" value={valores.apelido} erro={erroApelido} onChange={mudar('apelido')} />
            <CampoTexto id={`${id}-nome`} rotulo={t.nome} name="name" autoComplete="name" maxLength={120} value={valores.nome} onChange={mudar('nome')} />
            <CampoEscolha id={`${id}-curso`} rotulo={t.curso} name="course" opcoes={cursos} vazio={t.semCurso} value={valores.curso} onChange={mudar('curso')} />
            <Button type="submit" larguraTotal className={botaoEnviar} disabled={enviando}>{enviando ? t.salvando : t.salvar}</Button>
            <p role="status" className={recado?.erro ? erroGeral : 'm-0 font-semibold empty:hidden'}>{recado?.texto}</p>
        </form>
    )
}

/** The ways out of the page: the ones of the course first, then the ones of each board. */
function atalhos({ curso, perfis, gerenciaGestao, gerenciaEntidade }: Usuario): { rotulo: string; para: string }[] {
    const meu = cursosEngenharia.find((c) => curso && semEngenharia(c.curso) === semEngenharia(curso))
    return [
        meu && 'atletica' in meu ? { rotulo: `Sua atlética, a ${apelidoDe(meu.atletica)}`, para: `/atleticas/${meu.atletica}` }
            : meu?.nasCopas ? { rotulo: `Nas copas, a ${apelidoDe(meu.nasCopas)}`, para: `/atleticas/${meu.nasCopas}` }
            : { rotulo: textos.atleticas.minhaAtletica.titulo, para: '/atleticas#minha-atletica' },
        { rotulo: 'Times da LEU', para: '/times' },
        ...(perfis.includes('diretoria_leu') ? [{ rotulo: 'Atualizar as copas', para: '/admin' }] : []),
        ...(gerenciaGestao ? [{ rotulo: textos.paginas.gestao.titulo, para: rotasConta.gestao }] : []),
        ...(gerenciaEntidade ? [{ rotulo: textos.paginas.entidade.titulo, para: rotasConta.entidade }] : []),
        ...(perfis.includes('diretoria_leu') ? [{ rotulo: 'Contatos recebidos', para: rotasConta.contatos }] : []),
    ]
}

/** /minha-area: the data of the account and, on the red block, where it leads. */
export default function MinhaAreaPage() {
    usePageMeta(pagina.titulo, pagina.descricao)
    const { usuario, recarregar, sair } = useAuth()
    const dados = useAsync(obterDadosDaConta, [])
    if (!usuario) return null
    return (
        <MolduraConta
            titulo={t.ola(usuario.apelido)}
            texto={t.dadosTexto}
            lado={
                <BlocoDaLeu titulo={t.atalhos}>
                    <ul className="m-0 mt-5 list-none p-0">
                        {atalhos(usuario).map((a) => (
                            <li key={a.para} className="border-t border-leu-paper/35">
                                <Link to={a.para} className="flex min-h-(--tap-min) items-center text-lg font-semibold text-leu-paper underline-offset-4 hover:underline">{a.rotulo}</Link>
                            </li>
                        ))}
                        <li className="border-t border-leu-paper/35">
                            <button type="button" onClick={sair} className="flex min-h-(--tap-min) w-full cursor-pointer items-center border-0 bg-transparent p-0 text-left text-lg font-semibold text-leu-paper underline-offset-4 hover:underline">{t.sair}</button>
                        </li>
                    </ul>
                </BlocoDaLeu>
            }
        >
            <EstadoAsync estado={dados} sobreEscuro>{(d) => <Dados dados={d} aoSalvar={recarregar} />}</EstadoAsync>
        </MolduraConta>
    )
}
