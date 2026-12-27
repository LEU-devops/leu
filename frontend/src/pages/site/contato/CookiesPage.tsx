import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../auth/useAuth'
import PaginaPolitica, { LinkExterno, ListaPolitica, QuadroPolitica, TextoPolitica, type SecaoPolitica } from '../../../components/site/PaginaPolitica'
import { Button } from '../../../components/ui'
import { politicas } from '../../../content/politicas'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { apagarEdicao } from '../../../lib/edicaoGuardada'

const link = 'font-semibold text-leu-black underline underline-offset-4 hover:decoration-2'

/** Erases what the site keeps in this browser: the login (as "Sair" does) and the Copa edition. */
function ExcluirDados() {
    const { sair } = useAuth()
    const [excluidos, setExcluidos] = useState(false)
    return (
        <div className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Button variante="contorno" className="whitespace-normal" onClick={() => { sair(); apagarEdicao(); setExcluidos(true) }}>Excluir dados deste navegador</Button>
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
                <TextoPolitica>O Site não grava cookies próprios. Ele utiliza somente o armazenamento local, nas situações descritas abaixo.</TextoPolitica>
            </>
        ),
    },
    {
        id: 'utilizados',
        titulo: 'Tecnologias utilizadas',
        conteudo: (
            <>
                <TextoPolitica>Todas as tecnologias abaixo são classificadas como estritamente necessárias: servem para prestar um serviço solicitado pelo titular ou para proteger o Site.</TextoPolitica>
                <QuadroPolitica
                    legenda="Informações guardadas no navegador, com a finalidade, os dados e o prazo de cada uma"
                    colunas={['Nome e origem', 'Finalidade', 'Dados', 'Prazo']}
                    linhas={[
                        { id: 'login', celulas: [<>leu_token <span className="block font-normal text-leu-gray-700">LEU, armazenamento local</span></>, 'Manter o titular conectado à sua conta. É gravado somente após o login.', 'Código de acesso com e-mail, apelido, nome e endereço da foto, quando informados.', 'Até o titular clicar em “Sair” ou até o vencimento do acesso. O código vencido é excluído na visita seguinte.'] },
                        { id: 'edicao', celulas: [<>leu_copa_edition <span className="block font-normal text-leu-gray-700">LEU, armazenamento local</span></>, 'Lembrar a edição da Copa escolhida nas páginas de jogos. É gravado somente após a escolha.', 'Número da edição. Não identifica o titular.', '12 meses após a última escolha.'] },
                        { id: 'turnstile', celulas: [<>Cloudflare Turnstile <span className="block font-normal text-leu-gray-700">Terceiro, na página Contato</span></>, 'Verificar se o envio do formulário é feito por uma pessoa, e não por um robô.', 'Endereço IP e dados técnicos do navegador. A Cloudflare pode gravar cookies próprios.', <>Definido pela Cloudflare, conforme a <LinkExterno href={politicas.turnstile}>política do Turnstile</LinkExterno>, em inglês.</>] },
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
                <TextoPolitica>O uso de tecnologias estritamente necessárias se fundamenta na execução do serviço solicitado pelo titular (art.&nbsp;7º,&nbsp;V, da LGPD) e no legítimo interesse da LEU em manter o Site seguro e em funcionamento (art.&nbsp;7º,&nbsp;IX). Por isso, o Site não exibe pedido de consentimento para cookies.</TextoPolitica>
                <TextoPolitica>Caso a LEU venha a utilizar tecnologias não necessárias, elas permanecerão desativadas até que o titular as autorize.</TextoPolitica>
            </>
        ),
    },
    {
        id: 'gerenciar',
        titulo: 'Como gerenciar e excluir',
        conteudo: (
            <>
                <TextoPolitica>O botão abaixo exclui os dados que o Site guarda neste navegador e encerra o login. A conta e os dados mantidos pela LEU não são afetados.</TextoPolitica>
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
 * - `leu_copa_edition` in localStorage (lib/edicaoGuardada.ts), written when an edition is picked;
 * - Cloudflare Turnstile on /contato (components/contato/Turnstile.tsx).
 */
export default function CookiesPage() {
    usePageMeta('Política de Cookies', 'O que o site da LEU guarda no navegador, para qual finalidade, por quanto tempo e como excluir.')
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
