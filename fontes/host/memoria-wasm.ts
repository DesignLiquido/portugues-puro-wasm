/**
 * Utilitários de leitura e escrita na memória linear WebAssembly (`DataView` / `Uint8Array`)
 * para strings C (`LPCSTR`) e structs Win32 (`RECT`, `SIZE`, `MSG`).
 */

const decodificadorUtf8 = new TextDecoder('utf-8');

/**
 * Lê uma string terminada em `\0` da memória linear WASM a partir de um ponteiro.
 * @param memoria Instância de `WebAssembly.Memory`.
 * @param ptr Deslocamento em bytes na memória linear.
 */
export function lerStringC(memoria: WebAssembly.Memory, ptr: number): string {
    if (!ptr) return '';
    const bytes = new Uint8Array(memoria.buffer);
    let fim = ptr;
    while (fim < bytes.length && bytes[fim] !== 0) {
        fim++;
    }
    return decodificadorUtf8.decode(bytes.subarray(ptr, fim));
}

/**
 * Escreve uma estrutura Win32 `RECT` (`left`, `top`, `right`, `bottom` como 4x `i32`).
 */
export function escreverStructRect(
    memoria: WebAssembly.Memory,
    ptr: number,
    left: number,
    top: number,
    right: number,
    bottom: number
): void {
    if (!ptr) return;
    const view = new DataView(memoria.buffer);
    view.setInt32(ptr, left, true);
    view.setInt32(ptr + 4, top, true);
    view.setInt32(ptr + 8, right, true);
    view.setInt32(ptr + 12, bottom, true);
}

/**
 * Escreve uma estrutura Win32 `SIZE` (`cx`, `cy` como 2x `i32`).
 */
export function escreverStructSize(memoria: WebAssembly.Memory, ptr: number, cx: number, cy: number): void {
    if (!ptr) return;
    const view = new DataView(memoria.buffer);
    view.setInt32(ptr, Math.round(cx), true);
    view.setInt32(ptr + 4, Math.round(cy), true);
}

/**
 * Escreve uma estrutura Win32 `MSG` simplificada (`hwnd`, `message`, `wParam`, `lParam`).
 */
export function escreverStructMsg(
    memoria: WebAssembly.Memory,
    ptr: number,
    hwnd: number,
    message: number,
    wParam: number,
    lParam: number
): void {
    if (!ptr) return;
    const view = new DataView(memoria.buffer);
    view.setInt32(ptr, hwnd, true);
    view.setInt32(ptr + 4, message, true);
    view.setInt32(ptr + 8, wParam, true);
    view.setInt32(ptr + 12, lParam, true);
}
