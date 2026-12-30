/** How a Copa works, in three steps: a black line opens each one, with its number large and in red. */
export default function Passos({ passos }: { passos: { titulo: string; texto: string }[] }) {
    return (
        <ol className="m-0 grid list-none gap-x-8 gap-y-6 p-0 leu-md:grid-cols-3">
            {passos.map((p, i) => (
                <li key={p.titulo} className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-t-2 border-leu-black pt-4 leu-md:block">
                    <span className="num block text-[44px] leading-[0.8] font-extrabold text-leu-red leu-md:text-[56px]">{i + 1}</span>
                    <div>
                        <p className="m-0 text-[22px] leading-tight font-bold text-balance leu-md:mt-5">{p.titulo}</p>
                        <p className="m-0 mt-1.5 text-lg leading-snug text-leu-gray-700">{p.texto}</p>
                    </div>
                </li>
            ))}
        </ol>
    )
}
