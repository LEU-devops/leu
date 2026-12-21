import { Link } from 'react-router-dom'

/** LEU logo linking home. */
export default function Logo({ onClick, claro = false }: { onClick?: () => void; claro?: boolean }) {
    return (
        <Link to="/" className="inline-flex min-h-(--tap-min) shrink-0 items-center rounded-[10px]" onClick={onClick}>
            <img className="my-2 block h-[calc(var(--header-h)-16px)] w-auto" src={claro ? '/LEU/branco_transparente.webp' : '/LEU/preto_transparente.webp'} width={64} height={64} alt="LEU, Liga das Engenharias da Unicamp: página inicial" />
        </Link>
    )
}
