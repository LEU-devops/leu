import { Link } from 'react-router-dom'
import PaginaPolitica, { LinkExterno, ListaPolitica, QuadroPolitica, TextoPolitica, type SecaoPolitica } from '../../../components/site/PaginaPolitica'
import { politicas } from '../../../content/politicas'
import { textos } from '../../../content/textos'
import { usePageMeta } from '../../../hooks/usePageMeta'

const { razaoSocial, cnpj, endereco, cidade, cep, redes, instagram } = textos.liga
const link = 'font-semibold text-leu-black underline underline-offset-4 hover:decoration-2'

const secoes: SecaoPolitica[] = [
    {
        id: 'controlador',
        titulo: 'Controlador e canal de atendimento',
        conteudo: (
            <>
                <TextoPolitica>A LEU é a controladora dos dados pessoais tratados no Site, ou seja, a responsável pelas decisões sobre o seu tratamento.</TextoPolitica>
                <ListaPolitica itens={[
                    <>Nome: {razaoSocial}.</>,
                    <>CNPJ: {cnpj}.</>,
                    <>Endereço: {endereco}, {cidade}, CEP {cep}.</>,
                    <>Canal de atendimento ao titular: <Link to={politicas.canal} className={link}>formulário da página Contato</Link>, com o assunto “Privacidade e dados pessoais”.</>,
                ]} />
            </>
        ),
    },
    {
        id: 'definicoes',
        titulo: 'Definições',
        conteudo: (
            <ListaPolitica itens={[
                <><strong>Dado pessoal:</strong> informação relacionada a pessoa natural identificada ou identificável.</>,
                <><strong>Titular:</strong> pessoa natural a quem se referem os dados pessoais.</>,
                <><strong>Tratamento:</strong> toda operação realizada com dados pessoais, como coleta, uso, armazenamento, compartilhamento e eliminação.</>,
                <><strong>Operador:</strong> quem trata os dados pessoais em nome do controlador.</>,
                <><strong>ANPD:</strong> Agência Nacional de Proteção de Dados, autoridade responsável por fiscalizar o cumprimento da LGPD.</>,
            ]} />
        ),
    },
    {
        id: 'dados',
        titulo: 'Dados tratados, finalidades e bases legais',
        conteudo: (
            <>
                <TextoPolitica>A LEU trata somente os dados necessários às finalidades abaixo.</TextoPolitica>
                <QuadroPolitica
                    legenda="Dados pessoais tratados, com a finalidade e a base legal de cada tratamento"
                    colunas={['Situação', 'Dados', 'Finalidade', 'Base legal (LGPD)']}
                    linhas={[
                        { id: 'contato', celulas: ['Mensagem pelo formulário de contato', 'Nome, e-mail, assunto e mensagem; empresa ou entidade e telefone, quando informados; registro e data do aceite.', 'Receber, analisar e responder à solicitação.', 'Consentimento (art.\u00a07º,\u00a0I).'] },
                        { id: 'robos', celulas: ['Proteção do formulário e das contas', 'Endereço IP, dados técnicos do navegador e, nas tentativas de acesso, o e-mail digitado. A LEU armazena apenas códigos gerados a partir do IP e do e-mail (hash), e não os próprios dados.', 'Impedir envios e cadastros automatizados e limitar a quantidade de mensagens, de cadastros e de tentativas de acesso.', 'Legítimo interesse (art.\u00a07º,\u00a0IX).'] },
                        { id: 'conta', celulas: ['Conta de acesso', 'Apelido, e-mail e senha, esta armazenada somente em formato hash; nome completo, curso, foto e RA, quando informados.', 'Criar a conta, autenticar o acesso, recuperar a senha e evitar cadastros em duplicidade.', 'Execução do serviço solicitado pelo titular (art.\u00a07º,\u00a0V).'] },
                        { id: 'historico', celulas: ['Participação em diretorias, times e campeonatos', 'Apelido, nome, curso, foto, cargo ou função, períodos, resultados e premiações.', 'Divulgar a composição das diretorias, administrar as equipes e manter o histórico esportivo.', 'Legítimo interesse (art.\u00a07º,\u00a0IX).'] },
                        { id: 'fotos', celulas: ['Fotografias de atividades', 'Imagem de atletas, integrantes e participantes.', 'Divulgar as atividades esportivas, sociais e institucionais da LEU e das atléticas.', 'Legítimo interesse (art.\u00a07º,\u00a0IX).'] },
                        { id: 'acesso', celulas: ['Registros técnicos de acesso', 'Endereço IP, data e hora, página solicitada e tipo de navegador.', 'Garantir o funcionamento e a segurança do Site.', 'Legítimo interesse (art.\u00a07º,\u00a0IX).'] },
                    ]}
                />
                <TextoPolitica>A LEU não solicita dados pessoais sensíveis, não comercializa dados pessoais, não os utiliza para publicidade e não toma decisões exclusivamente automatizadas a partir deles. Recomenda-se não incluir nas mensagens informações desnecessárias ao atendimento.</TextoPolitica>
            </>
        ),
    },
    {
        id: 'publicos',
        titulo: 'Informações de acesso público',
        conteudo: <TextoPolitica>As páginas do Site podem exibir o apelido, o curso, o cargo e, quando houver, a foto de integrantes das diretorias, além de fotografias de atividades. E-mail, telefone e RA não são exibidos nessas páginas.</TextoPolitica>,
    },
    {
        id: 'compartilhamento',
        titulo: 'Compartilhamento de dados',
        conteudo: (
            <>
                <TextoPolitica>Os dados são compartilhados somente com os fornecedores necessários ao funcionamento do Site, na medida do serviço que prestam, e com autoridades públicas, quando houver obrigação legal ou ordem judicial.</TextoPolitica>
                <QuadroPolitica
                    legenda="Fornecedores que recebem dados pessoais, com o serviço e os dados envolvidos"
                    colunas={['Fornecedor', 'Serviço', 'Dados envolvidos']}
                    linhas={[
                        { id: 'vercel', celulas: [<LinkExterno solto href="https://vercel.com/legal/privacy-policy">Vercel</LinkExterno>, 'Hospedagem do Site e do servidor.', 'Registros técnicos de acesso e dados em trânsito.'] },
                        { id: 'supabase', celulas: [<LinkExterno solto href="https://supabase.com/privacy">Supabase</LinkExterno>, 'Banco de dados.', 'Contas, participações e mensagens de contato.'] },
                        { id: 'resend', celulas: [<LinkExterno solto href="https://resend.com/legal/privacy-policy">Resend</LinkExterno>, 'Envio de e-mails.', 'Conteúdo do formulário de contato e endereço eletrônico do remetente; na recuperação de senha, apelido e e-mail da conta.'] },
                        { id: 'cloudflare', celulas: [<LinkExterno solto href={politicas.turnstile}>Cloudflare Turnstile</LinkExterno>, 'Verificação contra robôs no formulário de contato, na criação da conta, na recuperação de senha e, após várias tentativas sem sucesso, no login.', 'Endereço IP e dados técnicos do navegador.'] },
                        { id: 'email', celulas: ['Provedor de e-mail da LEU', 'Recebimento dos avisos de novas mensagens.', 'Conteúdo do formulário de contato.'] },
                    ]}
                />
            </>
        ),
    },
    {
        id: 'transferencia',
        titulo: 'Transferência internacional',
        conteudo: <TextoPolitica>Parte desses fornecedores mantém servidores fora do Brasil, inclusive nos Estados Unidos. A transferência internacional de dados que decorre dessa contratação observa o art.&nbsp;33 da LGPD e se limita ao necessário para prestar os serviços descritos nesta Política.</TextoPolitica>,
    },
    {
        id: 'prazos',
        titulo: 'Prazo de conservação',
        conteudo: (
            <>
                <ListaPolitica itens={[
                    <><strong>Mensagens de contato</strong>, com o registro do aceite e o código gerado a partir do IP: até 12 meses, contados do envio.</>,
                    <><strong>Controle de tentativas de acesso e de cadastro:</strong> os códigos gerados a partir do IP e do e-mail valem por até uma hora e são eliminados no uso seguinte da área de contas.</>,
                    <><strong>Conta de acesso:</strong> enquanto a conta existir ou até o pedido de exclusão.</>,
                    <><strong>Participação em diretorias, times e campeonatos:</strong> enquanto necessária ao histórico esportivo e institucional, ressalvado o direito de oposição do titular.</>,
                    <><strong>Fotografias:</strong> enquanto publicadas no Site ou até o pedido de remoção.</>,
                    <><strong>Registros técnicos de acesso:</strong> pelo prazo definido pelo fornecedor de hospedagem.</>,
                ]} />
                <TextoPolitica>Encerrado o prazo, os dados são eliminados, ressalvadas as hipóteses de conservação previstas no art.&nbsp;16 da LGPD, como o cumprimento de obrigação legal.</TextoPolitica>
            </>
        ),
    },
    {
        id: 'seguranca',
        titulo: 'Segurança da informação',
        conteudo: (
            <>
                <TextoPolitica>A LEU adota medidas técnicas e administrativas para proteger os dados pessoais, entre as quais:</TextoPolitica>
                <ListaPolitica itens={[
                    'conexão criptografada (HTTPS) em todas as páginas;',
                    'armazenamento das senhas somente em formato hash, que não permite a sua leitura;',
                    'acesso às mensagens de contato restrito à diretoria da LEU, mediante login;',
                    'login com prazo de validade;',
                    'recusa de senhas novas que constam em vazamentos conhecidos, verificada sem enviar a senha a terceiros;',
                    'limite de tentativas de acesso, e verificação contra robôs e limite de envios no formulário de contato e na criação da conta;',
                    'restrição, no navegador, à execução de códigos de origem não autorizada.',
                ]} />
                <TextoPolitica>Nenhum sistema é totalmente imune a riscos. Na ocorrência de incidente de segurança que possa acarretar risco ou dano relevante aos titulares, a LEU comunicará a ANPD e os titulares afetados, nos termos do art.&nbsp;48 da LGPD.</TextoPolitica>
            </>
        ),
    },
    {
        id: 'direitos',
        titulo: 'Direitos do titular',
        conteudo: (
            <>
                <TextoPolitica>Nos termos do art.&nbsp;18 da LGPD, o titular pode solicitar à LEU, a qualquer momento:</TextoPolitica>
                <ListaPolitica itens={[
                    'a confirmação da existência de tratamento e o acesso aos dados;',
                    'a correção de dados incompletos, inexatos ou desatualizados;',
                    'a anonimização, o bloqueio ou a eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a LGPD;',
                    'a portabilidade dos dados, conforme a regulamentação da ANPD;',
                    'a eliminação dos dados tratados com o seu consentimento;',
                    'a informação sobre as entidades com as quais os dados foram compartilhados;',
                    'a informação sobre a possibilidade de não fornecer o consentimento e sobre as consequências da recusa;',
                    'a revogação do consentimento, sem prejuízo do tratamento realizado anteriormente;',
                    'a oposição ao tratamento realizado com base em outra hipótese legal, em caso de descumprimento da LGPD.',
                ]} />
                <TextoPolitica>O pedido deve ser enviado pelo <Link to={politicas.canal} className={link}>formulário da página Contato</Link> ou pelo Instagram <LinkExterno href={redes.instagram}>@{instagram}</LinkExterno>. O atendimento é gratuito e observa os prazos da LGPD e da regulamentação da ANPD. Para proteger o titular, a LEU poderá solicitar informações que confirmem a sua identidade.</TextoPolitica>
                <TextoPolitica>A exclusão da conta também elimina os vínculos e as premiações associados a ela no Site. O titular pode, ainda, apresentar reclamação à <LinkExterno href={politicas.anpd}>ANPD</LinkExterno>.</TextoPolitica>
            </>
        ),
    },
    {
        id: 'menores',
        titulo: 'Crianças e adolescentes',
        conteudo: <TextoPolitica>O Site é voltado à comunidade universitária e não se destina a crianças. Adolescentes devem utilizá-lo com o conhecimento dos pais ou responsáveis. Identificado o envio de dados de criança sem o consentimento previsto no art.&nbsp;14 da LGPD, os dados serão eliminados.</TextoPolitica>,
    },
    {
        id: 'cookies',
        titulo: 'Cookies e armazenamento local',
        conteudo: <TextoPolitica>As informações guardadas no navegador, os seus prazos e a forma de excluí-las estão descritos na <Link to="/cookies" className={link}>Política de Cookies</Link>, que integra esta Política. As que não são necessárias ao funcionamento do Site dependem do consentimento do titular, que pode ser revogado naquela página.</TextoPolitica>,
    },
    {
        id: 'terceiros',
        titulo: 'Sites de terceiros',
        conteudo: <TextoPolitica>O Site contém links para páginas de terceiros, como Instagram, LinkedIn, Cheers, Google Maps e sites de parceiros. O tratamento de dados nessas páginas segue as políticas dos respectivos responsáveis.</TextoPolitica>,
    },
    {
        id: 'alteracoes',
        titulo: 'Alterações desta Política',
        conteudo: <TextoPolitica>Esta Política pode ser atualizada para refletir mudanças no Site ou na legislação. A versão vigente é a publicada nesta página, com a data da última atualização. Se uma mudança exigir novo consentimento, ele será solicitado ao titular.</TextoPolitica>,
    },
]

/** /privacidade: formal privacy policy (LGPD). It describes what the code does: when that changes, change the text and the date in content/politicas.ts. */
export default function PrivacidadePage() {
    usePageMeta(textos.paginas.privacidade.titulo, textos.paginas.privacidade.descricao)
    return (
        <PaginaPolitica
            id="privacidade"
            titulo="Política de Privacidade"
            atualizada={politicas.atualizada}
            secoes={secoes}
            abertura={(
                <>
                    <TextoPolitica>Esta Política de Privacidade descreve como a {razaoSocial} (“LEU”) trata os dados pessoais de quem utiliza o site {politicas.site} (“Site”), nos termos da <LinkExterno href={politicas.lgpd}>Lei nº&nbsp;13.709/2018</LinkExterno>, a Lei Geral de Proteção de Dados Pessoais (“LGPD”).</TextoPolitica>
                    <TextoPolitica>Quando o tratamento depender de consentimento, ele será solicitado de forma destacada, antes da coleta dos dados.</TextoPolitica>
                </>
            )}
        />
    )
}
