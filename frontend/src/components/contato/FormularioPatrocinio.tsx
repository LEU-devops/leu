import { interessesPatrocinio, textosContato, type OrigemContato } from '../../content/contato'
import { useFormularioContato } from '../../hooks/useFormularioContato'
import { CampoTexto, GrupoMarcas } from './Campos'
import CorpoFormulario from './CorpoFormulario'

/** Sponsorship form, the same on the Parceiros page and in the "Patrocínio e parcerias" subject of /contato. */
export default function FormularioPatrocinio({ origem }: { origem: OrigemContato }) {
    const f = useFormularioContato('patrocinio', origem)
    const t = textosContato.campos
    return (
        <CorpoFormulario
            f={f}
            antes={
                <div className="grid gap-5 sm:grid-cols-2">
                    <CampoTexto id={f.idDe('empresa')} rotulo={t.empresa} obrigatorio name="organization" autoComplete="organization" value={f.valores.empresa} erro={f.erroDe('empresa')} onChange={(e) => f.definir('empresa', e.target.value)} onBlur={() => f.aoSair('empresa')} />
                    <CampoTexto id={f.idDe('cargo')} rotulo={t.cargo} name="organization-title" autoComplete="organization-title" value={f.valores.cargo} onChange={(e) => f.definir('cargo', e.target.value)} />
                </div>
            }
            depois={
                <>
                    <CampoTexto id={f.idDe('telefone')} rotulo={t.telefone} type="tel" name="tel" autoComplete="tel" value={f.valores.telefone} onChange={(e) => f.definir('telefone', e.target.value)} />
                    <GrupoMarcas rotulo={t.interesse} opcoes={interessesPatrocinio} valores={f.valores.interesses} onAlternar={f.alternarInteresse} />
                </>
            }
        />
    )
}
