import { useSyncExternalStore } from 'react'
import { useAvisoSaida } from '../../hooks/useAvisoSaida'
import { dispensarFalha, lerSalvamentos, ouvirSalvamentos } from '../../lib/salvamentos'
import { SMALL_BUTTON, SMALL_DANGER } from './estilos'

/** Fixo no pé da tela: "Salvando…" enquanto há mudanças na fila e um aviso para cada uma que foi desfeita. */
export default function AvisosSalvamento() {
    const { pendentes, falhas } = useSyncExternalStore(ouvirSalvamentos, lerSalvamentos)
    useAvisoSaida(pendentes > 0)

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-120 flex flex-col items-center gap-2 px-4">
            <div role="alert" className="flex w-full max-w-xl flex-col gap-2">
                {falhas.map((falha) => (
                    <div key={falha.id} className="pointer-events-auto flex flex-wrap items-center gap-x-2 gap-y-1 rounded-card-sm border border-leu-red bg-leu-red-soft px-4 py-2 text-sm font-medium text-leu-red-hover">
                        <span className="min-w-0 flex-1 basis-56">{falha.texto} A mudança foi desfeita.</span>
                        {falha.repetir ? (
                            <button type="button" className={SMALL_DANGER} onClick={() => { dispensarFalha(falha.id); falha.repetir?.() }}>
                                Tentar de novo
                            </button>
                        ) : null}
                        <button type="button" className={SMALL_BUTTON} onClick={() => dispensarFalha(falha.id)}>
                            Fechar
                        </button>
                    </div>
                ))}
            </div>
            {pendentes > 0 ? <p className="m-0 rounded-full bg-leu-black px-3.5 py-1.5 text-[13px] font-semibold text-white">Salvando…</p> : null}
        </div>
    )
}
