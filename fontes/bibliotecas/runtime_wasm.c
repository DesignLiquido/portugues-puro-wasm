#include <stdint.h>
#include <stddef.h>

extern unsigned char __heap_base;
static uintptr_t heap_ptr = 0;

void* malloc(size_t size) {
    if (heap_ptr == 0) {
        heap_ptr = (uintptr_t)&__heap_base;
    }
    uintptr_t aligned = (heap_ptr + 7) & ~(uintptr_t)7;
    heap_ptr = aligned + size;
    return (void*)aligned;
}

void* calloc(size_t count, size_t size) {
    size_t total = count * size;
    unsigned char* ptr = (unsigned char*)malloc(total);
    for (size_t i = 0; i < total; i++) {
        ptr[i] = 0;
    }
    return ptr;
}

void free(void* ptr) {
    (void)ptr;
}

void* memcpy(void* dst, const void* src, size_t n) {
    unsigned char* d = (unsigned char*)dst;
    const unsigned char* s = (const unsigned char*)src;
    for (size_t i = 0; i < n; i++) d[i] = s[i];
    return dst;
}

size_t strlen(const char* s) {
    size_t len = 0;
    if (!s) return 0;
    while (s[len]) len++;
    return len;
}

typedef struct pp_no_lista {
    struct pp_no_lista* proximo;
    struct pp_no_lista* anterior;
    void* dados;
} pp_no_lista;

typedef struct pp_lista {
    pp_no_lista* primeiro;
    pp_no_lista* ultimo;
    int32_t contagem;
} pp_lista;

void* pp_lista_criar(int32_t tamanho_item) {
    (void)tamanho_item;
    return calloc(1, sizeof(pp_lista));
}

void pp_lista_acrescentar(void* lista_ptr, void* item) {
    if (!lista_ptr) return;
    pp_lista* lista = (pp_lista*)lista_ptr;
    pp_no_lista* no = (pp_no_lista*)calloc(1, sizeof(pp_no_lista));
    no->dados = item;
    no->anterior = lista->ultimo;
    if (lista->ultimo) lista->ultimo->proximo = no;
    else lista->primeiro = no;
    lista->ultimo = no;
    lista->contagem++;
}

void pp_lista_anteponha(void* lista_ptr, void* item) {
    if (!lista_ptr) return;
    pp_lista* lista = (pp_lista*)lista_ptr;
    pp_no_lista* no = (pp_no_lista*)calloc(1, sizeof(pp_no_lista));
    no->dados = item;
    no->proximo = lista->primeiro;
    if (lista->primeiro) lista->primeiro->anterior = no;
    else lista->ultimo = no;
    lista->primeiro = no;
    lista->contagem++;
}

void pp_lista_inserir(void* lista_ptr, void* item, void* referencia) {
    (void)referencia;
    pp_lista_acrescentar(lista_ptr, item);
}

void* pp_lista_obter(void* lista_ptr, int32_t indice) {
    if (!lista_ptr) return NULL;
    pp_lista* lista = (pp_lista*)lista_ptr;
    pp_no_lista* atual = lista->primeiro;
    int32_t i = 0;
    while (atual && i < indice) {
        atual = atual->proximo;
        i++;
    }
    return atual ? atual->dados : NULL;
}

void pp_lista_remover(void* lista_ptr, void* item) {
    if (!lista_ptr) return;
    pp_lista* lista = (pp_lista*)lista_ptr;
    pp_no_lista* atual = lista->primeiro;
    while (atual) {
        if (atual->dados == item) {
            if (atual->anterior) atual->anterior->proximo = atual->proximo;
            else lista->primeiro = atual->proximo;
            if (atual->proximo) atual->proximo->anterior = atual->anterior;
            else lista->ultimo = atual->anterior;
            lista->contagem--;
            return;
        }
        atual = atual->proximo;
    }
}

void pp_lista_subdivida(void* origem_ptr, void* dest1_ptr, void* dest2_ptr) {
    (void)origem_ptr;
    (void)dest1_ptr;
    (void)dest2_ptr;
}

void pp_lista_classificar(void* lista_ptr) { (void)lista_ptr; }

void pp_lista_limpar(void* lista_ptr) {
    if (!lista_ptr) return;
    pp_lista* lista = (pp_lista*)lista_ptr;
    lista->primeiro = NULL;
    lista->ultimo = NULL;
    lista->contagem = 0;
}

void pp_lista_esvaziar(void* lista_ptr) { pp_lista_limpar(lista_ptr); }
void pp_lista_destruir(void* lista_ptr) { pp_lista_limpar(lista_ptr); }

char* pp_texto_juntar(const char* a, const char* b) {
    size_t la = strlen(a);
    size_t lb = strlen(b);
    char* res = (char*)malloc(la + lb + 1);
    if (a) memcpy(res, a, la);
    if (b) memcpy(res + la, b, lb);
    res[la + lb] = '\0';
    return res;
}

void pp_texto_alterar_letras(char** t, int32_t m) { (void)t; (void)m; }
void pp_texto_aparar(char** t) { (void)t; }
void pp_texto_substituir(char** t, const char* a, const char* n) { (void)t; (void)a; (void)n; }
int32_t pp_texto_encontrar(const char* t, const char* s) { (void)t; (void)s; return 0; }
void pp_texto_remover_aspas(char** t) { (void)t; }
void pp_texto_citar(char** t) { (void)t; }
void pp_texto_decodificar(const char* c) { (void)c; }
void pp_converter_valor(void* o, void* d) { (void)o; (void)d; }

int32_t pp_math_muldiv(int32_t a, int32_t b, int32_t c) {
    return c != 0 ? (int32_t)(((int64_t)a * (int64_t)b) / (int64_t)c) : 0;
}

int32_t printf(const char* fmt, ...) {
    (void)fmt;
    return 0;
}
