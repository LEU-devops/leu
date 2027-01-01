import { useMemo, useRef, useState, type PointerEvent as EventoDePonteiro } from 'react'
import { editionLabel } from '../../../contexts/edition'
import { cx } from '../../../lib/cx'
import { ERROR_BOX, INPUT_CLASS, PRIMARY_BUTTON, SECONDARY_BUTTON, SMALL_BUTTON, WARNING_BOX } from '../../copas/estilos'
import EditionSelect from '../../EditionSelect'
import Select from '../../Select'
import { abrirFonte, abrirImagem, ErroDeArquivo } from './arquivos'
import { CampoNumero, CampoTexto, Cor, Deslizante, EscolherArquivo, Grupo, Marcar, Opcoes, Pilula } from './Controles'
import type { Recursos, Slide } from './desenhar'
import {
    ESTILO_INICIAL, FONTES_DO_SITE, FORMATOS, LUGAR_PADRAO, MAIOR_LADO, MENOR_LADO, PALETAS, medidaDaArte, proporcaoDiferente,
    type Estilo, type Fonte, type Lugar, type Parte,
} from './estilo'
import { baixar, TIPOS, type TipoDeArquivo } from './exportar'
import { lugarDoFundo, medidaDaImagem, reduzir } from './fundo'
import Lamina from './Lamina'
import type { Dados } from './useDados'

const IMAGENS = 'image/png,image/jpeg,image/webp,image/avif'
const FONTES = '.ttf,.otf,.woff,.woff2'
/** The preview draws a smaller copy of the background, so the sliders stay smooth with big photos. */
const LADO_DA_PREVIA = 2400
/** Proportions that the Instagram feed shows whole. */
const FEED = { min: 3 / 4, max: 1.91 }

const limitar = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

interface Fundo {
    nome: string
    original: HTMLImageElement
    previa: HTMLCanvasElement
}

const PARTES: { valor: Parte; rotulo: string }[] = [
    { valor: 'fundo', rotulo: 'Fundo' },
    { valor: 'titulo', rotulo: 'Título' },
    { valor: 'chave', rotulo: 'Chave' },
    { valor: 'logo', rotulo: 'Logo' },
]
const CAMPO_DO_LUGAR = { titulo: 'lugarTitulo', chave: 'lugarChave', logo: 'lugarLogo' } as const

function PosicaoDaParte({ nome, lugar, onChange }: { nome: string; lugar: Lugar; onChange: (lugar: Lugar) => void }) {
    return (
        <fieldset className="m-0 min-w-0 space-y-2 border-0 p-0">
            <legend className="mb-1 flex w-full items-center justify-between p-0 font-bold">
                {nome}
                <button type="button" className={SMALL_BUTTON} onClick={() => onChange(LUGAR_PADRAO)}>Restaurar<span className="sr-only"> {nome}</span></button>
            </legend>
            <Deslizante rotulo="Tamanho" valor={lugar.tamanho} min={0.3} max={2} onChange={(tamanho) => onChange({ ...lugar, tamanho })} />
            <Deslizante rotulo="Horizontal" valor={lugar.x} min={-1} max={1} onChange={(x) => onChange({ ...lugar, x })} />
            <Deslizante rotulo="Vertical" valor={lugar.y} min={-1} max={1} onChange={(y) => onChange({ ...lugar, y })} />
        </fieldset>
    )
}

