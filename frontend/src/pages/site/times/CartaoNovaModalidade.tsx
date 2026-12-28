import TextoLongo from '../../../components/site/TextoLongo'
import { Button } from '../../../components/ui'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { cx } from '../../../lib/cx'
import { obterContatos } from '../../../services/leu'

const t = textos.times.cta

/** Cells left in the last row of the grid of sports, for each number of columns: 2 and 3 (sm). */
const sobra2 = ['col-span-2', 'col-span-1']
const sobra3 = ['sm:col-span-3', 'sm:col-span-2', 'sm:col-span-1']

/**
 * Last card of the grid, in the place that is left in its last row, so that no sport is alone there: the call to who misses a
 * sport. "Falar com Esportes" uses the Esportes contact; without one, the button opens the contact form. In a narrow card, only the question and the button.
 */
export default function CartaoNovaModalidade({ esportes }: { esportes: number }) {
    const contato = useAsync(obterContatos, []).dados?.esportes
    const destino = contato ? (contato.includes('@') && !contato.startsWith('http') ? `mailto:${contato}` : contato) : undefined
    const botao = 'mt-auto w-fit max-w-full @max-[260px]:min-h-11 @max-[260px]:w-full @max-[260px]:px-2 @max-[260px]:py-2 @max-[260px]:text-sm'
    return (
        <li className={cx('@container', sobra2[esportes % 2], sobra3[esportes % 3])}>
            <section aria-labelledby="nova-modalidade" className="flex h-full flex-col gap-3 rounded-xl bg-leu-gray-100 p-3 @min-[260px]:gap-4 @min-[260px]:p-6 leu-md:@min-[520px]:p-8">
                <h2 id="nova-modalidade" className="text-[length:20px] text-balance @min-[260px]:text-[length:28px] @min-[520px]:text-[length:36px]">{t.titulo}</h2>
                <TextoLongo className="max-w-[60ch] text-leu-gray-700 @max-[380px]:hidden">{t.texto}</TextoLongo>
                {destino ? <Button href={destino} variante="preto" className={botao}>{t.botao}</Button> : <Button to="/contato?assunto=modalidade" variante="preto" className={botao}>{t.botaoContato}</Button>}
            </section>
        </li>
    )
}
