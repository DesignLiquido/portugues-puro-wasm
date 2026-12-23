export type CategoriaAlvoWasm = 'wasi' | 'canvas' | 'gdip' | 'ui' | 'net' | 'crypto' | 'sys' | 'math';

export interface MapeamentoWin32Wasm {
    dll: string;
    funcaoOriginal: string;
    moduloWasm: string;
    simboloWasm: string;
    categoria: CategoriaAlvoWasm;
}

const TABELA_EXPLICITA: Record<string, Record<string, Omit<MapeamentoWin32Wasm, 'dll' | 'funcaoOriginal'>>> = {
    'kernel32.dll': {
        GetStdHandle: { moduloWasm: 'wasi_snapshot_preview1', simboloWasm: 'pp_wasi_get_std_handle', categoria: 'wasi' },
        WriteFile: { moduloWasm: 'wasi_snapshot_preview1', simboloWasm: 'pp_wasi_write_file', categoria: 'wasi' },
        ReadFile: { moduloWasm: 'wasi_snapshot_preview1', simboloWasm: 'pp_wasi_read_file', categoria: 'wasi' },
        CreateFileA: { moduloWasm: 'wasi_snapshot_preview1', simboloWasm: 'pp_wasi_open_file', categoria: 'wasi' },
        CloseHandle: { moduloWasm: 'wasi_snapshot_preview1', simboloWasm: 'pp_wasi_close_handle', categoria: 'wasi' },
        HeapAlloc: { moduloWasm: 'env', simboloWasm: 'pp_wasm_alloc', categoria: 'wasi' },
        GlobalAlloc: { moduloWasm: 'env', simboloWasm: 'pp_wasm_alloc', categoria: 'wasi' },
        MulDiv: { moduloWasm: 'env', simboloWasm: 'pp_math_muldiv', categoria: 'math' },
        FileTimeToSystemTime: { moduloWasm: 'wasi_snapshot_preview1', simboloWasm: 'pp_wasi_time', categoria: 'wasi' }
    },
    'gdi32.dll': {
        Rectangle: { moduloWasm: 'env', simboloWasm: 'pp_gdi_rectangle', categoria: 'canvas' },
        Ellipse: { moduloWasm: 'env', simboloWasm: 'pp_gdi_ellipse', categoria: 'canvas' },
        MoveToEx: { moduloWasm: 'env', simboloWasm: 'pp_gdi_move_to', categoria: 'canvas' },
        LineTo: { moduloWasm: 'env', simboloWasm: 'pp_gdi_line_to', categoria: 'canvas' },
        SetPixelV: { moduloWasm: 'env', simboloWasm: 'pp_gdi_set_pixel', categoria: 'canvas' },
        CreateSolidBrush: { moduloWasm: 'env', simboloWasm: 'pp_gdi_create_brush', categoria: 'canvas' },
        CreatePen: { moduloWasm: 'env', simboloWasm: 'pp_gdi_create_pen', categoria: 'canvas' },
        SelectObject: { moduloWasm: 'env', simboloWasm: 'pp_gdi_select_object', categoria: 'canvas' },
        DeleteObject: { moduloWasm: 'env', simboloWasm: 'pp_gdi_delete_object', categoria: 'canvas' },
        CreateFontA: { moduloWasm: 'env', simboloWasm: 'pp_gdi_create_font', categoria: 'canvas' },
        SetTextColor: { moduloWasm: 'env', simboloWasm: 'pp_gdi_set_text_color', categoria: 'canvas' },
        SetBkColor: { moduloWasm: 'env', simboloWasm: 'pp_gdi_set_bk_color', categoria: 'canvas' }
    },
    'user32.dll': {
        MessageBoxA: { moduloWasm: 'env', simboloWasm: 'pp_ui_message_box', categoria: 'ui' },
        MessageBeep: { moduloWasm: 'env', simboloWasm: 'pp_ui_beep', categoria: 'ui' },
        ShowWindow: { moduloWasm: 'env', simboloWasm: 'pp_ui_show_window', categoria: 'ui' },
        DefWindowProcA: { moduloWasm: 'env', simboloWasm: 'pp_ui_def_window_proc', categoria: 'ui' },
        GetAsyncKeyState: { moduloWasm: 'env', simboloWasm: 'pp_ui_get_key_state', categoria: 'ui' },
        GetKeyState: { moduloWasm: 'env', simboloWasm: 'pp_ui_get_key_state', categoria: 'ui' },
        MapVirtualKeyA: { moduloWasm: 'env', simboloWasm: 'pp_ui_map_virtual_key', categoria: 'ui' }
    },
    'gdiplus.dll': {
        GdipCreateBitmapFromStream: { moduloWasm: 'env', simboloWasm: 'pp_gdip_create_bitmap', categoria: 'gdip' },
        GdipDrawImageRectRectI: { moduloWasm: 'env', simboloWasm: 'pp_gdip_draw_image', categoria: 'gdip' },
        GdipCloneBitmapAreaI: { moduloWasm: 'env', simboloWasm: 'pp_gdip_clone_bitmap', categoria: 'gdip' },
        GdipDisposeImage: { moduloWasm: 'env', simboloWasm: 'pp_gdip_dispose_image', categoria: 'gdip' }
    },
    'shlwapi.dll': {
        ColorHLSToRGB: { moduloWasm: 'env', simboloWasm: 'pp_math_hls_to_rgb', categoria: 'math' },
        ColorRGBToHLS: { moduloWasm: 'env', simboloWasm: 'pp_math_rgb_to_hls', categoria: 'math' }
    },
    // Módulos agnósticos de plataforma (Plano 06)
    cores: {
        hsl_para_rgb: { moduloWasm: 'env', simboloWasm: 'pp_math_hls_to_rgb', categoria: 'math' },
        rgb_para_hsl: { moduloWasm: 'env', simboloWasm: 'pp_math_rgb_to_hls', categoria: 'math' }
    },
    graficos: {
        cor_pincel: { moduloWasm: 'env', simboloWasm: 'pp_graf_cor_pincel', categoria: 'canvas' },
        cor_caneta: { moduloWasm: 'env', simboloWasm: 'pp_graf_cor_caneta', categoria: 'canvas' },
        retangulo: { moduloWasm: 'env', simboloWasm: 'pp_graf_retangulo', categoria: 'canvas' },
        elipse: { moduloWasm: 'env', simboloWasm: 'pp_graf_elipse', categoria: 'canvas' },
        fatia: { moduloWasm: 'env', simboloWasm: 'pp_graf_fatia', categoria: 'canvas' },
        fonte: { moduloWasm: 'env', simboloWasm: 'pp_graf_fonte', categoria: 'canvas' },
        cor_texto: { moduloWasm: 'env', simboloWasm: 'pp_graf_cor_texto', categoria: 'canvas' },
        texto: { moduloWasm: 'env', simboloWasm: 'pp_graf_texto', categoria: 'canvas' }
    }
};

