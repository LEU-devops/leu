import { useEffect, useState } from 'react'
import { useAuth } from '../../../auth/useAuth'
import { Button } from '../../../components/ui'
import { useAvisoSaida } from '../../../hooks/useAvisoSaida'
import { cx } from '../../../lib/cx'
import { deleteOrganizationImage, updateOrganizationIdentity, uploadOrganizationImage, uploadUrl } from '../../../services/organizations'
import type { IdentityImage, OrganizationIdentity } from '../../../types/organizations'
import { LIMITE_SOBRE_ATLETICA } from '../../../types/site'
import { buildGradient } from '../../../utils/gradient'
import CabecalhoGestao, { EscudoEntidade } from '../gestao/CabecalhoGestao'
import { Aviso, BarraPendente, Campo } from '../gestao/componentes'
import { campo } from '../gestao/estilos'
import { CampoAngulo, CampoCor, CampoImagem, CampoTexto, Dica, Secao } from './campos'
import Previa from './Previa'
import { codigoNoSite, mensagemErro, mudancasDe, previaDe, rascunhoDe, type Rascunho } from './rascunho'

/** Pending change of an image: a new file with its local URL, or its removal. */
type MudancaImagem = { arquivo: File; url: string } | 'remover' | null

/** A pending image. The local URL is freed when the file is replaced or the page closes. */
function useImagem(salva: string | null) {
    const [mudanca, setMudanca] = useState<MudancaImagem>(null)
    useEffect(() => () => {
        if (mudanca && mudanca !== 'remover') URL.revokeObjectURL(mudanca.url)
    }, [mudanca])

    const url = mudanca === null ? salva : mudanca === 'remover' ? null : mudanca.url
    return {
        mudanca,
        url,
        limpar: () => setMudanca(null),
        controles: {
            temImagem: url !== null,
            pendente: mudanca !== null,
            onEscolher: (arquivo: File) => setMudanca({ arquivo, url: URL.createObjectURL(arquivo) }),
            // Without a saved image, removing just drops the chosen file.
            onRemover: () => setMudanca(salva ? 'remover' : null),
            onDesfazer: () => setMudanca(null),
        },
    }
}

