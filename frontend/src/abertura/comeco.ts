/**
 * The first code that a page with a cover runs, a few lines: it asks for the rest of the site only when the photo of the cover has
 * arrived, because on a slow connection the two would share it and the photo would come last. paginasCompartilhadas.ts writes the
 * files to ask for in `data-codigo`, the start of the site first.
 */

/** Longest wait for the photo, in ms: past it, they come together. */
const ESPERA = 2500

const [inicio, ...outros] = document.querySelector<HTMLElement>('[data-codigo]')!.dataset.codigo!.split(' ')
let pedido = false
let tocado: MutationObserver | undefined

function pedir() {
    if (pedido) return
    pedido = true
    for (const href of outros) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href }))
    void import(/* @vite-ignore */ inicio)
}

/**
 * Links to other pages already work without the site, but the menu button and the links down this same page do not: a touch on them
 * asks for the code at once, and is repeated as soon as the site is there.
 */
document.addEventListener('click', (e) => {
    const alvo = (e.target as Element).closest('#root header button, #root a[href^="#"]')
    if (!alvo || document.getElementById('conteudo')) return
    e.preventDefault()
    pedir()
    const qual = alvo instanceof HTMLAnchorElement ? `a[href="${alvo.getAttribute('href')}"]` : `button[aria-label="${alvo.getAttribute('aria-label')}"]`
    tocado ??= new MutationObserver(() => {
        if (!document.getElementById('conteudo')) return
        tocado?.disconnect()
        // After the page puts itself at the top.
        window.setTimeout(() => document.querySelector<HTMLElement>(`#root ${qual}`)?.click(), 100)
    })
    tocado.observe(document.getElementById('root')!, { childList: true })
})

// The covers of the other screens have an empty image in the place of the photo.
const foto = [...document.querySelectorAll<HTMLImageElement>('[data-abertura] img')].find((i) => i.fetchPriority === 'high' && !i.currentSrc.startsWith('data:'))
if (!foto || foto.complete) pedir()
else {
    foto.addEventListener('load', pedir)
    foto.addEventListener('error', pedir)
    window.setTimeout(pedir, ESPERA)
}

export {}
