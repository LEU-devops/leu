/** Tailwind classes shared by the Copa pages, so their forms and messages match the rest of the site. */

/** Text inputs and native selects. Set the width where it is used. */
export const INPUT_CLASS =
    'box-border min-h-(--tap-min) rounded-xl border border-leu-gray-700 bg-white px-3 text-base font-normal text-leu-black placeholder:text-leu-gray-700/70 disabled:opacity-50 sm:text-[15px]'
/** Label above an input. */
export const FIELD_LABEL = 'flex min-w-0 flex-col gap-1.5 text-sm font-bold text-leu-black'

const PILL = 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 font-bold whitespace-nowrap transition-colors duration-160 ease-leu disabled:cursor-not-allowed disabled:opacity-50'
export const PRIMARY_BUTTON = `${PILL} min-h-(--tap-min) border-transparent bg-leu-red px-5 text-sm text-white hover:bg-leu-red-hover`
export const SECONDARY_BUTTON = `${PILL} min-h-(--tap-min) border-leu-black bg-transparent px-5 text-sm text-leu-black hover:bg-leu-black hover:text-white`
/** Compact actions inside lists and cards. */
export const SMALL_PRIMARY = `${PILL} min-h-9 border-transparent bg-leu-red px-3.5 text-[13px] text-white hover:bg-leu-red-hover`
export const SMALL_BUTTON = `${PILL} min-h-9 border-transparent bg-transparent px-3 text-[13px] text-leu-gray-700 hover:bg-leu-gray-100 hover:text-leu-black`
export const SMALL_DANGER = `${PILL} min-h-9 border-transparent bg-transparent px-3 text-[13px] text-leu-red hover:bg-leu-red-soft hover:text-leu-red-hover`

/** White block of the management page, and the titles of the blocks inside a modality. */
export const PANEL = 'rounded-card border border-leu-gray-200 bg-white p-5 sm:p-6'
export const PANEL_TITLE = 'm-0 font-display text-lg leading-[1.2] sm:text-xl'
/** Small uppercase heading inside a block. */
export const EYEBROW = 'm-0 text-label leading-[1.3] font-bold tracking-label text-leu-gray-700 uppercase'

export const ERROR_BOX = 'rounded-card-sm border border-leu-red/30 bg-leu-red-soft px-4 py-3 text-sm font-medium text-leu-red-hover'
export const WARNING_BOX = 'rounded-card-sm border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900'
export const EMPTY_BOX = 'rounded-card-sm border border-dashed border-leu-gray-400 px-4 py-8 text-center text-[15px] text-leu-gray-700'

/** Scrolling frame and cells of the wide tables. Sticky cells need a solid background. */
export const TABLE_FRAME = 'overflow-x-auto rounded-card border border-leu-gray-200 bg-white'
export const HEADER_CELL = 'px-2 py-2.5 text-xs font-bold uppercase tracking-[1px] text-leu-gray-700'
export const STICKY_COLUMN = 'sticky left-0 z-10 bg-white group-hover:bg-leu-gray-100'
