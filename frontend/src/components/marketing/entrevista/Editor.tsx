import { useEffect, useMemo, useRef, useState } from 'react'
import { editionLabel } from '../../../contexts/edition'
import { cx } from '../../../lib/cx'
import type { ScheduledMatch } from '../../../types/competition'
import type { OrganizationHierarchy } from '../../../types/organizations'
import { buildGradient, DEFAULT_GRADIENT, parseGradient } from '../../../utils/gradient'
import { logoPath } from '../../bracket/logos'
import { ERROR_BOX, INPUT_CLASS, PRIMARY_BUTTON, SECONDARY_BUTTON, SMALL_BUTTON, WARNING_BOX } from '../../copas/estilos'
import EditionSelect from '../../EditionSelect'
import Select from '../../Select'
import { ErroDeArquivo } from '../chaveamento/arquivos'
import { CampoTexto, Deslizante, EscolherArquivo, Grupo, Marcar, Opcoes, Pilula, PosicaoDaParte } from '../chaveamento/Controles'
import { nomeDeArquivo, salvar } from '../chaveamento/exportar'
import type { Dados } from '../chaveamento/useDados'
import { lugarDoQuadro, type Conteudo } from './desenhar'
import { ehVertical, ESTILO_INICIAL, medidaDoVideo, MENOR_PRESENCA, MODELOS, ROTULOS, type Estilo, type Presenca } from './estilo'
import Previa from './Previa'
import { formatarTempo } from './tempo'
import { abrirVideo, gerarVideo, type Video } from './video'

const FASES: Record<ScheduledMatch['stage'], string> = { r16: 'Oitavas', qf: 'Quartas', sf: 'Semifinal', final: 'Final' }
const dia = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
/** The shortest video that can be saved, in seconds. */
const MENOR_CORTE = 1

const limitar = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

type Placar = [string, string]

/** The result on the site; empty while there is none. */
function placarDoSite(jogo: ScheduledMatch): Placar {
    const lado = (pontos: string | null, id: number | null) => pontos ?? (jogo.walkover && jogo.winner_id !== id ? 'W.O.' : '')
    const placar: Placar = [lado(jogo.score_a, jogo.team_a_id), lado(jogo.score_b, jogo.team_b_id)]
    // In a W.O. without a score, the winner has nothing to show either.
    return placar.map((pontos) => pontos || (placar.includes('W.O.') ? '–' : '')) as Placar
}

function descreverJogo(jogo: ScheduledMatch): string {
    const data = jogo.scheduled_at ? `, ${dia.format(new Date(jogo.scheduled_at))}` : ''
    return `${jogo.team_a_name} x ${jogo.team_b_name} (${FASES[jogo.stage]}${data})`
}

/** A moment of the video: by the slider or by where the preview is. */
function Momento({ rotulo, valor, min, max, onChange, momentoAtual }: { rotulo: string; valor: number; min: number; max: number; onChange: (valor: number) => void; momentoAtual: () => number }) {
    return (
        <div>
            <label className="block text-sm font-bold">
                <span className="flex justify-between">
                    {rotulo}
                    <span className="font-normal text-leu-gray-700 tabular-nums">{formatarTempo(valor)}</span>
                </span>
                <input type="range" min={min} max={max} step={0.1} value={valor} aria-valuetext={formatarTempo(valor)} onChange={(e) => onChange(limitar(Number(e.target.value), min, max))} className="mt-1 h-8 w-full cursor-pointer accent-leu-red" />
            </label>
            <button type="button" className={cx(SMALL_BUTTON, '-ml-3')} onClick={() => onChange(limitar(momentoAtual(), min, max))}>Usar o momento da prévia<span className="sr-only"> em {rotulo}</span></button>
        </div>
    )
}