const PREFIXO_POR_DLL: Record<string, { moduloWasm: string; prefixo: string; categoria: CategoriaAlvoWasm }> = {
    'kernel32.dll': { moduloWasm: 'wasi_snapshot_preview1', prefixo: 'pp_wasi', categoria: 'wasi' },
    'gdi32.dll': { moduloWasm: 'env', prefixo: 'pp_gdi', categoria: 'canvas' },
    'gdiplus.dll': { moduloWasm: 'env', prefixo: 'pp_gdip', categoria: 'gdip' },
    'user32.dll': { moduloWasm: 'env', prefixo: 'pp_ui', categoria: 'ui' },
    'advapi32.dll': { moduloWasm: 'env', prefixo: 'pp_crypto', categoria: 'crypto' },
    'winhttp.dll': { moduloWasm: 'env', prefixo: 'pp_net', categoria: 'net' },
    'wininet.dll': { moduloWasm: 'env', prefixo: 'pp_net', categoria: 'net' },
    'ws2_32.dll': { moduloWasm: 'env', prefixo: 'pp_net', categoria: 'net' },
    'ole32.dll': { moduloWasm: 'env', prefixo: 'pp_sys', categoria: 'sys' },
    'comdlg32.dll': { moduloWasm: 'env', prefixo: 'pp_sys', categoria: 'sys' },
    'winmm.dll': { moduloWasm: 'env', prefixo: 'pp_sys', categoria: 'sys' },
    'shlwapi.dll': { moduloWasm: 'env', prefixo: 'pp_math', categoria: 'math' },
    graficos: { moduloWasm: 'env', prefixo: 'pp_graf', categoria: 'canvas' },
    cores: { moduloWasm: 'env', prefixo: 'pp_math', categoria: 'math' }
};

function paraSnakeCase(nome: string): string {
    return nome
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .replace(/[^a-zA-Z0-9_]/g, '_')
        .toLowerCase();
}

/**
 * Traduz automaticamente uma função de DLL do Windows (`Processe "dll" "funcao"`)
 * para seu equivalente WASM (WASI, Canvas 2D, UI DOM, Web Crypto ou Fetch/Net).
 * @param biblioteca Nome da DLL Windows (ex.: `gdi32.dll`).
 * @param funcao Nome da função exportada (ex.: `Rectangle`).
 */
export function mapearWin32ParaWasm(biblioteca: string, funcao: string): MapeamentoWin32Wasm {
    const dllNorm = biblioteca.toLowerCase().trim();
    const explicito = TABELA_EXPLICITA[dllNorm]?.[funcao];
    if (explicito) {
        return {
            dll: dllNorm,
            funcaoOriginal: funcao,
            ...explicito
        };
    }

    const regra = PREFIXO_POR_DLL[dllNorm] ?? { moduloWasm: 'env', prefixo: 'pp_ext', categoria: 'sys' as CategoriaAlvoWasm };
    return {
        dll: dllNorm,
        funcaoOriginal: funcao,
        moduloWasm: regra.moduloWasm,
        simboloWasm: `${regra.prefixo}_${paraSnakeCase(funcao)}`,
        categoria: regra.categoria
    };
}

/**
 * Resolve apenas o nome do símbolo WASM para injeção direta no `CompiladorLLVM`.
 * @param biblioteca Nome da DLL Windows.
 * @param funcao Nome da função Windows.
 */
export function resolverSimboloWasm(biblioteca: string, funcao: string): string {
    return mapearWin32ParaWasm(biblioteca, funcao).simboloWasm;
}