/** Draft of the entity: the preview follows it, and nothing is published until it is saved. */
export default function EditorEntidade({ inicial, voltar }: { inicial: OrganizationIdentity; voltar?: string }) {
    const { recarregar } = useAuth()
    const [entidade, setEntidade] = useState(inicial)
    const [rascunho, setRascunho] = useState(() => rascunhoDe(inicial))
    const logo = useImagem(entidade.logo_url)
    const banner = useImagem(entidade.banner_url)
    const [salvando, setSalvando] = useState(false)
    const [salvo, setSalvo] = useState(false)
    const [erro, setErro] = useState<string | null>(null)

    const mudancas = mudancasDe(entidade, rascunho)
    const total = Object.keys(mudancas).length + Number(logo.mudanca !== null) + Number(banner.mudanca !== null)
    useAvisoSaida(total > 0)

    const previa = { ...previaDe(entidade, rascunho), logo_url: logo.url }
    const ehLeu = entidade.kind === 'leu'
    const ehAtletica = entidade.kind === 'atletica'
    const endereco = codigoNoSite(previa).toLowerCase()
    const mudaEndereco = ehAtletica && endereco !== codigoNoSite(entidade).toLowerCase()

    function definir(mudanca: Partial<Rascunho>) {
        setRascunho((atual) => ({ ...atual, ...mudanca }))
    }
    /** Value and handler of a text field. */
    const texto = (nome: { [K in keyof Rascunho]: Rascunho[K] extends string ? K : never }[keyof Rascunho]) => ({
        valor: rascunho[nome],
        onMudar: (valor: string) => definir({ [nome]: valor }),
    })
    const { gradient: gradiente, accent_color: destaque } = rascunho

    function descartar() {
        setRascunho(rascunhoDe(entidade))
        logo.limpar()
        banner.limpar()
        setErro(null)
    }

    async function salvar() {
        setSalvando(true)
        setSalvo(false)
        setErro(null)
        let atual = entidade
        try {
            if (Object.keys(mudancas).length > 0) {
                atual = await updateOrganizationIdentity(entidade.id, mudancas)
                // Texts are saved from here on, even if an image fails.
                setRascunho(rascunhoDe(atual))
            }
            const imagens: [IdentityImage, typeof logo][] = [['logo', logo], ['banner', banner]]
            for (const [tipo, { mudanca, limpar }] of imagens) {
                if (mudanca === null) continue
                atual = mudanca === 'remover'
                    ? await deleteOrganizationImage(entidade.id, tipo)
                    : await uploadOrganizationImage(entidade.id, tipo, mudanca.arquivo)
                limpar()
            }
            setSalvo(true)
        } catch (e) {
            setErro(mensagemErro(e))
        } finally {
            setEntidade(atual)
            setSalvando(false)
        }
        recarregar() // the session carries the sigla of the person's atlética
    }

    return (
        <>
            <CabecalhoGestao titulo={`Editar ${entidade.short_name}`} detalhe={entidade.name} entidade={entidade} voltar={voltar} />
            <div className="min-h-[70vh] bg-leu-gray-100 py-5">
                <div className="container-site flex flex-col gap-5">
                    <div className="grid gap-5 leu-md:grid-cols-[1fr_300px] leu-md:items-start">
                        <div className="leu-md:sticky leu-md:top-[calc(var(--header-h)+20px)] leu-md:order-last">
                            <Previa entidade={previa} />
                        </div>

                        <fieldset disabled={salvando} className="m-0 flex min-w-0 flex-col gap-5 border-0 p-0">
                            <legend className="sr-only">Dados da entidade</legend>

                            <Secao titulo="Nome">
                                <CampoTexto rotulo="Sigla" className="uppercase" maxLength={20} disabled={ehLeu} dica={ehLeu ? 'A sigla da LEU é fixa.' : undefined} {...texto('short_name')} />
                                <CampoTexto rotulo="Nome completo" maxLength={200} {...texto('name')} />
                            </Secao>

                            <Secao titulo="Identidade visual">
                                <CampoImagem
                                    rotulo="Escudo"
                                    dica="De preferência PNG quadrado com fundo transparente, até 5 MB."
                                    previa={<span className="rounded-full border border-leu-gray-200"><EscudoEntidade entidade={previa} tamanho={88} /></span>}
                                    {...logo.controles}
                                />
                                <div className="flex flex-col gap-3">
                                    <div className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-4 sm:grid-cols-[auto_auto_auto] sm:justify-start sm:gap-x-8">
                                        <div className="size-32 rounded-xl sm:size-40" style={{ background: buildGradient(gradiente) }} aria-hidden="true" />
                                        <div className="flex min-w-0 flex-col gap-4">
                                            <CampoCor rotulo="Cor principal" valor={gradiente.from} onMudar={(from) => definir({ gradient: { ...gradiente, from } })} />
                                            <CampoCor rotulo="Segunda cor" valor={gradiente.to} onMudar={(to) => definir({ gradient: { ...gradiente, to } })} />
                                        </div>
                                        <div className="col-span-full justify-self-center sm:col-auto">
                                            <CampoAngulo rotulo="Ângulo" valor={gradiente.angle} onMudar={(angle) => definir({ gradient: { ...gradiente, angle } })} />
                                        </div>
                                    </div>
                                    <Dica>Para uma cor só, repita a mesma nas duas. O texto fica branco ou preto sozinho, conforme o contraste.</Dica>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="flex min-h-(--tap-min) items-center gap-2 text-sm font-bold">
                                        <input type="checkbox" className="size-5 accent-leu-red" checked={destaque !== null} onChange={(e) => definir({ accent_color: e.target.checked ? (entidade.accent_color ?? gradiente.from) : null })} />
                                        Usar cor de destaque
                                    </label>
                                    {destaque !== null && <CampoCor rotulo="Cor de destaque" valor={destaque} onMudar={(cor) => definir({ accent_color: cor })} />}
                                    <Dica>É a linha na base do card da entidade.</Dica>
                                </div>
                                <CampoImagem
                                    rotulo="Capa"
                                    dica="Imagem larga (ex.: 1600 × 400), até 5 MB. Fica guardada, mas ainda não aparece no site."
                                    previa={(
                                        <span className={cx('box-border flex h-20 w-48 items-center justify-center overflow-hidden rounded-xl bg-leu-gray-100 text-sm text-leu-gray-700', !banner.url && 'border border-dashed border-leu-gray-400')}>
                                            {banner.url ? <img src={banner.url.startsWith('blob:') ? banner.url : uploadUrl(banner.url)} alt="" className="size-full object-cover" /> : 'Sem capa'}
                                        </span>
                                    )}
                                    {...banner.controles}
                                />
                            </Secao>

                            <Secao titulo={ehAtletica ? 'Página no site' : 'Sobre'}>
                                <div className="flex flex-col gap-1.5">
                                    <Campo rotulo="Sobre">
                                        <textarea className={cx(campo, 'resize-y py-2.5 leading-normal')} rows={6} maxLength={LIMITE_SOBRE_ATLETICA} value={rascunho.about} onChange={(e) => definir({ about: e.target.value })} />
                                    </Campo>
                                    <Dica>{rascunho.about.length} de {LIMITE_SOBRE_ATLETICA} caracteres.{!ehAtletica && ' Este texto ainda não aparece no site.'}</Dica>
                                </div>
                                {ehAtletica && (
                                    <>
                                        <CampoTexto rotulo="Cursos" placeholder="Elétrica, Computação" dica="Separe por vírgula, sem “Engenharia”." {...texto('courses')} />
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <CampoTexto rotulo="Ano de fundação" type="number" inputMode="numeric" min={1900} max={new Date().getFullYear()} {...texto('founded_year')} />
                                            <CampoTexto
                                                rotulo="Código no site"
                                                className="uppercase"
                                                maxLength={12}
                                                placeholder={codigoNoSite({ ...previa, site_code: null })}
                                                dica={<>Endereço: <strong className="wrap-anywhere">/atleticas/{endereco}</strong></>}
                                                {...texto('site_code')}
                                            />
                                        </div>
                                        {mudaEndereco && <Aviso tom="erro">O endereço da página vai mudar, e os links antigos deixam de funcionar.</Aviso>}
                                    </>
                                )}
                            </Secao>

                            <Secao titulo="Redes e contato">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <CampoTexto rotulo="Instagram" placeholder="@usuario" maxLength={200} {...texto('instagram')} />
                                    <CampoTexto rotulo="E-mail de contato" type="email" maxLength={200} {...texto('contact_email')} />
                                    <CampoTexto rotulo="Site" type="url" placeholder="https://" maxLength={500} {...texto('website')} />
                                    <CampoTexto rotulo="Loja" type="url" placeholder="https://" maxLength={500} {...texto('store_url')} />
                                </div>
                                <Dica>{ehAtletica ? 'Por enquanto, só o Instagram aparece no site.' : 'Estes dados ainda não aparecem no site.'}</Dica>
                            </Secao>
                        </fieldset>
                    </div>

                    {erro && <Aviso tom="erro">{erro}</Aviso>}
                    {salvo && total === 0 && <Aviso>Mudanças salvas.</Aviso>}
                    {total > 0 && (
                        <BarraPendente texto={`${total} ${total === 1 ? 'mudança pendente' : 'mudanças pendentes'}`} ocupado={salvando} onDescartar={descartar}>
                            <Button tamanho="sm" disabled={salvando} onClick={() => void salvar()}>{salvando ? 'Salvando…' : 'Salvar mudanças'}</Button>
                        </BarraPendente>
                    )}
                </div>
            </div>
        </>
    )
}
