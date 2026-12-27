import Button from './Button'

/** Button under a list that is shortened on small screens; it goes away once everything shows. */
export default function VerTodos({ controla, rotulo, onClick, className }: { controla: string; rotulo: string; onClick: () => void; className?: string }) {
    return (
        <div className={className}>
            <Button variante="contorno" larguraTotal aria-expanded={false} aria-controls={controla} onClick={onClick}>{rotulo}</Button>
        </div>
    )
}