/** Puts the strip with the athlete, the atlética and the score over an interview video. */
export default function Editor({ dados, entidades }: { dados: Dados; entidades: OrganizationHierarchy[] }) {
    const [estilo, setEstilo] = useState<Estilo>(ESTILO_INICIAL)
    const [video, setVideo] = useState<Video | null>(null)
    const [modalidade, setModalidade] = useState<string | null>(null)
    const [jogoId, setJogoId] = useState<number | null>(null)
    /** The athlete's atlética. */
    const [timeId, setTimeId] = useState<number | null>(null)
    /** Scores typed here, by match. They never go to the site. */
    const [placares, setPlacares] = useState<Record<number, Placar>>({})
    const [guia, setGuia] = useState(false)
    const [progresso, setProgresso] = useState<number | null>(null)
    const [abrindo, setAbrindo] = useState(false)
    const [erro, setErro] = useState<string | null>(null)
    const [aviso, setAviso] = useState<string | null>(null)
    const filme = useRef<HTMLVideoElement>(null)
    const trabalho = useRef<AbortController | null>(null)

    const mudar = (mudancas: Partial<Estilo>) => setEstilo((atual) => ({ ...atual, ...mudancas }))

    useEffect(() => () => trabalho.current?.abort(), [])
    useEffect(() => () => { if (video) URL.revokeObjectURL(video.endereco) }, [video])

    // --- Match ---
    const { modalidades, codigo, jogos, jogo } = useMemo(() => {
        // Only the matches with both teams known.
        const jogosDe = (code: string) => dados.partidas.get(code)!.filter((j) => j.team_a_id !== null && j.team_b_id !== null)
        const modalidades = dados.modalidades.filter((m) => jogosDe(m.code).length > 0)
        // Another edition may not have what was picked before; there is always a match on the screen.
        const codigo = (modalidades.find((m) => m.code === modalidade) ?? modalidades[0]).code
        const jogos = jogosDe(codigo)
        return { modalidades, codigo, jogos, jogo: jogos.find((j) => j.id === jogoId) ?? jogos[0] }
    }, [dados, modalidade, jogoId])
    const destaque = jogo.team_b_id === timeId ? 1 : 0
    const placar = useMemo(() => placares[jogo.id] ?? placarDoSite(jogo), [placares, jogo])
    const [pontosA, pontosB] = placar
    const rotulo = estilo.rotulo ?? (jogo.status === 'finished' ? 'fim' : 'nenhum')

    const conteudo = useMemo((): Conteudo => {
        const time = (nome: string, pontos: string) => ({ nome, escudo: dados.escudos.get(logoPath(nome) ?? '') ?? null, placar: pontos.trim() })
        const entidade = entidades.find((e) => e.id === (destaque === 0 ? jogo.team_a_id : jogo.team_b_id))
        const gradiente = entidade?.gradient ?? buildGradient(DEFAULT_GRADIENT)
        return {
            atleta: (estilo.atleta.trim() || 'Nome do atleta').toLocaleUpperCase('pt-BR'),
            apoio: estilo.apoio.trim(),
            times: [time(jogo.team_a_name!, pontosA), time(jogo.team_b_name!, pontosB)],
            destaque,
            placar: estilo.placar ? { rotulo: rotulo === 'nenhum' ? null : ROTULOS.find((r) => r.valor === rotulo)!.rotulo, aoVivo: rotulo === 'vivo' } : null,
            detalhes: [estilo.modalidade && jogo.modality_name, estilo.fase && FASES[jogo.stage], estilo.copa && editionLabel(dados.edition)].filter(Boolean).join(' · '),
            gradiente,
            corDeApoio: entidade?.accent_color ?? parseGradient(gradiente).to,
            logo: estilo.logo === 'nenhuma' ? null : dados.logos[estilo.logo],
        }
    }, [dados, entidades, jogo, destaque, pontosA, pontosB, rotulo, estilo])

    // --- Video ---
    const arte = useMemo(() => medidaDoVideo(estilo.formato, video?.medida ?? null), [estilo.formato, video])
    const sobra = video && lugarDoQuadro(video.medida, arte, 0)
    const cortado = sobra !== null && (sobra.w - arte.largura > 2 || sobra.h - arte.altura > 2)
    const deitado = video !== null && estilo.formato === '9:16' && video.medida.largura > video.medida.altura
    const gerando = progresso !== null

    const momentoAtual = () => filme.current?.currentTime ?? 0
    const procurar = (segundos: number) => { if (filme.current) filme.current.currentTime = segundos }
    const irPara = (segundos: number) => {
        filme.current?.pause()
        procurar(segundos)
    }

    async function enviarVideo(arquivo: File) {
        setErro(null)
        setAviso(null)
        setAbrindo(true)
        try {
            const novo = await abrirVideo(arquivo)
            setVideo(novo)
            mudar({ foco: 0.5, inicio: 0, fim: novo.duracao, entrada: 0, saida: Math.min(8, novo.duracao), ...(novo.duracao < MENOR_PRESENCA ? { presenca: 'sempre' as const } : {}) })
        } catch (falha) {
            setErro(falha instanceof ErroDeArquivo ? falha.message : 'Não foi possível abrir este vídeo. Tente novamente.')
        }
        setAbrindo(false)
    }

    async function baixar() {
        if (!video) return
        filme.current?.pause()
        const controle = new AbortController()
        trabalho.current = controle
        setErro(null)
        setAviso(null)
        setProgresso(0)
        try {
            const { blob, semAudio } = await gerarVideo({ video, arte, estilo, conteudo, sinal: controle.signal, aoAvancar: setProgresso })
            if (!controle.signal.aborted) {
                salvar(blob, `entrevista-${nomeDeArquivo(estilo.atleta || `${jogo.team_a_name} x ${jogo.team_b_name}`)}.mp4`)
                if (semAudio) setAviso('O vídeo foi salvo sem som: este navegador não consegue ler o áudio do arquivo enviado. Tente em outro navegador ou com um arquivo MP4.')
            }
        } catch (falha) {
            if (!controle.signal.aborted) setErro(falha instanceof ErroDeArquivo ? falha.message : 'Não foi possível gerar o vídeo. Tente um trecho menor ou use o computador.')
        }
        trabalho.current = null
        setProgresso(null)
    }

    const mudarPlacar = (lado: 0 | 1, pontos: string) => setPlacares((antes) => ({ ...antes, [jogo.id]: lado === 0 ? [pontos, placar[1]] : [placar[0], pontos] }))
    const comecoDaFaixa = Math.max(estilo.entrada, estilo.inicio)

    return (
        <div className="mt-5 flex flex-col gap-4 leu-lg:grid leu-lg:grid-cols-[320px_minmax(0,1fr)] leu-lg:gap-8">
            {/* On phones the video stays on the screen while the choices scroll under it. */}
            <div className="sticky top-(--menu-topo) z-10 -mx-(--gutter) bg-white px-(--gutter) py-2 leu-lg:top-[calc(var(--menu-topo)+16px)] leu-lg:order-last leu-lg:mx-0 leu-lg:min-w-0 leu-lg:self-start leu-lg:p-0">
                <Previa
                    video={video} elemento={filme} arte={arte} conteudo={conteudo} estilo={estilo} guia={guia}
                    rotulo={`Prévia da entrevista de ${conteudo.atleta}`}
                    onProcurar={procurar}
                    onArrastar={(dx, dy) => setEstilo((antes) => ({ ...antes, lugar: { ...antes.lugar, x: limitar(antes.lugar.x + dx, -1, 1), y: limitar(antes.lugar.y + dy, -1, 1) } }))}
                />
                <p className="mt-1.5 mb-0 hidden max-w-none justify-between text-[13px] text-leu-gray-700 sm:flex">
                    Arraste na prévia para mover a faixa.
                    <span className="tabular-nums">{arte.largura} × {arte.altura} px</span>
                </p>
            </div>

            <div className="min-w-0">
                {erro && <p role="alert" className={cx(ERROR_BOX, 'mt-0 mb-4')}>{erro}</p>}

                <Grupo titulo="Vídeo" aberto>
                    <div>
                        <EscolherArquivo aceita="video/*" onArquivo={enviarVideo}>{abrindo ? 'Abrindo…' : video ? 'Trocar vídeo' : 'Enviar vídeo'}</EscolherArquivo>
                    </div>
                    {video && <p className="m-0 text-[13px] break-all text-leu-gray-700">{video.arquivo.name} ({video.medida.largura} × {video.medida.altura} px, {formatarTempo(video.duracao)})</p>}
                    <Opcoes rotulo="Formato" valor={estilo.formato} opcoes={[{ valor: '9:16', rotulo: 'Reels e Stories 9:16' }, { valor: 'original', rotulo: 'Igual ao do vídeo' }]} onChange={(formato) => mudar({ formato })} />
                    {deitado && <p className={cx(WARNING_BOX, 'm-0')}>O vídeo foi gravado deitado: em 9:16, só uma parte dele aparece. Escolha qual no controle abaixo.</p>}
                    {cortado && <Deslizante rotulo="Parte do vídeo que aparece" valor={estilo.foco} min={0} max={1} onChange={(foco) => mudar({ foco })} />}
                    {video && video.duracao > MENOR_CORTE && (
                        <>
                            <Momento rotulo="Começar em" valor={estilo.inicio} min={0} max={estilo.fim - MENOR_CORTE} momentoAtual={momentoAtual} onChange={(inicio) => { mudar({ inicio }); irPara(inicio) }} />
                            <Momento rotulo="Terminar em" valor={estilo.fim} min={estilo.inicio + MENOR_CORTE} max={video.duracao} momentoAtual={momentoAtual} onChange={(fim) => { mudar({ fim }); irPara(fim) }} />
                        </>
                    )}
                </Grupo>

                <Grupo titulo="Jogo" aberto>
                    <EditionSelect className="w-full" />
                    <div>
                        <p className="mt-0 mb-1.5 text-sm font-bold">Modalidade</p>
                        <Select value={codigo} options={modalidades.map((m) => ({ value: m.code, label: m.name }))} onChange={setModalidade} />
                    </div>
                    <div>
                        <p className="mt-0 mb-1.5 text-sm font-bold">Partida</p>
                        <Select value={jogo.id} options={jogos.map((j) => ({ value: j.id, label: descreverJogo(j) }))} onChange={setJogoId} />
                    </div>
                    <Opcoes
                        rotulo="Atlética do entrevistado"
                        valor={String(destaque)}
                        opcoes={[{ valor: '0', rotulo: jogo.team_a_name! }, { valor: '1', rotulo: jogo.team_b_name! }]}
                        onChange={(lado) => setTimeId(lado === '0' ? jogo.team_a_id : jogo.team_b_id)}
                    />
                </Grupo>

                <Grupo titulo="Entrevistado" aberto>
                    <CampoTexto rotulo="Nome" valor={estilo.atleta} sugestao="Nome do atleta" onChange={(atleta) => mudar({ atleta })} />
                    <CampoTexto rotulo="Linha de apoio (opcional)" valor={estilo.apoio} sugestao="Ex.: Camisa 10, Técnica" onChange={(apoio) => mudar({ apoio })} />
                </Grupo>

                <Grupo titulo="Placar" aberto>
                    <Marcar rotulo="Mostrar o placar" valor={estilo.placar} onChange={(mostrar) => mudar({ placar: mostrar })} />
                    {estilo.placar && (
                        <>
                            <div className="flex gap-3">
                                {([0, 1] as const).map((lado) => (
                                    <label key={lado} className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm font-bold">
                                        {lado === 0 ? jogo.team_a_name : jogo.team_b_name}
                                        <input type="text" maxLength={10} autoComplete="off" value={placar[lado]} onChange={(e) => mudarPlacar(lado, e.target.value)} className={cx(INPUT_CLASS, 'w-full')} />
                                    </label>
                                ))}
                            </div>
                            <p className="m-0 text-[13px] text-leu-gray-700">
                                {placares[jogo.id] ? 'Placar digitado aqui. Vale só para este vídeo e não muda o jogo no site.' : pontosA || pontosB ? 'Placar do site. Se mudar aqui, vale só para este vídeo.' : 'O site ainda não tem o placar deste jogo. Digite os dois lados; sem eles, aparecem só as atléticas.'}
                            </p>
                            {placares[jogo.id] && (
                                <div>
                                    <button type="button" className={cx(SMALL_BUTTON, '-ml-3')} onClick={() => setPlacares((antes) => Object.fromEntries(Object.entries(antes).filter(([id]) => Number(id) !== jogo.id)))}>Voltar ao do site</button>
                                </div>
                            )}
                            <Opcoes rotulo="Ao lado do placar" valor={rotulo} opcoes={ROTULOS} onChange={(novo) => mudar({ rotulo: novo })} />
                        </>
                    )}
                </Grupo>

                <Grupo titulo="Visual da faixa" aberto>
                    <Opcoes rotulo="Modelo" valor={estilo.modelo} opcoes={MODELOS} onChange={(modelo) => mudar({ modelo })} />
                    <div className="grid grid-cols-2">
                        <Marcar rotulo="Modalidade" valor={estilo.modalidade} onChange={(mostrar) => mudar({ modalidade: mostrar })} />
                        <Marcar rotulo="Fase" valor={estilo.fase} onChange={(fase) => mudar({ fase })} />
                        <Marcar rotulo="Nome da copa" valor={estilo.copa} onChange={(copa) => mudar({ copa })} />
                    </div>
                    <p className="m-0 text-[13px] text-leu-gray-700">As cores são as da atlética do entrevistado.</p>
                </Grupo>

                <Grupo titulo="Entrada e saída">
                    {!video && <p className="m-0 text-[13px] text-leu-gray-700">Envie o vídeo para a faixa poder entrar e sair com efeito.</p>}
                    <div role="group" aria-label="Quando a faixa aparece" className="flex flex-wrap gap-1.5">
                        {([['sempre', 'O vídeo todo'], ['fica', 'Entra e fica'], ['sai', 'Entra e sai']] as [Presenca, string][]).map(([valor, texto]) => (
                            <Pilula key={valor} ativa={estilo.presenca === valor} disabled={valor !== 'sempre' && (!video || video.duracao < MENOR_PRESENCA)} onClick={() => mudar({ presenca: valor })}>{texto}</Pilula>
                        ))}
                    </div>
                    {video && estilo.presenca !== 'sempre' && (
                        <>
                            <Momento rotulo="Entra em" valor={comecoDaFaixa} min={estilo.inicio} max={Math.max(estilo.inicio, estilo.fim - MENOR_PRESENCA)} momentoAtual={momentoAtual} onChange={(entrada) => mudar({ entrada, saida: Math.max(estilo.saida, entrada + MENOR_PRESENCA) })} />
                            {estilo.presenca === 'sai' && <Momento rotulo="Sai em" valor={limitar(estilo.saida, comecoDaFaixa + MENOR_PRESENCA, Math.max(comecoDaFaixa + MENOR_PRESENCA, estilo.fim))} min={comecoDaFaixa + MENOR_PRESENCA} max={Math.max(comecoDaFaixa + MENOR_PRESENCA, estilo.fim)} momentoAtual={momentoAtual} onChange={(saida) => mudar({ saida })} />}
                            <div>
                                <button type="button" className={SECONDARY_BUTTON} onClick={() => { irPara(Math.max(estilo.inicio, comecoDaFaixa - 0.3)); void filme.current?.play().catch(() => {}) }}>Ver o efeito</button>
                            </div>
                        </>
                    )}
                </Grupo>

                <Grupo titulo="Logo da LEU">
                    <Opcoes rotulo="Qual aparece" valor={estilo.logo} opcoes={[{ valor: 'branca', rotulo: 'Branca' }, { valor: 'preta', rotulo: 'Preta' }, { valor: 'nenhuma', rotulo: 'Nenhuma' }]} onChange={(logo) => mudar({ logo })} />
                    {estilo.logo !== 'nenhuma' && <Opcoes rotulo="Canto" valor={estilo.ladoDaLogo} opcoes={[{ valor: 'left', rotulo: 'Esquerda' }, { valor: 'right', rotulo: 'Direita' }]} onChange={(ladoDaLogo) => mudar({ ladoDaLogo })} />}
                </Grupo>

                <Grupo titulo="Posição e tamanho">
                    <PosicaoDaParte nome="Faixa" lugar={estilo.lugar} onChange={(lugar) => mudar({ lugar })} />
                    {ehVertical(arte) && <Marcar rotulo="Ver o que o Instagram cobre" valor={guia} onChange={setGuia} />}
                    {guia && ehVertical(arte) && <p className="m-0 text-[13px] text-leu-gray-700">As áreas em vermelho costumam ficar atrás dos botões e da legenda. Elas não saem no vídeo.</p>}
                </Grupo>

                <Grupo titulo="Baixar" aberto>
                    {aviso && <p role="status" className={cx(WARNING_BOX, 'm-0')}>{aviso}</p>}
                    {estilo.atleta.trim() === '' && <p className={cx(WARNING_BOX, 'm-0')}>Falta o nome do entrevistado.</p>}
                    <div className="flex flex-wrap gap-2">
                        <button type="button" className={PRIMARY_BUTTON} disabled={!video || gerando || estilo.atleta.trim() === ''} onClick={baixar}>
                            {gerando ? `Gerando… ${Math.round(progresso * 100)}%` : 'Baixar vídeo'}
                        </button>
                        {gerando && <button type="button" className={SECONDARY_BUTTON} onClick={() => trabalho.current?.abort()}>Cancelar</button>}
                    </div>
                    {gerando && <progress value={progresso} aria-label="Progresso do vídeo" className="h-2 w-full accent-leu-red" />}
                    <p className="m-0 text-[13px] text-leu-gray-700">O vídeo fica só no seu navegador e some ao sair desta aba. Deixe a aba aberta até terminar de gerar.</p>
                </Grupo>
            </div>
        </div>
    )
}
