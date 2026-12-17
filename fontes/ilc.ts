import * as fs from 'fs';
import { Command } from 'commander';
import { PipelineResolucao } from '@designliquido/portugues-puro/resolvedor/pipeline-resolucao';
import { CompiladorWasm } from './compilador-wasm';

function lerArquivoPop(caminho: string): string[] {
    const buf = fs.readFileSync(caminho);
    let texto = buf.toString('utf8');
    if (texto.includes('\uFFFD')) {
        texto = new TextDecoder('windows-1252').decode(buf);
    }
    return texto.split(/\r?\n/);
}

const programaCli = new Command();

programaCli
    .name('portugues-puro-wasm')
    .description('Compilador WebAssembly para Português Puro')
    .argument('<arquivo>', 'Arquivo fonte (.pop)')
    .option('--emitir-ir', 'Imprime o LLVM IR (wasm32) gerado no stdout', false)
    .option('--wasi', 'Usa o alvo wasm32-unknown-wasi em vez de wasm32-unknown-unknown', false)
    .option('--ignorar-erros', 'Prossegue com emissão mesmo diante de erros não fatais do frontend', false)
    .action((arquivo: string, opcoes: { emitirIr?: boolean; wasi?: boolean; ignorarErros?: boolean }) => {
        const linhas = lerArquivoPop(arquivo);
        const resolvido = new PipelineResolucao().executar(linhas);
        const { ir, importsTraduzidos } = new CompiladorWasm().compilarIr(resolvido, {
            modoWasi: Boolean(opcoes.wasi),
            ignorarErros: Boolean(opcoes.ignorarErros)
        });

        if (opcoes.emitirIr) {
            console.log(ir);
        } else {
            console.log(`IR wasm32 gerado (${importsTraduzidos.length} chamadas Win32 traduzidas).`);
        }
    });

programaCli.parse(process.argv);
