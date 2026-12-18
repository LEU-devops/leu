import { Button, Esqueleto } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { formatarPreco } from '../../../lib/formato'
import { obterClubLeu } from '../../../services/leu'

const t = textos.parceiros.clubLeu

/** Black Club LEU band with an illustrative membership card. Target of "Seja Club LEU" in the header. */
export default function FaixaClubLeu() {
    const club = useAsync(obterClubLeu, [])
    return (
        <section id="club-leu" className="on-dark bg-leu-black py-(--section-y) text-white" aria-labelledby="club-titulo">
            <div className="container-site grid items-center gap-10 leu-md:grid-cols-[auto_1fr] leu-md:gap-16">
                <div className="relative box-border flex aspect-[1.586] w-[min(100%,340px)] -rotate-4 flex-col justify-end gap-1 rounded-card bg-linear-135 from-leu-red to-leu-red-hover p-6 shadow-[0_20px_40px_rgb(0_0_0/0.4)]" aria-hidden="true">
                    <span className="absolute top-5 left-6 font-display text-[28px]">LEU</span>
                    <span className="absolute top-[26px] right-6 text-xs font-bold tracking-label uppercase">Club LEU</span>
                    <span className="font-display text-[22px]">[Apelido]</span>
                    <span className="text-caption opacity-90">Eng. [Curso] · Sócio [ANO]</span>
                </div>
                <div>
                    <h2 id="club-titulo">{t.titulo}</h2>
                    <p className="mt-4 mb-7 max-w-[56ch] text-leu-gray-400">{t.texto}</p>
                    {club.status === 'carregando' ? (
                        <Esqueleto largura={240} altura={44} sobreEscuro />
                    ) : (
                        <Button to={rotasConta.criarConta}>
                            {t.botao(formatarPreco(club.dados?.preco))}
                            {club.dados?.periodo && <span className="font-medium"> {club.dados.periodo}</span>}
                        </Button>
                    )}
                </div>
            </div>
        </section>
    )
}
