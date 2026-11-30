#!/usr/bin/env bash
# Genera 04_Entrega_E3/0_Entrega_E3_completa.pdf: el documento con las 6 evidencias de E3
# (_entrega_completa.html) seguido de los anexos A (acta con el prototipo Figma), B (SRS v1.4)
# y C (resultados de pruebas), sin modificarlos.
#
# Uso (desde la raíz del repositorio):  bash 04_Entrega_E3/_generar_entrega_completa.sh
# Requisitos: Google Chrome (o variable CHROME), pdfunite y pdfinfo (poppler).
set -euo pipefail

aqui="$(cd "$(dirname "$0")" && pwd)"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
ACTA="$aqui/1_Construir_y_validar_revision_clienta.pdf"
SRS="$aqui/2_SRS_v1.4_Sistema_de_Seguimiento_de_Tutorias.pdf"
RES="$aqui/3_Resultados_de_pruebas.pdf"
SALIDA="$aqui/0_Entrega_E3_completa.pdf"
FIGMA_PAGS=16   # el prototipo Figma ocupa las últimas 16 páginas del acta

tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
paginas() { pdfinfo "$1" | awk '/^Pages:/{print $2}'; }
ruta_win() { if command -v cygpath >/dev/null; then cygpath -w "$1"; else echo "$1"; fi; }

imprimir() {  # $1 = html, $2 = pdf
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --allow-file-access-from-files \
    --user-data-dir="$(ruta_win "$tmp/perfil")" --print-to-pdf="$(ruta_win "$2")" \
    "file:///$(ruta_win "$1" | sed 's#\\#/#g')" >/dev/null 2>&1
}

rellenar() {  # $1 = páginas del cuerpo, $2 = html de salida
  local n=$1 a b c
  a=$((n + 1)); b=$((a + $(paginas "$ACTA"))); c=$((b + $(paginas "$SRS")))
  sed -e "s/{{P_ACTA}}/$a/g" -e "s/{{P_ACTA_FIN}}/$((b - 1))/g" \
      -e "s/{{P_FIGMA}}/$((b - FIGMA_PAGS))/g" \
      -e "s/{{P_SRS}}/$b/g" -e "s/{{P_SRS_FIN}}/$((c - 1))/g" \
      -e "s/{{P_RES}}/$c/g" -e "s/{{P_RES_FIN}}/$((c + $(paginas "$RES") - 1))/g" \
      "$aqui/_entrega_completa.html" > "$2"
}

# 1.ª pasada para saber cuántas páginas ocupa el cuerpo; 2.ª con los números de página reales.
rellenar 9 "$tmp/cuerpo.html"; imprimir "$tmp/cuerpo.html" "$tmp/cuerpo.pdf"
n=$(paginas "$tmp/cuerpo.pdf")
rellenar "$n" "$tmp/cuerpo.html"; imprimir "$tmp/cuerpo.html" "$tmp/cuerpo.pdf"
[ "$(paginas "$tmp/cuerpo.pdf")" = "$n" ] || { echo "El número de páginas del cuerpo cambió; vuelve a ejecutar." >&2; exit 1; }

pdfunite "$tmp/cuerpo.pdf" "$ACTA" "$SRS" "$RES" "$SALIDA"
echo "PDF generado: $SALIDA ($n páginas de cuerpo, $(paginas "$SALIDA") en total)"
