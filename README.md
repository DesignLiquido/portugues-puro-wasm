# @designliquido/portugues-puro-wasm

Compilador WebAssembly para **Português Puro**, usando [`@designliquido/portugues-puro-llvm`](https://github.com/DesignLiquido/portugues-puro-llvm) como núcleo de geração LLVM IR e traduzindo automaticamente chamadas Win32 (`Processe "kernel32.dll" ...`, `gdi32.dll`, `user32.dll`, `gdiplus.dll`, etc.) para alvos compatíveis com **WASI** e **HTML5 Canvas**.

## Scripts

```bash
yarn empacotar
yarn testes-unitarios
yarn executar <arquivo.pop> --emitir-ir
```
