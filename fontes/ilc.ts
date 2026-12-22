#!/usr/bin/env node
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Command } from 'commander';
import { PipelineResolucao } from '@designliquido/portugues-puro/resolvedor/pipeline-resolucao';
import { caminhoParaWsl } from '@designliquido/portugues-puro-llvm/cadeia-ferramentas';
import { CompiladorWasm } from './compilador-wasm';

function lerArquivoPop(caminho: string): string[] {
    const buf = fs.readFileSync(caminho);
    let texto = buf.toString('utf8');
    if (texto.includes('\uFFFD')) {
        texto = new TextDecoder('windows-1252').decode(buf);
    }
    return texto.split(/\r?\n/);
}

function clangSuportaWasm(): boolean {
    try {
        const saida = execFileSync('clang', ['--print-targets'], { encoding: 'utf8' });
        return /\bwasm32\b/.test(saida);
    } catch {
        return false;
    }
}

/**
 * Compila LLVM IR `wasm32` + `runtime_wasm.c` para um módulo `.wasm` usando `clang` + `wasm-ld`
 * (ou `wsl clang` + `wsl wasm-ld-22` no Windows quando o clang nativo não inclui o alvo `wasm32`).
 */
export function ligarParaWasm(ir: string, arquivoSaida: string, modoWasi = false): void {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-wasm-'));
    try {
        const arquivoIr = path.join(tempDir, 'programa.ll');
        const arquivoObj = path.join(tempDir, 'programa.o');
        const runtimeObj = path.join(tempDir, 'runtime_wasm.o');
        fs.writeFileSync(arquivoIr, ir, 'utf8');

        const target = modoWasi ? 'wasm32-unknown-wasi' : 'wasm32-unknown-unknown';
        const usarWsl = process.platform === 'win32' && !clangSuportaWasm();

        const runtimeC = path.join(__dirname, 'bibliotecas', 'runtime_wasm.c');
        const runtimeFallback = path.join(__dirname, '..', 'fontes', 'bibliotecas', 'runtime_wasm.c');
        const arquivoRuntime = fs.existsSync(runtimeC) ? runtimeC : runtimeFallback;

        if (usarWsl) {
            execFileSync('wsl', ['clang', `--target=${target}`, '-c', caminhoParaWsl(arquivoIr), '-o', caminhoParaWsl(arquivoObj)], { stdio: 'inherit' });
            const objsWsl = [caminhoParaWsl(arquivoObj)];
            if (fs.existsSync(arquivoRuntime)) {
                execFileSync('wsl', ['clang', `--target=${target}`, '-nostdlib', '-O2', '-c', caminhoParaWsl(arquivoRuntime), '-o', caminhoParaWsl(runtimeObj)], { stdio: 'inherit' });
                objsWsl.push(caminhoParaWsl(runtimeObj));
            }
            const ldBin = (() => {
                try {
                    execFileSync('wsl', ['which', 'wasm-ld'], { stdio: 'ignore' });
                    return 'wasm-ld';
                } catch {
                    return 'wasm-ld-22';
                }
            })();
            execFileSync('wsl', [ldBin, '--no-entry', '--export=main', '--allow-undefined', ...objsWsl, '-o', caminhoParaWsl(arquivoSaida)], { stdio: 'inherit' });
        } else {
            execFileSync('clang', [`--target=${target}`, '-c', arquivoIr, '-o', arquivoObj], { stdio: 'inherit' });
            const objs = [arquivoObj];
            if (fs.existsSync(arquivoRuntime)) {
                execFileSync('clang', [`--target=${target}`, '-nostdlib', '-O2', '-c', arquivoRuntime, '-o', runtimeObj], { stdio: 'inherit' });
                objs.push(runtimeObj);
            }
            execFileSync('wasm-ld', ['--no-entry', '--export=main', '--allow-undefined', ...objs, '-o', arquivoSaida], { stdio: 'inherit' });
        }
    } finally {
        fs.rmSync(tempDir, { recursive: true, force: true });
    }
}

if (require.main === module) {
    const programaCli = new Command();

    programaCli
        .name('portugues-puro-wasm')
        .description('Compilador WebAssembly para Português Puro')
        .argument('<arquivo>', 'Arquivo fonte (.pop)')
        .option('-o, --saida <arquivo>', 'Gera módulo WebAssembly (.wasm) no caminho informado')
        .option('--emitir-ir', 'Imprime o LLVM IR (wasm32) gerado no stdout', false)
        .option('--wasi', 'Usa o alvo wasm32-unknown-wasi em vez de wasm32-unknown-unknown', false)
        .option('--ignorar-erros', 'Prossegue com emissão mesmo diante de erros não fatais do frontend', false)
        .action((arquivo: string, opcoes: { saida?: string; emitirIr?: boolean; wasi?: boolean; ignorarErros?: boolean }) => {
            const linhas = lerArquivoPop(arquivo);
            const resolvido = new PipelineResolucao().executar(linhas);
            const { ir, importsTraduzidos } = new CompiladorWasm().compilarIr(resolvido, {
                modoWasi: Boolean(opcoes.wasi),
                ignorarErros: Boolean(opcoes.ignorarErros)
            });

            if (opcoes.emitirIr) {
                console.log(ir);
            }

            if (opcoes.saida) {
                ligarParaWasm(ir, opcoes.saida, Boolean(opcoes.wasi));
            } else if (!opcoes.emitirIr) {
                console.log(`IR wasm32 gerado (${importsTraduzidos.length} chamadas Win32 traduzidas).`);
            }
        });

    programaCli.parse(process.argv);
}
