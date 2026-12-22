/**
 * Looping hover animations of the sport pops on /times: public/times/animacoes/<chave>.mp4 (muted, loop).
 * List here the keys (chaveEsporte of the modality, e.g. "basquete") that already have a file; the pop plays it
 * on hover. Sports not listed keep the symbol's own hover animation, so a missing file never causes a request.
 */
export const esportesComAnimacao: ReadonlySet<string> = new Set<string>()

export const urlAnimacao = (chave: string) => `/times/animacoes/${chave}.mp4`
