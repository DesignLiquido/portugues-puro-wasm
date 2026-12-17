/**
 * Cria o objeto `env` de imports JavaScript para executar módulos WASM
 * gerados pelo `portugues-puro-wasm` em navegador (HTML5 Canvas) ou Node.js.
 */
export interface OpcoesHostWasm {
    aoEscrever?: (texto: string) => void;
    aoRetangulo?: (x: number, y: number, w: number, h: number) => void;
    aoElipse?: (x: number, y: number, rx: number, ry: number) => void;
}

/**
 * Constrói o mapa de funções `env` compatível com as traduções de `tradutor-win32.ts`.
 * @param opcoes Callbacks opcionais para saída de texto e desenho 2D.
 */
export function criarImportsHostWasm(opcoes: OpcoesHostWasm = {}): Record<string, (...args: number[]) => number> {
    return {
        pp_math_muldiv: (a: number, b: number, c: number) => (c !== 0 ? Math.trunc((a * b) / c) : 0),
        pp_gdi_rectangle: (_hdc: number, left: number, top: number, right: number, bottom: number) => {
            opcoes.aoRetangulo?.(left, top, right - left, bottom - top);
            return 1;
        },
        pp_gdi_ellipse: (_hdc: number, left: number, top: number, right: number, bottom: number) => {
            const rx = (right - left) / 2;
            const ry = (bottom - top) / 2;
            opcoes.aoElipse?.(left + rx, top + ry, rx, ry);
            return 1;
        },
        pp_ui_beep: () => 1,
        pp_ui_message_box: () => 1
    };
}
