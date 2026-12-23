import { escreverStructMsg, escreverStructRect, escreverStructSize, lerStringC } from './memoria-wasm';

export interface EventoDomWasm {
    message: number;
    wParam: number;
    lParam: number;
}

/**
 * Cria o objeto `env` de imports JavaScript para executar módulos WASM
 * gerados pelo `portugues-puro-wasm` em navegador (HTML5 Canvas) ou Node.js.
 */
export interface OpcoesHostWasm {
    obterMemoria?: () => WebAssembly.Memory | undefined;
    larguraPadrao?: number;
    alturaPadrao?: number;
    aoEscrever?: (texto: string) => void;
    aoRetangulo?: (x: number, y: number, w: number, h: number, corPreenchimento: string, corBorda: string) => void;
    aoElipse?: (cx: number, cy: number, rx: number, ry: number, corPreenchimento: string, corBorda: string) => void;
    aoFatia?: (cx: number, cy: number, rx: number, ry: number, angInicio: number, angFim: number, corPreenchimento: string, corBorda: string) => void;
    aoLinha?: (x1: number, y1: number, x2: number, y2: number, corBorda: string) => void;
    aoPixel?: (x: number, y: number, cor: string) => void;
    aoTexto?: (texto: string, x: number, y: number, corTexto: string, fonte: string) => void;
    medirTexto?: (texto: string, fonte: string) => { largura: number; altura: number };
}

