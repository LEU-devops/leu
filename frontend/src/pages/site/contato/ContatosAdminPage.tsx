import { useState } from 'react'
import { Button, EstadoAsync } from '../../../components/ui'
import { assuntos, topicoDaMensagem } from '../../../content/contato'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { listarContatos, marcarContatoRespondido, type ContatoRecebido } from '../../../services/leu/contato'
import CabecalhoGestao from '../gestao/CabecalhoGestao'

const select = 'min-h-11 rounded-lg border border-leu-gray-400 bg-white px-3 font-body text-sm font-semibold text-leu-black'
const rotuloAssunto = Object.fromEntries(assuntos.map((a) => [a.id, a.rotulo]))

/** /contatos-recebidos: messages sent through the site forms. Only the LEU board (the API answers 403 to anyone else). */
export default function ContatosAdminPage() {
    usePageMeta('Contatos', 'Mensagens recebidas pelos formulários do site.')
    const [assunto, setAssunto] = useState('')
    const [origem, setOrigem] = useState('')
    const [status, setStatus] = useState('')
    const [versao, setVersao] = useState(0)
    const contatos = useAsync(() => listarContatos({ assunto, origem, status }), [assunto, origem, status, versao])

    async function responder(c: ContatoRecebido) {
        await marcarContatoRespondido(c.id)
        setVersao((n) => n + 1)
    }

    return (
        <>
            <CabecalhoGestao titulo="Contatos" detalhe="Mensagens recebidas pelo site" />
            <section className="min-h-[70vh] bg-leu-gray-100 py-6">
                <div className="container-site">
                    <div className="mb-6 flex flex-wrap gap-3" role="group" aria-label="Filtros">
                        <select aria-label="Assunto" className={select} value={assunto} onChange={(e) => setAssunto(e.target.value)}>
                            <option value="">Todos os assuntos</option>
                            {assuntos.map((a) => <option key={a.id} value={a.id}>{a.rotulo}</option>)}
                        </select>
                        <select aria-label="Origem" className={select} value={origem} onChange={(e) => setOrigem(e.target.value)}>
                            <option value="">Todas as origens</option>
                            <option value="contato">Página Contato</option>
                            <option value="parceiros">Página Parcerias</option>
                        </select>
                        <select aria-label="Status" className={select} value={status} onChange={(e) => setStatus(e.target.value)}>
                            <option value="">Todos os status</option>
                            <option value="novo">Novo</option>
                            <option value="respondido">Respondido</option>
                        </select>
                    </div>
                    <EstadoAsync estado={contatos} mensagemVazio="Nenhuma mensagem com esses filtros.">
                        {(lista) => (
                            <ul className="m-0 grid list-none gap-4 p-0">
                                {lista.map((c) => (
                                    <li key={c.id} className="rounded-lg bg-leu-paper p-5">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p className="m-0 font-bold">{c.empresa || c.nome} <span className="font-normal text-leu-gray-700">· {topicoDaMensagem(c.interesses) ?? rotuloAssunto[c.assunto]}</span></p>
                                                <p className="m-0 text-sm text-leu-gray-700">
                                                    {new Date(c.criado_em).toLocaleString('pt-BR')} · {c.origem === 'parceiros' ? 'Página Parcerias' : 'Página Contato'} · {c.status === 'novo' ? 'Novo' : 'Respondido'}
                                                </p>
                                            </div>
                                            {c.status === 'novo' && <Button tamanho="sm" variante="contorno" onClick={() => responder(c)}>Marcar como respondido</Button>}
                                        </div>
                                        <dl className="m-0 mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 [&_dd]:m-0 [&_dt]:font-bold">
                                            <div><dt>Nome</dt><dd>{c.nome}</dd></div>
                                            <div><dt>E-mail</dt><dd><a href={`mailto:${c.email}`}>{c.email}</a></dd></div>
                                            {c.telefone && <div><dt>Telefone</dt><dd>{c.telefone}</dd></div>}
                                            {c.cargo && <div><dt>Cargo</dt><dd>{c.cargo}</dd></div>}
                                            {c.instituicao && <div><dt>Instituição</dt><dd>{c.instituicao}</dd></div>}
                                            {c.curso && <div><dt>Curso</dt><dd>{c.curso}</dd></div>}
                                            {c.atletica && <div><dt>Atlética</dt><dd>{c.atletica}</dd></div>}
                                            {c.interesses.length > 0 && !topicoDaMensagem(c.interesses) && <div><dt>Interesse</dt><dd>{c.interesses.join(', ')}</dd></div>}
                                        </dl>
                                        <p className="m-0 mt-3 whitespace-pre-wrap">{c.mensagem}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </EstadoAsync>
                </div>
            </section>
        </>
    )
}
