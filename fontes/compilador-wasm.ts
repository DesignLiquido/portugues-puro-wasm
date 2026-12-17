import { ALVOS, CompiladorLLVM } from '@designliquido/portugues-puro-llvm';
import { ProgramaResolvidoInterface } from '@designliquido/portugues-puro/interfaces/programa-resolvido-interface';
import { mapearWin32ParaWasm, MapeamentoWin32Wasm, resolverSimboloWasm } from './tradutor-win32';

export interface OpcoesCompilacaoWasm {
    modoWasi?: boolean;
    ignorarErros?: boolean;
    nomeModulo?: string;
}

export interface ResultadoCompilacaoWasm {
    ir: string;
    importsTraduzidos: MapeamentoWin32Wasm[];
}

/**
 * Compila `ProgramaResolvidoInterface` para LLVM IR direcionado a `wasm32`
 * (`wasm32-wasi` ou `wasm32-freestanding`), traduzindo automaticamente chamadas
 * de DLLs Windows para símbolos WASI/Canvas/Web.
 */
export class CompiladorWasm {
    /**
     * Gera o LLVM IR para WebAssembly e retorna também a lista de imports traduzidos.
     * @param programa Programa resolvido pelo frontend de `@designliquido/portugues-puro`.
     * @param opcoes Opções de compilação WASM.
     */
    compilarIr(programa: ProgramaResolvidoInterface, opcoes: OpcoesCompilacaoWasm = {}): ResultadoCompilacaoWasm {
        const alvo = opcoes.modoWasi ? ALVOS['wasm32-wasi'] : ALVOS['wasm32-freestanding'];
        const compilador = new CompiladorLLVM({
            nomeModulo: opcoes.nomeModulo ?? 'portugues_puro_wasm',
            alvo,
            ignorarErros: Boolean(opcoes.ignorarErros),
            resolvedorSimboloExterno: resolverSimboloWasm
        });

        const ir = compilador.compilar(programa);
        const importsTraduzidos = programa.externas.map(ext =>
            mapearWin32ParaWasm(ext.biblioteca, ext.funcao)
        );

        return { ir, importsTraduzidos };
    }
}
