import { PipelineResolucao } from '@designliquido/portugues-puro/resolvedor/pipeline-resolucao';
import { CompiladorWasm, criarImportsHostWasm, mapearWin32ParaWasm } from '../fontes';

describe('CompiladorWasm e Tradutor Win32 -> WASI/Canvas', () => {
    it('traduz chamadas de DLLs Windows para símbolos WASI e Canvas', () => {
        expect(mapearWin32ParaWasm('kernel32.dll', 'WriteFile')).toEqual({
            dll: 'kernel32.dll',
            funcaoOriginal: 'WriteFile',
            moduloWasm: 'wasi_snapshot_preview1',
            simboloWasm: 'pp_wasi_write_file',
            categoria: 'wasi'
        });

        expect(mapearWin32ParaWasm('gdi32.dll', 'Rectangle')).toEqual({
            dll: 'gdi32.dll',
            funcaoOriginal: 'Rectangle',
            moduloWasm: 'env',
            simboloWasm: 'pp_gdi_rectangle',
            categoria: 'canvas'
        });
    });

    it('emite LLVM IR com target triple wasm32 e chamada Processe traduzida', () => {
        const codigo = [
            'Atribua 0 para um total.',
            'Processe "kernel32.dll" "MulDiv" com 2 e 3 e 1 retornando o total.'
        ];

        const programa = new PipelineResolucao().executar(codigo);
        const { ir, importsTraduzidos } = new CompiladorWasm().compilarIr(programa, { modoWasi: true });

        expect(ir).toContain('target triple = "wasm32-unknown-wasi"');
        expect(ir).toContain('declare i32 @pp_math_muldiv(i32, i32, i32)');
        expect(ir).toContain('call i32 @pp_math_muldiv(i32 2, i32 3, i32 1)');
        expect(importsTraduzidos[0].simboloWasm).toBe('pp_math_muldiv');
    });

    it('executa shims de host Canvas/Math no ambiente JS', () => {
        const retangulos: number[][] = [];
        const { env } = criarImportsHostWasm({
            aoRetangulo: (x, y, w, h) => retangulos.push([x, y, w, h])
        });

        expect(env.pp_math_muldiv(4, 5, 2)).toBe(10);
        env.pp_gdi_rectangle(0, 10, 20, 50, 80);
        expect(retangulos).toEqual([[10, 20, 40, 60]]);
    });
});
