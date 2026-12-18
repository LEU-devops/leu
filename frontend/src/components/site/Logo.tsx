import { Link } from 'react-router-dom'
import styles from './Header.module.css'

/** LEU logo linking home. */
export default function Logo({ onClick }: { onClick?: () => void }) {
    return (
        <Link to="/" className={styles.logo} onClick={onClick}>
            <img src="/LEU/branco_transparente.png" width={64} height={64} alt="LEU, Liga das Engenharias da Unicamp: página inicial" />
        </Link>
    )
}
