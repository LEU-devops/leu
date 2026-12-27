import TextoLongo from '../../../components/site/TextoLongo'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { obterContatos } from '../../../services/leu'

const t = textos.times.cta

/** Gray closing CTA. "Falar com Esportes" uses the Esportes contact; without one, the button opens the contact form. */
export default function CtaModalidade() {
    const contatos = useAsync(obterContatos, [])
    const esportes = contatos.dados?.esportes
    const destino = esportes ? (esportes.includes('@') && !esportes.startsWith('http') ? `mailto:${esportes}` : esportes) : undefined
    return (
        <section className="bg-leu-gray-100 py-(--section-y)" aria-labelledby="cta-modalidade-titulo">
            <div className="container-site flex flex-col items-start gap-6 leu-md:flex-row leu-md:items-center leu-md:justify-between leu-md:gap-12">
                <div>
                    <h2 id="cta-modalidade-titulo">{t.titulo}</h2>
                    <TextoLongo className="mt-3 max-w-[60ch] text-leu-gray-700">{t.texto}</TextoLongo>
                </div>
                {destino ? <Button href={destino} variante="preto">{t.botao}</Button> : <Button to="/contato?assunto=modalidade" variante="preto">{t.botaoContato}</Button>}
            </div>
        </section>
    )
}
