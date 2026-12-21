import { temasAluno, textosContato, type AssuntoContato } from '../../content/contato'
import { useFormularioContato } from '../../hooks/useFormularioContato'
import { useAsync } from '../../hooks/useAsync'
import { listarAtleticas } from '../../services/leu'
import { CampoLista, CampoTexto } from './Campos'
import CorpoFormulario from './CorpoFormulario'

/** Form of the subjects "Sou aluno ou calouro", "Atléticas e outras ligas" and "Imprensa e outros assuntos". */
export default function FormularioAssunto({ assunto }: { assunto: Exclude<AssuntoContato, 'patrocinio'> }) {
    const f = useFormularioContato(assunto, 'contato')
    const t = textosContato.campos
    const atleticas = useAsync(listarAtleticas, [])
    const siglas = (atleticas.dados ?? []).map((a) => a.sigla)

    const antes = assunto === 'liga' ? (
        <CampoTexto id={f.idDe('instituicao')} rotulo={t.instituicao} obrigatorio name="organization" autoComplete="organization" value={f.valores.instituicao} erro={f.erroDe('instituicao')} onChange={(e) => f.definir('instituicao', e.target.value)} onBlur={() => f.aoSair('instituicao')} />
    ) : undefined

    const depois = assunto === 'aluno' ? (
        <>
            <CampoTexto id={f.idDe('curso')} rotulo={t.curso} name="course" autoComplete="off" value={f.valores.curso} onChange={(e) => f.definir('curso', e.target.value)} />
            <CampoLista id={f.idDe('atletica')} rotulo={t.atletica} opcoes={siglas} vazio={t.escolher} value={f.valores.atletica} onChange={(e) => f.definir('atletica', e.target.value)} />
            <CampoLista id={f.idDe('tema')} rotulo={t.tema} opcoes={temasAluno} vazio={t.escolher} value={f.valores.tema} onChange={(e) => f.definir('tema', e.target.value)} />
        </>
    ) : assunto === 'outros' ? (
        <CampoTexto id={f.idDe('instituicao')} rotulo={t.veiculo} name="organization" autoComplete="organization" value={f.valores.instituicao} onChange={(e) => f.definir('instituicao', e.target.value)} />
    ) : undefined

    return <CorpoFormulario f={f} antes={antes} depois={depois} />
}
