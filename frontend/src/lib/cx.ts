import { extendTailwindMerge } from 'tailwind-merge'

/** tailwind-merge taught the LEU theme tokens (styles/tokens.css), so text-caption is a size, not a colour. */
const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            text: ['caption', 'label'],
            font: ['display', 'body'],
            radius: ['card', 'card-sm'],
            tracking: ['label'],
            ease: ['leu'],
            animate: ['brilho', 'abrir'],
        },
    },
})

/** Joins class names, skipping falsy values. Later Tailwind classes win over conflicting earlier ones. */
export function cx(...classes: (string | false | null | undefined)[]): string {
    return twMerge(classes)
}