function colorrefParaCss(colorref: number): string {
    const r = colorref & 0xff;
    const g = (colorref >> 8) & 0xff;
    const b = (colorref >> 16) & 0xff;
    return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Constrói o mapa de funções `env` compatível com as traduções de `tradutor-win32.ts`,
 * incluindo shims de janela (`user32`), DC/regiões/texto (`gdi32`) e imagens (`gdiplus`).
 * @param opcoes Callbacks opcionais e acesso à memória linear WASM.
 */
export function criarImportsHostWasm(opcoes: OpcoesHostWasm = {}): {
    env: Record<string, (...args: number[]) => number>;
    enfileirarEvento: (evento: EventoDomWasm) => void;
} {
    let proximoHandle = 100;
    const objetos = new Map<number, { tipo: 'brush' | 'pen' | 'font' | 'dc' | 'bitmap' | 'region'; valor: any }>();
    const filaEventos: EventoDomWasm[] = [];

    let corPreenchimento = 'rgb(255, 255, 255)';
    let corBorda = 'rgb(0, 0, 0)';
    let corTexto = 'rgb(0, 0, 0)';
    let fonteAtual = '16px sans-serif';
    let cursorX = 0;
    let cursorY = 0;

    const largura = opcoes.larguraPadrao ?? 400;
    const altura = opcoes.alturaPadrao ?? 400;

    const enfileirarEvento = (evento: EventoDomWasm): void => {
        filaEventos.push(evento);
    };

    const env: Record<string, (...args: number[]) => number> = {
        pp_math_muldiv: (a: number, b: number, c: number) => (c !== 0 ? Math.trunc((a * b) / c) : 0),
        pp_math_hls_to_rgb: (hue: number, lum: number, sat: number) => {
            const h = ((hue % 240) + 240) % 240 / 240;
            const l = Math.max(0, Math.min(240, lum)) / 240;
            const s = Math.max(0, Math.min(240, sat)) / 240;
            const hue2rgb = (p: number, q: number, t: number) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1 / 6) return p + (q - p) * 6 * t;
                if (t < 1 / 2) return q;
                if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
                return p;
            };
            let r: number, g: number, b: number;
            if (s === 0) {
                r = g = b = l;
            } else {
                const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
                const p = 2 * l - q;
                r = hue2rgb(p, q, h + 1 / 3);
                g = hue2rgb(p, q, h);
                b = hue2rgb(p, q, h - 1 / 3);
            }
            return (Math.round(r * 255)) | (Math.round(g * 255) << 8) | (Math.round(b * 255) << 16);
        },

        // --- user32 (Janelas e Eventos) ---
        pp_ui_create_window_ex_a: () => 1,
        pp_ui_show_window: () => 1,
        pp_ui_get_foreground_window: () => 1,
        pp_ui_def_window_proc: () => 0,
        pp_ui_beep: () => 1,
        pp_ui_message_box: () => 1,
        pp_ui_get_key_state: () => 0,
        pp_ui_get_client_rect: (_hwnd: number, rectPtr: number) => {
            const mem = opcoes.obterMemoria?.();
            if (mem) escreverStructRect(mem, rectPtr, 0, 0, largura, altura);
            return 1;
        },
        pp_ui_peek_message_a: (msgPtr: number, _hwnd: number, _min: number, _max: number, removeMsg: number) => {
            if (filaEventos.length === 0) return 0;
            const ev = removeMsg ? filaEventos.shift()! : filaEventos[0];
            const mem = opcoes.obterMemoria?.();
            if (mem) escreverStructMsg(mem, msgPtr, 1, ev.message, ev.wParam, ev.lParam);
            return 1;
        },

        // --- gdi32 (DCs, Objetos, Desenho, Texto e Regiões) ---
        pp_gdi_get_dc: () => 1,
        pp_gdi_create_compatible_dc: () => {
            const h = proximoHandle++;
            objetos.set(h, { tipo: 'dc', valor: { largura, altura } });
            return h;
        },
        pp_gdi_create_compatible_bitmap: () => {
            const h = proximoHandle++;
            objetos.set(h, { tipo: 'bitmap', valor: { largura, altura } });
            return h;
        },
        pp_gdi_bit_blt: () => 1,
        pp_gdi_create_brush: (colorref: number) => {
            const h = proximoHandle++;
            objetos.set(h, { tipo: 'brush', valor: colorrefParaCss(colorref) });
            return h;
        },
        pp_gdi_create_pen: (_style: number, _width: number, colorref: number) => {
            const h = proximoHandle++;
            objetos.set(h, { tipo: 'pen', valor: colorrefParaCss(colorref) });
            return h;
        },
        pp_gdi_create_font: (height: number, ...args: number[]) => {
            const h = proximoHandle++;
            const mem = opcoes.obterMemoria?.();
            const facePtr = args[args.length - 1] ?? 0;
            const familia = mem && facePtr ? lerStringC(mem, facePtr) : 'sans-serif';
            const tamanho = Math.max(8, Math.abs(height || 16));
            objetos.set(h, { tipo: 'font', valor: `${tamanho}px ${familia || 'sans-serif'}` });
            return h;
        },
        pp_gdi_select_object: (_hdc: number, handle: number) => {
            const obj = objetos.get(handle);
            if (obj?.tipo === 'brush') corPreenchimento = obj.valor;
            if (obj?.tipo === 'pen') corBorda = obj.valor;
            if (obj?.tipo === 'font') fonteAtual = obj.valor;
            return handle;
        },
        pp_gdi_delete_object: (handle: number) => {
            objetos.delete(handle);
            return 1;
        },
        pp_gdi_set_text_color: (_hdc: number, colorref: number) => {
            corTexto = colorrefParaCss(colorref);
            return colorref;
        },
        pp_gdi_set_bk_color: (_hdc: number, colorref: number) => colorref,
        pp_gdi_rectangle: (_hdc: number, left: number, top: number, right: number, bottom: number) => {
            opcoes.aoRetangulo?.(left, top, right - left, bottom - top, corPreenchimento, corBorda);
            return 1;
        },
        pp_gdi_ellipse: (_hdc: number, left: number, top: number, right: number, bottom: number) => {
            const rx = (right - left) / 2;
            const ry = (bottom - top) / 2;
            opcoes.aoElipse?.(left + rx, top + ry, rx, ry, corPreenchimento, corBorda);
            return 1;
        },
        pp_gdi_pie: (_hdc: number, left: number, top: number, right: number, bottom: number, x1: number, y1: number, x2: number, y2: number) => {
            const cx = (left + right) / 2;
            const cy = (top + bottom) / 2;
            const rx = (right - left) / 2;
            const ry = (bottom - top) / 2;
            const a1 = Math.atan2(y1 - cy, x1 - cx);
            const a2 = Math.atan2(y2 - cy, x2 - cx);
            opcoes.aoFatia?.(cx, cy, rx, ry, a1, a2, corPreenchimento, corBorda);
            return 1;
        },
        pp_gdi_move_to: (_hdc: number, x: number, y: number, _pt: number) => {
            cursorX = x;
            cursorY = y;
            return 1;
        },
        pp_gdi_line_to: (_hdc: number, x: number, y: number) => {
            opcoes.aoLinha?.(cursorX, cursorY, x, y, corBorda);
            cursorX = x;
            cursorY = y;
            return 1;
        },
        pp_gdi_set_pixel: (_hdc: number, x: number, y: number, colorref: number) => {
            opcoes.aoPixel?.(x, y, colorrefParaCss(colorref));
            return colorref;
        },
        pp_gdi_text_out_a: (_hdc: number, x: number, y: number, textoPtr: number, _len: number) => {
            const mem = opcoes.obterMemoria?.();
            const texto = mem ? lerStringC(mem, textoPtr) : '';
            opcoes.aoTexto?.(texto, x, y, corTexto, fonteAtual);
            return 1;
        },
        pp_gdi_get_text_extent_point32_a: (_hdc: number, textoPtr: number, _len: number, sizePtr: number) => {
            const mem = opcoes.obterMemoria?.();
            const texto = mem ? lerStringC(mem, textoPtr) : '';
            const medido = opcoes.medirTexto?.(texto, fonteAtual) ?? { largura: texto.length * 8, altura: 16 };
            if (mem) escreverStructSize(mem, sizePtr, medido.largura, medido.altura);
            return 1;
        },
        pp_gdi_begin_path: () => 1,
        pp_gdi_end_path: () => 1,
        pp_gdi_path_to_region: () => {
            const h = proximoHandle++;
            objetos.set(h, { tipo: 'region', valor: true });
            return h;
        },
        pp_gdi_pt_in_region: () => 0,

        // --- gdiplus & ole32 (Imagens) ---
        pp_sys_create_stream_on_hglobal: () => proximoHandle++,
        pp_gdip_create_bitmap: () => proximoHandle++,
        pp_gdip_draw_image: () => 0,
        pp_gdip_clone_bitmap: () => proximoHandle++,
        pp_gdip_dispose_image: () => 0,

        // --- Módulos agnósticos (graficos) ---
        pp_graf_cor_pincel: (colorref: number) => {
            corPreenchimento = colorrefParaCss(colorref);
            return 1;
        },
        pp_graf_cor_caneta: (_largura: number, colorref: number) => {
            corBorda = colorrefParaCss(colorref);
            return 1;
        },
        pp_graf_retangulo: (left: number, top: number, right: number, bottom: number) =>
            env.pp_gdi_rectangle(0, left, top, right, bottom),
        pp_graf_elipse: (left: number, top: number, right: number, bottom: number) =>
            env.pp_gdi_ellipse(0, left, top, right, bottom),
        pp_graf_fatia: (left: number, top: number, right: number, bottom: number, x1: number, y1: number, x2: number, y2: number) =>
            env.pp_gdi_pie(0, left, top, right, bottom, x1, y1, x2, y2),
        pp_graf_fonte: (height: number, facePtr: number) => {
            const mem = opcoes.obterMemoria?.();
            const familia = mem && facePtr ? lerStringC(mem, facePtr) : 'sans-serif';
            const tamanho = Math.max(8, Math.abs(height || 16));
            fonteAtual = `${tamanho}px ${familia || 'sans-serif'}`;
            return 1;
        },
        pp_graf_cor_texto: (colorref: number) => {
            corTexto = colorrefParaCss(colorref);
            return colorref;
        },
        pp_graf_texto: (x: number, y: number, textoPtr: number, len: number) =>
            env.pp_gdi_text_out_a(0, x, y, textoPtr, len)
    };

    return { env, enfileirarEvento };
}
