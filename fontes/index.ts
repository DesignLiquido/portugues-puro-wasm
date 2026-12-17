export { CompiladorWasm, OpcoesCompilacaoWasm, ResultadoCompilacaoWasm } from './compilador-wasm';
export { ligarParaWasm } from './ilc';
export { mapearWin32ParaWasm, MapeamentoWin32Wasm, resolverSimboloWasm } from './tradutor-win32';
export { criarImportsHostWasm, EventoDomWasm, OpcoesHostWasm } from './host/canvas-host';
export { escreverStructMsg, escreverStructRect, escreverStructSize, lerStringC } from './host/memoria-wasm';
