import { useParams } from 'react-router-dom'
import { Button, EstadoAsync } from '../../../components/ui'
import { rotasConta } from '../../../config/navegacao'
import { textos } from '../../../content/textos'
import { useAsync } from '../../../hooks/useAsync'
import { usePageMeta } from '../../../hooks/usePageMeta'
import { getEditableOrganizations } from '../../../services/organizations'
import EditorEntidade from './EditorEntidade'

/** Name, visual identity and site texts of one entity. */
export default function EntidadePage() {
    const id = Number(useParams().id)
    const entidades = useAsync(getEditableOrganizations, [])
    const entidade = entidades.dados?.find((item) => item.id === id)
    usePageMeta(entidade ? `Editar ${entidade.short_name}` : textos.paginas.entidade.titulo, textos.paginas.entidade.descricao)

    return (
        <EstadoAsync estado={entidades} mensagemVazio="Você não pode editar nenhuma entidade.">
            {(lista) => (entidade ? <EditorEntidade key={id} inicial={entidade} voltar={lista.length > 1 ? rotasConta.entidade : undefined} /> : (
                <section className="container-site flex min-h-[50vh] flex-col items-start gap-4 py-8">
                    <h1 className="text-2xl">Entidade indisponível</h1>
                    <p className="m-0 text-leu-gray-700">A entidade não existe ou você não pode editá-la.</p>
                    <Button to={rotasConta.entidade}>Ver o que posso editar</Button>
                </section>
            ))}
        </EstadoAsync>
    )
}
