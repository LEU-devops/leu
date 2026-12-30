import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../auth/useAuth'
import PaginaPolitica, { LinkExterno, ListaPolitica, QuadroPolitica, TextoPolitica, type SecaoPolitica } from '../../../components/site/PaginaPolitica'
import { Button } from '../../../components/ui'
import { politicas } from '../../../content/politicas'
import { textos } from '../../../content/textos'
import { useEscolhaCookies } from '../../../hooks/useEscolhaCookies'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { escolherCookies, esquecerEscolha } from '../../../lib/escolhaCookies'

const link = 'font-semibold text-leu-black underline underline-offset-4 hover:decoration-2'

/** The answer of the notice (AvisoCookies), to see and to change. */
function EscolhaDosCookies() {
    const escolha = useEscolhaCookies()
    return (
        <div className="mb-6">
            <p role="status" className="m-0 mb-3 font-semibold text-leu-black">Escolha atual: {escolha ? `cookies opcionais ${escolha}` : 'nenhuma, cookies opcionais desativados'}.</p>
            <div className="flex flex-wrap gap-3">
                <Button variante={escolha === 'rejeitados' ? 'preto' : 'contorno'} aria-pressed={escolha === 'rejeitados'} onClick={() => escolherCookies('rejeitados')}>{textos.cookies.rejeitar}</Button>
                <Button variante={escolha === 'aceitos' ? 'preto' : 'contorno'} aria-pressed={escolha === 'aceitos'} onClick={() => escolherCookies('aceitos')}>{textos.cookies.aceitar}</Button>
            </div>
        </div>
    )
}

/** Erases what the site keeps in this browser: the login (as "Sair" does), the answer of the notice and the Copa edition. */
function ExcluirDados() {
    const { sair } = useAuth()
    const [excluidos, setExcluidos] = useState(false)
    return (
        <div className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Button variante="contorno" className="whitespace-normal" onClick={() => { sair(); esquecerEscolha(); setExcluidos(true) }}>Excluir dados deste navegador</Button>
            <p role="status" className="m-0 font-semibold text-leu-black empty:hidden">{excluidos && 'Dados excluídos deste navegador.'}</p>
        </div>
    )
}

