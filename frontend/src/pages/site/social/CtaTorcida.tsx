import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { obterContatos } from '../../../services/leu'

const t = textos.social.cta

/** Red closing CTA. The group link comes from the backend. */
export default function CtaTorcida() {
    const contatos = useAsync(obterContatos, [])
    const grupo = contatos.dados?.grupoTorcida
    return (
        <section className="on-dark bg-leu-red py-(--section-y) text-leu-paper" aria-labelledby="cta-torcida-titulo">
            <div className="container-site flex flex-col items-center gap-7 text-center">
                <h2 id="cta-torcida-titulo">{t.titulo}</h2>
                {grupo ? (
                    <Button href={grupo} target="_blank" rel="noopener noreferrer" variante="branco">
                        {t.botao}
                        <span className="sr-only"> (abre em nova aba)</span>
                    </Button>
                ) : (
                    <Button variante="branco" disabled title="Link do grupo ainda não cadastrado">{t.botao}</Button>
                )}
            </div>
        </section>
    )
}
