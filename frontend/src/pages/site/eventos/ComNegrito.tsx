/** Text from the data files where what is between ** ** shows in bold. */
export default function ComNegrito({ texto }: { texto: string }) {
    return <>{texto.split('**').map((parte, i) => (i % 2 ? <strong key={i} className="font-extrabold">{parte}</strong> : parte))}</>
}