/** Builds the bracket posts of an edition: choices on one side, the finished image on the other. */
export default function Editor({ dados }: { dados: Dados }) {
    const [estilo, setEstilo] = useState<Estilo>(ESTILO_INICIAL)
    const [escolhidas, setEscolhidas] = useState<string[]>([])
    const [naPrevia, setNaPrevia] = useState<string | null>(null)
    const [parte, setParte] = useState<Parte>('chave')
    const [fundo, setFundo] = useState<Fundo | null>(null)
    const [logoPropria, setLogoPropria] = useState<HTMLImageElement | null>(null)
    const [fontes, setFontes] = useState<Fonte[]>(FONTES_DO_SITE)
    const [tipo, setTipo] = useState<TipoDeArquivo>('png')
    const [qualidade, setQualidade] = useState(0.92)
    const [baixando, setBaixando] = useState(false)
    const [erro, setErro] = useState<string | null>(null)

    /** Where the pointer was, while dragging the preview. */
    const ponteiro = useRef<{ x: number; y: number } | null>(null)

    const mudar = (mudancas: Partial<Estilo>) => setEstilo((atual) => ({ ...atual, ...mudancas }))

    // Another edition may not have the modalities picked before; there is always one on the screen.
    const codigos = useMemo(() => {
        const existentes = escolhidas.filter((codigo) => dados.partidas.has(codigo) && dados.modalidades.some((m) => m.code === codigo))
        return existentes.length > 0 ? existentes : [dados.modalidades[0].code]
    }, [escolhidas, dados])
    const nomeDaEdicao = editionLabel(dados.edition)
    const { titulos, subtitulo } = estilo
    const slides = useMemo(() => codigos.map((codigo): Slide => ({
        codigo,
        titulo: titulos[codigo] || dados.modalidades.find((m) => m.code === codigo)!.name,
        subtitulo: subtitulo ?? nomeDaEdicao,
        partidas: dados.partidas.get(codigo)!,
    })), [codigos, dados, titulos, subtitulo, nomeDaEdicao])
    const indice = Math.max(0, codigos.indexOf(naPrevia ?? ''))
    const atual = slides[indice]

    const partes = estilo.modo === 'carrossel' ? slides.length : 1
    const medidaFundo = useMemo(() => fundo && medidaDaImagem(fundo.original), [fundo])
    const arte = useMemo(() => medidaDaArte(estilo, medidaFundo, partes), [estilo, medidaFundo, partes])
    const area = { largura: arte.largura * partes, altura: arte.altura }
    const diferente = medidaFundo !== null && proporcaoDiferente(medidaFundo, arte, partes)
    const faltaEscolher = diferente && estilo.ajuste === null
    /** Same proportion: there is nothing to cut or scale. */
    const estiloDaArte = useMemo((): Estilo => ({ ...estilo, ajuste: diferente ? (estilo.ajuste ?? 'cortar') : 'cortar' }), [estilo, diferente])

    const recursos = useMemo((): Recursos => {
        const fonte = (nome: string) => fontes.find((f) => f.nome === nome) ?? fontes[0]
        return {
            fundo: fundo?.previa ?? null,
            escudos: dados.escudos,
            logo: { ...dados.logos, propria: logoPropria, nenhuma: null }[estilo.logo],
            fonteTitulo: fonte(estilo.fonteTitulo),
            fonteTexto: fonte(estilo.fonteTexto),
        }
    }, [fundo, dados, logoPropria, fontes, estilo.logo, estilo.fonteTitulo, estilo.fonteTexto])

    async function tentar(acao: () => Promise<void>, mensagem = 'Algo deu errado. Tente novamente.') {
        setErro(null)
        try {
            await acao()
        } catch (falha) {
            setErro(falha instanceof ErroDeArquivo ? falha.message : mensagem)
        }
    }

    const enviarFundo = (arquivo: File) => tentar(async () => {
        const original = await abrirImagem(arquivo)
        setFundo({ nome: arquivo.name, original, previa: reduzir(original, LADO_DA_PREVIA) })
        mudar({ formato: 'imagem', ajuste: null, zoom: 1, focoX: 0.5, focoY: 0.5 })
    })

    const enviarLogo = (arquivo: File) => tentar(async () => {
        setLogoPropria(await abrirImagem(arquivo))
        mudar({ logo: 'propria' })
    })

    const enviarFonte = (arquivo: File) => tentar(async () => {
        const fonte = await abrirFonte(arquivo)
        // The same file again replaces the one before.
        setFontes((antes) => [...antes.filter((f) => f.nome !== fonte.nome), fonte])
        mudar({ fonteTitulo: fonte.nome, fonteTexto: fonte.nome })
    })

    async function salvar(quais: number[]) {
        setBaixando(true)
        await tentar(
            () => baixar({ slides, quais, arte, partes, estilo: estiloDaArte, recursos: { ...recursos, fundo: fundo?.original ?? null }, tipo, qualidade }),
            'Não foi possível gerar as imagens. Tente uma medida menor ou menos modalidades de uma vez.',
        )
        setBaixando(false)
    }

    function alternar(codigo: string) {
        setEscolhidas(codigos.includes(codigo) ? codigos.filter((c) => c !== codigo) : [...codigos, codigo])
        if (!codigos.includes(codigo)) setNaPrevia(codigo)
    }

    function moverSlide(passo: 1 | -1) {
        const nova = [...codigos]
        ;[nova[indice], nova[indice + passo]] = [nova[indice + passo], nova[indice]]
        setNaPrevia(codigos[indice])
        setEscolhidas(nova)
    }

    /** `dx` and `dy` are fractions of one image. */
    function arrastar(dx: number, dy: number) {
        setEstilo((antes) => {
            if (parte !== 'fundo') {
                const campo = CAMPO_DO_LUGAR[parte]
                const lugar = antes[campo]
                return { ...antes, [campo]: { ...lugar, x: limitar(lugar.x + dx, -1, 1), y: limitar(lugar.y + dy, -1, 1) } }
            }
            if (!medidaFundo) return antes
            const { w, h } = lugarDoFundo(medidaFundo, area, { ...estiloDaArte, zoom: antes.zoom })
            const sobraX = area.largura - w
            const sobraY = area.altura - h
            return {
                ...antes,
                focoX: Math.abs(sobraX) < 1 ? antes.focoX : limitar(antes.focoX + (dx * arte.largura) / sobraX, 0, 1),
                focoY: Math.abs(sobraY) < 1 ? antes.focoY : limitar(antes.focoY + (dy * arte.altura) / sobraY, 0, 1),
            }
        })
    }

    function aoMover(e: EventoDePonteiro<HTMLDivElement>) {
        const antes = ponteiro.current
        if (!antes) return
        ponteiro.current = { x: e.clientX, y: e.clientY }
        const { width, height } = e.currentTarget.getBoundingClientRect()
        arrastar((e.clientX - antes.x) / width, (e.clientY - antes.y) / height)
    }

    const lugarFundo = medidaFundo && lugarDoFundo(medidaFundo, area, estiloDaArte)
    const ampliacao = medidaFundo && lugarFundo && estiloDaArte.ajuste !== 'esticar' ? lugarFundo.w / medidaFundo.largura : 1
    const razao = arte.largura / arte.altura
    const avisos = [
        ampliacao > 1.3 && `A imagem de fundo está sendo ampliada ${ampliacao.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} vezes e pode ficar borrada. Para este resultado, o ideal é uma imagem de pelo menos ${area.largura} × ${area.altura} px.`,
        (razao < FEED.min - 0.01 || razao > FEED.max + 0.01) && (estilo.modo === 'carrossel' || Math.abs(razao - 9 / 16) > 0.02)
            && 'O feed do Instagram corta imagens nesta proporção. Ele aceita de 3:4 (em pé) a 1,91:1 (deitada).',
        estilo.modo === 'carrossel' && slides.length < 2 && 'Escolha duas ou mais modalidades para montar o carrossel.',
    ].filter((a) => a !== false)

    const opcoesDeFonte = fontes.map((f) => ({ value: f.nome, label: f.nome }))

    return (
        <div className="mt-5 flex flex-col gap-4 leu-lg:grid leu-lg:grid-cols-[320px_minmax(0,1fr)] leu-lg:gap-8">
            {/* On phones the image stays on the screen while the choices scroll under it. */}
            <div className="contents leu-lg:sticky leu-lg:top-[calc(var(--menu-topo)+16px)] leu-lg:order-last leu-lg:block leu-lg:min-w-0 leu-lg:self-start">
                <div className="sticky top-(--menu-topo) z-10 -mx-(--gutter) bg-white px-(--gutter) py-2 leu-lg:static leu-lg:mx-0 leu-lg:p-0">
                    <div className="flex justify-center bg-leu-gray-100 p-2 leu-lg:p-4">
                        <div
                            className="flex max-w-full cursor-move touch-none"
                            onPointerDown={(e) => {
                                if (e.button !== 0) return
                                e.currentTarget.setPointerCapture(e.pointerId)
                                ponteiro.current = { x: e.clientX, y: e.clientY }
                            }}
                            onLostPointerCapture={() => { ponteiro.current = null }}
                            onPointerMove={aoMover}
                        >
                            <Lamina
                                slide={atual} arte={arte} indice={partes > 1 ? indice : 0} partes={partes} estilo={estiloDaArte} recursos={recursos} lado={1400}
                                rotulo={`Prévia do chaveamento de ${atual.titulo}`}
                                className="block max-h-[36svh] max-w-full leu-lg:max-h-[calc(100svh-330px)] leu-lg:min-h-72"
                            />
                        </div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="O que arrastar na prévia">
                        <span className="mr-1 hidden text-[13px] text-leu-gray-700 sm:inline">Arraste na prévia:</span>
                        {PARTES.map((p) => <Pilula key={p.valor} ativa={parte === p.valor} disabled={p.valor === 'fundo' ? !fundo : p.valor === 'logo' && !recursos.logo} onClick={() => setParte(p.valor)}>{p.rotulo}</Pilula>)}
                        <span className="ml-auto hidden text-[13px] text-leu-gray-700 tabular-nums sm:inline">{arte.largura} × {arte.altura} px</span>
                    </div>
                </div>

                {slides.length > 1 && (
                    <div className="min-w-0 leu-lg:mt-3">
                        <ul className={cx('m-0 flex list-none overflow-x-auto p-1', estilo.modo === 'carrossel' ? 'gap-0.5' : 'gap-2')} aria-label="Imagens montadas">
                            {slides.map((slide, i) => (
                                <li key={slide.codigo} className="shrink-0">
                                    <button type="button" aria-label={`Ver ${slide.titulo}`} aria-pressed={i === indice} onClick={() => setNaPrevia(slide.codigo)} className={cx('block cursor-pointer border-0 bg-transparent p-0', i === indice && 'outline-3 outline-leu-red')}>
                                        <Lamina slide={slide} arte={arte} indice={partes > 1 ? i : 0} partes={partes} estilo={estiloDaArte} recursos={recursos} lado={320} className="block h-24" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <div className="flex flex-wrap items-center gap-1">
                            <span className="text-[13px] text-leu-gray-700">{indice + 1} de {slides.length}: {atual.titulo}</span>
                            <button type="button" className={cx(SMALL_BUTTON, 'ml-auto')} disabled={indice === 0} onClick={() => moverSlide(-1)}>Mover para antes</button>
                            <button type="button" className={SMALL_BUTTON} disabled={indice === slides.length - 1} onClick={() => moverSlide(1)}>Mover para depois</button>
                        </div>
                    </div>
                )}
            </div>

            <div className="min-w-0">
                {erro && <p role="alert" className={cx(ERROR_BOX, 'mt-0 mb-4')}>{erro}</p>}

                <Grupo titulo="Modalidades" aberto>
                    <EditionSelect className="w-full" />
                    <Opcoes
                        rotulo="Tipo de post"
                        valor={estilo.modo}
                        opcoes={[{ valor: 'separados', rotulo: 'Imagens separadas' }, { valor: 'carrossel', rotulo: 'Carrossel' }]}
                        onChange={(modo) => mudar({ modo })}
                    />
                    {estilo.modo === 'carrossel' && <p className="m-0 text-[13px] text-leu-gray-700">Uma modalidade por slide. Envie uma imagem larga: ela é recortada em partes iguais e continua de um slide para o outro.</p>}
                    <div role="group" aria-label="Modalidades" className="flex flex-wrap gap-1.5">
                        {dados.modalidades.map((m) => <Pilula key={m.code} ativa={codigos.includes(m.code)} onClick={() => alternar(m.code)}>{m.name}</Pilula>)}
                    </div>
                    <div className="flex gap-1">
                        <button type="button" className={SMALL_BUTTON} onClick={() => setEscolhidas([...codigos, ...dados.modalidades.map((m) => m.code).filter((c) => !codigos.includes(c))])}>Escolher todas</button>
                        <button type="button" className={SMALL_BUTTON} disabled={codigos.length === 1} onClick={() => setEscolhidas([atual.codigo])}>Só a da prévia</button>
                    </div>
                    {dados.semChave.length > 0 && <p className="m-0 text-[13px] text-leu-gray-700">Ainda sem chaveamento: {dados.semChave.map((m) => m.name).join(', ')}.</p>}
                </Grupo>

                <Grupo titulo="Fundo e formato" aberto>
                    <div className="flex flex-wrap items-center gap-2">
                        <EscolherArquivo aceita={IMAGENS} onArquivo={enviarFundo}>{fundo ? 'Trocar imagem' : 'Enviar imagem de fundo'}</EscolherArquivo>
                        {fundo && (
                            <button
                                type="button"
                                className={SMALL_BUTTON}
                                onClick={() => {
                                    setFundo(null)
                                    if (estilo.formato === 'imagem') mudar({ formato: '4:5' })
                                    if (parte === 'fundo') setParte('chave')
                                }}
                            >
                                Remover
                            </button>
                        )}
                    </div>
                    {fundo && medidaFundo && <p className="m-0 text-[13px] break-all text-leu-gray-700">{fundo.nome} ({medidaFundo.largura} × {medidaFundo.altura} px)</p>}
                    <Opcoes
                        rotulo={estilo.modo === 'carrossel' ? 'Formato de cada slide' : 'Formato'}
                        valor={estilo.formato}
                        opcoes={FORMATOS.filter((f) => fundo || f.valor !== 'imagem').map((f) => (f.valor === 'imagem' && estilo.modo === 'carrossel' ? { ...f, rotulo: 'Imagem em partes iguais' } : f))}
                        onChange={(formato) => mudar(formato === 'livre' ? { formato, livre: arte } : { formato })}
                    />
                    {estilo.formato === 'livre' && (
                        <div className="flex gap-3">
                            <CampoNumero rotulo="Largura (px)" valor={estilo.livre.largura} min={MENOR_LADO} max={MAIOR_LADO} onChange={(largura) => mudar({ livre: { ...estilo.livre, largura } })} />
                            <CampoNumero rotulo="Altura (px)" valor={estilo.livre.altura} min={MENOR_LADO} max={MAIOR_LADO} onChange={(altura) => mudar({ livre: { ...estilo.livre, altura } })} />
                        </div>
                    )}
                    {diferente && (
                        <div className={cx('flex flex-col gap-3', faltaEscolher && WARNING_BOX)}>
                            {faltaEscolher && <p className="m-0">A imagem tem outra proporção. Escolha o que fazer com ela para poder baixar.</p>}
                            <Opcoes
                                rotulo="Ajuste da imagem"
                                valor={estilo.ajuste}
                                opcoes={[{ valor: 'cortar', rotulo: 'Cortar' }, { valor: 'caber', rotulo: 'Escalar até caber' }, { valor: 'esticar', rotulo: 'Esticar (deforma)' }]}
                                onChange={(ajuste) => mudar({ ajuste, zoom: 1, focoX: 0.5, focoY: 0.5 })}
                            />
                        </div>
                    )}
                    {fundo && estiloDaArte.ajuste === 'caber' && (
                        <Opcoes rotulo="Preencher as sobras com" valor={estilo.sobra} opcoes={[{ valor: 'desfoque', rotulo: 'A imagem desfocada' }, { valor: 'cor', rotulo: 'A cor de fundo' }]} onChange={(sobra) => mudar({ sobra })} />
                    )}
                    {fundo && estiloDaArte.ajuste !== 'esticar' && (
                        <>
                            <Deslizante rotulo="Zoom do fundo" valor={estilo.zoom} min={estiloDaArte.ajuste === 'caber' ? 0.3 : 1} max={4} onChange={(zoom) => mudar({ zoom })} />
                            <Deslizante disabled={!lugarFundo || Math.abs(area.largura - lugarFundo.w) < 1} rotulo="Fundo na horizontal" valor={estilo.focoX} min={0} max={1} onChange={(focoX) => mudar({ focoX })} />
                            <Deslizante disabled={!lugarFundo || Math.abs(area.altura - lugarFundo.h) < 1} rotulo="Fundo na vertical" valor={estilo.focoY} min={0} max={1} onChange={(focoY) => mudar({ focoY })} />
                        </>
                    )}
                    <Cor rotulo="Cor de fundo" valor={estilo.corFundo} onChange={(corFundo) => mudar({ corFundo })} />
                    {fundo && (
                        <>
                            <Cor rotulo="Cor da película sobre a imagem" valor={estilo.corPelicula} onChange={(corPelicula) => mudar({ corPelicula })} />
                            <Deslizante rotulo="Força da película" valor={estilo.pelicula} min={0} max={1} onChange={(pelicula) => mudar({ pelicula })} />
                        </>
                    )}
                </Grupo>

                <Grupo titulo="Textos e fontes">
                    <CampoTexto rotulo={`Título de ${dados.modalidades.find((m) => m.code === atual.codigo)!.name}`} valor={titulos[atual.codigo] ?? ''} sugestao={atual.titulo} onChange={(titulo) => mudar({ titulos: { ...titulos, [atual.codigo]: titulo } })} />
                    <label className="flex flex-col gap-1.5 text-sm font-bold">
                        Subtítulo de todas
                        <input type="text" maxLength={80} value={subtitulo ?? nomeDaEdicao} onChange={(e) => mudar({ subtitulo: e.target.value })} className={cx(INPUT_CLASS, 'w-full')} />
                    </label>
                    <Opcoes rotulo="Alinhamento" valor={estilo.alinhamento} opcoes={[{ valor: 'left', rotulo: 'Esquerda' }, { valor: 'center', rotulo: 'Centro' }, { valor: 'right', rotulo: 'Direita' }]} onChange={(alinhamento) => mudar({ alinhamento })} />
                    <Marcar rotulo="Título em maiúsculas" valor={estilo.maiusculas} onChange={(maiusculas) => mudar({ maiusculas })} />
                    <div>
                        <p className="mt-0 mb-1.5 text-sm font-bold">Fonte do título</p>
                        <Select value={estilo.fonteTitulo} options={opcoesDeFonte} onChange={(fonteTitulo) => mudar({ fonteTitulo })} />
                    </div>
                    <div>
                        <p className="mt-0 mb-1.5 text-sm font-bold">Fonte da chave</p>
                        <Select value={estilo.fonteTexto} options={opcoesDeFonte} onChange={(fonteTexto) => mudar({ fonteTexto })} />
                    </div>
                    <EscolherArquivo aceita={FONTES} onArquivo={enviarFonte}>Enviar fonte</EscolherArquivo>
                </Grupo>

                <Grupo titulo="Chave">
                    <Opcoes
                        rotulo="Desenho"
                        valor={estilo.desenho}
                        opcoes={[{ valor: 'auto', rotulo: 'Automático' }, { valor: 'vertical', rotulo: 'De cima e de baixo' }, { valor: 'lados', rotulo: 'Dos dois lados' }, { valor: 'lateral', rotulo: 'Da esquerda para a direita' }]}
                        onChange={(desenho) => mudar({ desenho })}
                    />
                    <div className="grid grid-cols-2">
                        <Marcar rotulo="Escudos" valor={estilo.escudos} onChange={(escudos) => mudar({ escudos })} />
                        <Marcar rotulo="Placares" valor={estilo.placares} onChange={(placares) => mudar({ placares })} />
                        <Marcar rotulo="Data e hora" valor={estilo.data} onChange={(data) => mudar({ data })} />
                        <Marcar rotulo="Local" valor={estilo.local} onChange={(local) => mudar({ local })} />
                        <Marcar rotulo="Nome das fases" valor={estilo.fases} onChange={(fases) => mudar({ fases })} />
                    </div>
                    <div>
                        <p className="mt-0 mb-1.5 text-sm font-bold">Destacar o caminho de</p>
                        <Select value={estilo.timeDestaque ?? 0} options={[{ value: 0, label: 'Ninguém' }, ...dados.times.map((t) => ({ value: t.id, label: t.nome }))]} onChange={(id) => mudar({ timeDestaque: id || null })} />
                    </div>
                </Grupo>

                <Grupo titulo="Cores">
                    <div role="group" aria-label="Combinações prontas" className="flex flex-wrap gap-1.5">
                        {PALETAS.map((p) => <Pilula key={p.nome} ativa={Object.entries(p.cores).every(([campo, cor]) => estilo[campo as keyof Estilo] === cor)} onClick={() => mudar(p.cores)}>{p.nome}</Pilula>)}
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                        <Cor rotulo="Título" valor={estilo.corTitulo} onChange={(corTitulo) => mudar({ corTitulo })} />
                        <Cor rotulo="Linhas" valor={estilo.corLinhas} onChange={(corLinhas) => mudar({ corLinhas })} />
                        <Cor rotulo="Caixas" valor={estilo.corCaixa} onChange={(corCaixa) => mudar({ corCaixa })} />
                        <Cor rotulo="Texto" valor={estilo.corTexto} onChange={(corTexto) => mudar({ corTexto })} />
                        <Cor rotulo="Destaque" valor={estilo.corDestaque} onChange={(corDestaque) => mudar({ corDestaque })} />
                        <Cor rotulo="Texto do destaque" valor={estilo.corTextoDestaque} onChange={(corTextoDestaque) => mudar({ corTextoDestaque })} />
                    </div>
                    <Deslizante rotulo="Opacidade das caixas" valor={estilo.opacidadeCaixa} min={0} max={1} onChange={(opacidadeCaixa) => mudar({ opacidadeCaixa })} />
                    <Deslizante rotulo="Cantos arredondados" valor={estilo.cantos} min={0} max={1} onChange={(cantos) => mudar({ cantos })} />
                </Grupo>

                <Grupo titulo="Logo">
                    <Opcoes
                        rotulo="Qual aparece"
                        valor={estilo.logo}
                        opcoes={[{ valor: 'branca', rotulo: 'LEU branca' }, { valor: 'preta', rotulo: 'LEU preta' }, ...(logoPropria ? [{ valor: 'propria' as const, rotulo: 'Enviada' }] : []), { valor: 'nenhuma', rotulo: 'Nenhuma' }]}
                        onChange={(logo) => {
                            mudar({ logo })
                            if (logo === 'nenhuma' && parte === 'logo') setParte('chave')
                        }}
                    />
                    <EscolherArquivo aceita={IMAGENS} onArquivo={enviarLogo}>Enviar outra logo</EscolherArquivo>
                </Grupo>

                <Grupo titulo="Posição e tamanho">
                    <PosicaoDaParte nome="Título" lugar={estilo.lugarTitulo} onChange={(lugarTitulo) => mudar({ lugarTitulo })} />
                    <PosicaoDaParte nome="Chave" lugar={estilo.lugarChave} onChange={(lugarChave) => mudar({ lugarChave })} />
                    {recursos.logo && <PosicaoDaParte nome="Logo" lugar={estilo.lugarLogo} onChange={(lugarLogo) => mudar({ lugarLogo })} />}
                </Grupo>

                <Grupo titulo="Baixar" aberto>
                    {avisos.map((aviso) => <p key={aviso} className={cx(WARNING_BOX, 'm-0')}>{aviso}</p>)}
                    <Opcoes rotulo="Tipo de arquivo" valor={tipo} opcoes={TIPOS} onChange={setTipo} />
                    {tipo !== 'png' && <Deslizante rotulo="Qualidade" valor={qualidade} min={0.5} max={1} onChange={setQualidade} />}
                    <div className="flex flex-wrap gap-2">
                        {slides.length > 1 && (
                            <button type="button" className={PRIMARY_BUTTON} disabled={baixando || faltaEscolher} onClick={() => salvar(slides.map((_, i) => i))}>
                                {baixando ? 'Gerando…' : `Baixar as ${slides.length} (ZIP)`}
                            </button>
                        )}
                        <button type="button" className={slides.length > 1 ? SECONDARY_BUTTON : PRIMARY_BUTTON} disabled={baixando || faltaEscolher} onClick={() => salvar([indice])}>
                            {slides.length > 1 ? 'Baixar só esta' : baixando ? 'Gerando…' : 'Baixar imagem'}
                        </button>
                    </div>
                    {faltaEscolher && <p className="m-0 text-[13px] text-leu-gray-700">Antes de baixar, escolha em "Fundo e formato" se a imagem deve ser cortada ou escalada.</p>}
                    <p className="m-0 text-[13px] text-leu-gray-700">As imagens e fontes enviadas ficam só no seu navegador e somem ao sair desta aba.</p>
                </Grupo>
            </div>
        </div>
    )
}
