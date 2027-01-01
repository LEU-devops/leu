import { ondas, type Feito } from './ondas'

/** Makes the sounds away from the page (a worker, sons.ts), which never stops for them. First the ones that are heard first. */
const PRIMEIROS: readonly Feito[] = ['apito', 'peteleco', 'rolar', 'deslizar', 'toque', 'borda', 'botoes']

for (const som of new Set([...PRIMEIROS, ...(Object.keys(ondas) as Feito[])])) {
    const pontos = ondas[som]()
    self.postMessage({ som, pontos }, { transfer: [pontos.buffer] })
}
self.postMessage(null)