const secoes: SecaoPolitica[] = [
    {
        id: 'o-que-sao',
        titulo: 'O que são cookies e armazenamento local',
        conteudo: (
            <>
                <TextoPolitica>Cookies são pequenos arquivos que um site grava no navegador e que são enviados de volta ao servidor a cada acesso. O armazenamento local (local storage) é um recurso semelhante, em que a informação permanece no próprio navegador.</TextoPolitica>
                <TextoPolitica>O Site não grava cookies próprios. Ele utiliza somente o armazenamento local, nas situações descritas abaixo. Nesta Política e no aviso exibido no Site, a palavra “cookies” abrange os dois recursos.</TextoPolitica>
            </>
        ),
    },
    {
        id: 'utilizados',
        titulo: 'Tecnologias utilizadas',
        conteudo: (
            <>
                <TextoPolitica>As tecnologias abaixo são classificadas em duas categorias:</TextoPolitica>
                <ListaPolitica itens={[
                    <><strong>Necessárias:</strong> servem para prestar um serviço solicitado pelo titular, para registrar a sua escolha sobre cookies ou para proteger o Site. Não dependem de autorização.</>,
                    <><strong>Opcionais:</strong> servem para lembrar uma preferência do titular. São utilizadas somente após a sua autorização.</>,
                ]} />
                <QuadroPolitica
                    legenda="Informações guardadas no navegador, com a finalidade, os dados e o prazo de cada uma"
                    colunas={['Nome, origem e categoria', 'Finalidade', 'Dados', 'Prazo']}
                    linhas={[
                        { id: 'login', celulas: [<>leu_token <span className="block font-normal text-leu-gray-700">LEU, armazenamento local. Necessária.</span></>, 'Manter o titular conectado à sua conta. É gravado somente após o login.', 'Código de acesso com e-mail, apelido, nome e endereço da foto, quando informados.', 'Até o titular clicar em “Sair” ou até o vencimento do acesso. O código vencido é excluído na visita seguinte.'] },
                        { id: 'escolha', celulas: [<>leu_cookies <span className="block font-normal text-leu-gray-700">LEU, armazenamento local. Necessária.</span></>, 'Lembrar se o titular aceitou ou rejeitou os cookies opcionais. É gravado somente após a resposta ao aviso.', 'Resposta, versão do aviso e data de vencimento. Não identifica o titular.', '12 meses após a resposta. Depois, o aviso é exibido novamente.'] },
                        { id: 'edicao', celulas: [<>leu_copa_edition <span className="block font-normal text-leu-gray-700">LEU, armazenamento local. Opcional.</span></>, 'Lembrar a edição da Copa escolhida nas páginas de jogos. É gravado somente se o titular aceitar os cookies opcionais e escolher uma edição.', 'Número da edição e data de vencimento. Não identifica o titular.', '12 meses após a última escolha ou até o titular rejeitar os cookies opcionais.'] },
                        { id: 'turnstile', celulas: [<>Cloudflare Turnstile <span className="block font-normal text-leu-gray-700">Terceiro, nas páginas Contato, Criar conta, Esqueci a senha e, após várias tentativas sem sucesso, Entrar. Necessária.</span></>, 'Verificar se o envio do formulário é feito por uma pessoa, e não por um robô.', 'Endereço IP e dados técnicos do navegador. A Cloudflare pode gravar cookies próprios.', <>Definido pela Cloudflare, conforme a <LinkExterno href={politicas.turnstile}>política do Turnstile</LinkExterno>, em inglês.</>] },
                    ]}
                />
            </>
        ),
    },
    {
        id: 'nao-utilizados',
        titulo: 'Tecnologias não utilizadas',
        conteudo: <TextoPolitica>O Site não utiliza cookies de publicidade, de redes sociais ou de análise de audiência, e não acompanha a navegação do titular em outros sites.</TextoPolitica>,
    },
    {
        id: 'base-legal',
        titulo: 'Base legal e consentimento',
        conteudo: (
            <>
                <TextoPolitica>O uso de tecnologias necessárias se fundamenta na execução do serviço solicitado pelo titular (art.&nbsp;7º,&nbsp;V, da LGPD) e no legítimo interesse da LEU em manter o Site seguro e em funcionamento (art.&nbsp;7º,&nbsp;IX).</TextoPolitica>
                <TextoPolitica>O uso de tecnologias opcionais depende do consentimento do titular (art.&nbsp;7º,&nbsp;I), solicitado no aviso exibido na primeira visita. Elas permanecem desativadas até que o titular as aceite. A recusa não impede o acesso a nenhuma página ou serviço do Site.</TextoPolitica>
                <TextoPolitica>O consentimento pode ser revogado a qualquer momento, de forma gratuita, na seção “Como gerenciar e excluir”. Caso a LEU venha a utilizar outras tecnologias opcionais, o aviso será exibido novamente.</TextoPolitica>
            </>
        ),
    },
    {
        id: 'gerenciar',
        titulo: 'Como gerenciar e excluir',
        conteudo: (
            <>
                <TextoPolitica>O titular pode aceitar ou rejeitar os cookies opcionais a qualquer momento. A rejeição também exclui o que eles já tiverem guardado neste navegador.</TextoPolitica>
                <EscolhaDosCookies />
                <TextoPolitica>O botão abaixo exclui todos os dados que o Site guarda neste navegador, inclusive a escolha sobre cookies, e encerra o login. O aviso de cookies volta a ser exibido. A conta e os dados mantidos pela LEU não são afetados.</TextoPolitica>
                <ExcluirDados />
                <TextoPolitica>O titular também pode bloquear ou excluir cookies e dados de sites nas configurações do navegador. As instruções estão nas páginas de ajuda de cada fabricante:</TextoPolitica>
                <ListaPolitica itens={[
                    <LinkExterno solto href="https://support.google.com/chrome/answer/95647?hl=pt-BR">Google Chrome</LinkExterno>,
                    <LinkExterno solto href="https://support.apple.com/pt-br/105082">Safari, no iPhone</LinkExterno>,
                    <LinkExterno solto href="https://support.mozilla.org/pt-BR/kb/gerencie-configuracoes-de-armazenamento-local-de-s">Mozilla Firefox</LinkExterno>,
                    <LinkExterno solto href="https://support.microsoft.com/pt-br/microsoft-edge/excluir-cookies-no-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09">Microsoft Edge</LinkExterno>,
                ]} />
                <TextoPolitica>Com o armazenamento bloqueado, as páginas de consulta continuam disponíveis, mas o login e o formulário de contato podem não funcionar.</TextoPolitica>
            </>
        ),
    },
    {
        id: 'alteracoes',
        titulo: 'Alterações desta Política',
        conteudo: <TextoPolitica>Esta Política pode ser atualizada para refletir mudanças no Site ou na legislação. A versão vigente é a publicada nesta página, com a data da última atualização.</TextoPolitica>,
    },
    {
        id: 'atendimento',
        titulo: 'Atendimento ao titular',
        conteudo: <TextoPolitica>Os direitos do titular e as demais regras sobre dados pessoais estão na <Link to="/privacidade" className={link}>Política de Privacidade</Link>. Dúvidas e pedidos devem ser enviados pelo <Link to={politicas.canal} className={link}>formulário da página Contato</Link>.</TextoPolitica>,
    },
]

/**
 * /cookies: everything the site keeps in the browser. Update it, and the date in content/politicas.ts, when that changes. Today:
 * - `leu_token` in localStorage (services/auth.ts), written on login, erased by "Sair" or when the API refuses it (services/leu/usuario.ts);
 * - `leu_cookies` in localStorage (lib/escolhaCookies.ts), written when the visitor answers the notice (components/site/AvisoCookies.tsx);
 * - `leu_copa_edition` in localStorage (lib/edicaoGuardada.ts), written when an edition is picked by who accepted the optional cookies;
 * - Cloudflare Turnstile on /contato, /criar-conta, /esqueci-a-senha and, when the API asks, /entrar (components/contato/Turnstile.tsx).
 */
export default function CookiesPage() {
    usePageMeta(textos.paginas.cookies.titulo, textos.paginas.cookies.descricao)
    return (
        <PaginaPolitica
            id="cookies"
            titulo="Política de Cookies"
            atualizada={politicas.atualizada}
            secoes={secoes}
            abertura={<TextoPolitica>Esta Política de Cookies integra a <Link to="/privacidade" className={link}>Política de Privacidade</Link> e descreve as informações que o site {politicas.site} (“Site”), mantido pela {textos.liga.razaoSocial} (“LEU”), guarda no navegador do titular, nos termos da <LinkExterno href={politicas.lgpd}>Lei nº&nbsp;13.709/2018</LinkExterno> (“LGPD”).</TextoPolitica>}
        />
    )
}
