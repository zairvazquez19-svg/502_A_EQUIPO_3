#!/usr/bin/env python3
"""Genera el PDF «Prototipos y procesos» para la clienta.

Requiere WeasyPrint y las fuentes Figtree, Bitter, Inter y Balsamiq Sans visibles
para fontconfig. Uso:  python _generar_pdf.py <salida.pdf>
"""
import sys

FIGMA = "https://www.figma.com/proto/DxLxwtIhJaVQ9B9xUOPBT7/Tutor%C3%ADas-%C2%B7-Prototipos-E2?node-id=2-2212&p=f&t=EkDpK5gALES3uW8s-1&scaling=min-zoom&content-scaling=fixed&page-id=1%3A3&starting-point-node-id=2%3A2212&show-proto-sidebar=1"
from pathlib import Path

from weasyprint import HTML

AQUI = Path(__file__).resolve().parent
P = AQUI / "pantallas"

PANTALLAS = [
    ("01_inicio_sesion", "Inicio de sesión", "Todos", "1", "RNF-01",
     "Cada persona entra con su cuenta de prueba. Al final se listan las cuentas ficticias de cada perfil; no hay SSO."),
    ("02_inicio_sesion_error", "Inicio de sesión con error", "Todos", "1", "RNF-01",
     "Si el correo o la contraseña no coinciden, el mensaje no indica cuál de los dos falló."),
    ("03_coordinacion_estudiantes", "Estudiantes del campus", "Coordinación OAX", "4", "Permisos",
     "La coordinación ve solo los estudiantes de su sede, con su situación calculada por las reglas."),
    ("04_importar_estudiantes_rechazado", "Importar estudiantes · archivo rechazado", "Coordinación OAX", "2", "CA-01",
     "El archivo con errores se rechaza completo: 7 errores con fila, campo, motivo y cómo corregirlo; el total sigue en 8."),
    ("05_importar_estudiantes_confirmar", "Importar estudiantes · vista previa", "Coordinación OAX", "2", "CA-02",
     "El archivo válido se revisa antes de guardar. Nada se guarda hasta pulsar «Confirmar importación»."),
    ("06_importar_estudiantes_exito", "Importar estudiantes · completado", "Coordinación OAX", "2", "CA-02",
     "Las 4 filas se guardan juntas; quedan pendientes de asignación y la matrícula 00260105 conserva sus ceros."),
    ("07_importar_revertido", "Importar · falla al guardar y reversión", "Coordinación OAX", "2", "RNF-02",
     "Si algo falla mientras se guarda, se revierte todo: 0 filas incorporadas y el total sigue en 8."),
    ("08_importar_antecedentes_rechazado", "Importar antecedentes · archivo rechazado", "Coordinación OAX", "3", "CA-03",
     "El archivo de antecedentes con errores se rechaza completo: 7 errores; los antecedentes siguen en 13."),
    ("09_tutor_mis_estudiantes", "Mis estudiantes", "Tutora Lucía Herrera", "4", "CA-06",
     "La tutora ve solo a sus estudiantes con asignación activa, con sus motivos de atención."),
    ("10_expediente_evaluacion_incompleta", "Expediente · evaluación incompleta", "Tutora", "5", "RN-06 · CA-10",
     "A Diego le falta el antecedente de 2026-1: evaluación incompleta, sin usar un periodo anterior. La evolución indica qué periodos compara."),
    ("11_expediente_aun_no_aplicable", "Expediente · evaluación aún no aplicable", "Tutora", "5", "RN-07 · CA-09",
     "Gabriela ingresó en 2026-2: su evaluación académica aún no aplica; no se trata como información faltante."),
    ("12_sin_acceso", "Sin acceso", "Tutora", "4", "CA-06",
     "Si la tutora abre un expediente que no le corresponde, no ve ningún dato y el intento queda registrado."),
    ("13_estudiante_mi_expediente", "Mi expediente", "Estudiante Paula Ortega", "4 y 5", "RN-06 · CA-15",
     "La estudiante ve solo su expediente, con sus motivos en lenguaje claro y respetuoso."),
]

CSS = """
@page { size: letter; margin: 1.05in 0.85in 0.8in 0.85in;
  @bottom-left { content: "Universidad Tecnológica de la Mixteca · Ingeniería de Software · Noviembre 2026"; font: 8pt Helvetica, Arial, sans-serif; color: #6b7a86; }
  @bottom-right { content: "Página " counter(page); font: 8pt Helvetica, Arial, sans-serif; color: #6b7a86; } }
html { font: 10pt/1.45 Helvetica, Arial, "Liberation Sans", sans-serif; color: #1f2a33; }
.banda { position: fixed; top: -1.05in; left: -0.85in; width: 8.5in; height: 0.62in; background: #14284b;
  border-bottom: 5px solid #2a7f8f; color: #fff; font-weight: 700; font-size: 9.5pt; padding: 0.24in 0 0 0.85in; box-sizing: border-box; }
h1 { color: #14284b; font-size: 22pt; margin: 0 0 4pt; }
.sub { color: #5b6b78; font-size: 11pt; margin: 0 0 2pt; }
h2 { color: #14284b; font-size: 14pt; margin: 18pt 0 6pt; }
h3 { color: #14284b; font-size: 11pt; margin: 12pt 0 4pt; }
p { margin: 0 0 6pt; }
.nota { background: #eaf0f3; padding: 8pt 10pt; font-style: italic; color: #4a5a66; margin: 10pt 0; }
.pide { background: #fdf3e1; border-left: 4px solid #c98a1b; padding: 8pt 10pt; margin: 10pt 0; }
table { width: 100%; border-collapse: collapse; margin: 4pt 0 8pt; font-size: 9pt; page-break-inside: auto; }
th { background: #14284b; color: #fff; text-align: left; padding: 4pt 6pt; font-weight: 700; }
td { padding: 4pt 6pt; border: 1px solid #c9d5dc; vertical-align: top; }
tr:nth-child(even) td { background: #eef3f6; }
tr { page-break-inside: avoid; }
ol, ul { margin: 0 0 6pt 16pt; padding: 0; }
.pantalla { page-break-before: always; }
.pantalla h2 { margin-top: 0; }
.meta { color: #5b6b78; font-size: 9pt; margin-bottom: 4pt; }
.alta { width: 100%; max-height: 4.55in; object-fit: contain; border: 1px solid #c9d5dc; display: block; }
.par { display: flex; gap: 0.14in; margin-top: 8pt; }
.par figure { margin: 0; flex: 1; }
.par img { width: 100%; max-height: 2.35in; object-fit: contain; border: 1px solid #c9d5dc; display: block; }
figcaption { font-size: 8pt; color: #5b6b78; margin-top: 2pt; }
.cap { font-size: 8pt; color: #5b6b78; margin-top: 2pt; }
.salto { page-break-before: always; }
.figma { background: #e8f3f5; border-left: 4px solid #2a7f8f; padding: 8pt 10pt; margin: 10pt 0; }
.figma a { color: #14284b; font-weight: 700; }
.url { font-size: 7pt; color: #5b6b78; word-break: break-all; }
.firmas { page-break-inside: avoid; }
.junto { page-break-inside: avoid; }
h2, h3, .meta { break-after: avoid; }
thead { display: table-header-group; }
.op { margin: 0 0 3pt; }
.obs { border: 1px solid #c9d5dc; height: 0.9in; padding: 4pt 6pt; color: #5b6b78; font-size: 9pt; margin: 6pt 0 0; }
.fir { display: flex; gap: 0.6in; margin-top: 0.75in; }
.fir > div { flex: 1; font-size: 9.5pt; line-height: 1.5; }
.linea { border-top: 1px solid #1f2a33; margin-bottom: 4pt; }
"""


def tabla(enc, filas):
    h = "".join(f"<th>{x}</th>" for x in enc)
    b = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in f) + "</tr>" for f in filas)
    return f"<table><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>"


def tarea(n, titulo, pantallas, req, normal, fallas):
    ol = "".join(f"<li>{x}</li>" for x in normal)
    return (f"<h3>Tarea {n} · {titulo}</h3><p class='meta'>Pantallas {pantallas} · {req}</p>"
            f"<p><b>Flujo normal</b></p><ol>{ol}</ol>"
            + tabla(["Falla", "Cómo responde el sistema"], fallas))


def cuerpo():
    h = ["<div class='banda'>Incremento E2 · Sistema de Seguimiento de Tutorías</div>",
         "<h1>Prototipos y descripción de procesos</h1>",
         "<p class='sub'>Proceso principal del incremento E2 · Prototipos de baja, media y alta fidelidad</p>",
         "<p class='sub'>Líder de equipo: Zair de Jesus Vazquez Moreno · Fecha: 29 de noviembre de 2026 · Base: SRS v1.3</p>",
         "<div class='nota'>Documento para revisión de la clienta. Describe el proceso principal que se construirá y se "
         "someterá a su comprobación: permisos por perfil, importación completa o reversión si falla y aplicación de RN-06 "
         "y RN-07. No agrega funciones fuera del SRS. Todos los datos son ficticios.</div>"]

    h.append("<h2>1. Qué necesitamos de usted</h2>")
    h.append("<div class='pide'><b>Ninguna aprobación nueva de alcance.</b> Le compartimos los prototipos para que pueda "
             "comentarlos antes de construir. Si no tiene observaciones, continuaremos con este diseño. Solo un punto admite su "
             "decisión: la redacción del texto que ve el estudiante (problema 5 de la sección 6).</div>")

    h.append("<h2>2. Proceso principal</h2>")
    h.append("<p>El proceso principal se compone de cinco tareas. Cada una se relaciona con pantallas del prototipo, requisitos del SRS "
             "y criterios de aceptación.</p>")
    h.append(tabla(["Tarea", "Qué permite comprobar", "Pantallas", "Requisitos", "Criterios"], [
        ["1. Iniciar sesión", "Cada perfil entra con su cuenta de prueba", "01, 02", "RNF-01", "—"],
        ["2. Importar estudiantes", "Importación completa o reversión si falla", "03 a 07", "RF-IMP-01 a 08, RNF-02", "CA-01, CA-02"],
        ["3. Importar antecedentes", "Importación completa o reversión si falla", "08", "RF-IMP-01 a 08", "CA-03, CA-04"],
        ["4. Permisos por perfil", "Cada perfil ve y hace solo lo que le corresponde", "03, 09, 12, 13", "SRS §7, RNF-01", "CA-06"],
        ["5. Aplicar RN-06 y RN-07", "Evaluación incompleta frente a aún no aplicable", "10, 11, 13", "RN-06 a RN-08, IND-01 a 04", "CA-09, CA-10, CA-15"],
    ]))

    h.append("<h2>3. Niveles de fidelidad</h2>")
    h.append(tabla(["Nivel", "Qué muestra", "Para qué sirve"], [
        ["Baja", "Distribución de la pantalla: bloques, títulos y botones; el texto aparece como líneas grises.", "Acordar qué va en cada pantalla y en qué orden."],
        ["Media", "La misma estructura con los textos y datos reales, en escala de grises.", "Revisar contenido, mensajes y reglas sin distraerse con colores."],
        ["Alta", "Diseño final con colores, tipografía e indicadores de estado.", "Ver cómo se verá la aplicación."],
    ]))
    h.append("<p>Datos de prueba: los del prototipo v3 y de los criterios de aceptación (campus OAX, fecha de prueba 3 nov 2026, "
             "periodo actual 2026-2, último periodo concluido 2026-1). Las pantallas se presentan en el anexo, una por página, en sus tres niveles.</p>")

    h.append(f"<div class='figma'><b>Prototipo navegable en Figma:</b> <a href='{FIGMA}'>abrir el prototipo</a>. "
             "Se abre en el navegador, sin cuenta. A la izquierda se elige el flujo: 1 · Coordinación (importar CSV), "
             "2 · Tutora (permisos y RN-06 / RN-07) y 3 · Estudiante (mi expediente). Al hacer clic en una zona vacía, "
             "Figma resalta los elementos que se pueden presionar.<br><span class='url'>" + FIGMA.replace("&", "&amp;") + "</span></div>")
    h.append("<h3>Recorrido entre pantallas</h3>")
    h.append(tabla(["Desde", "Acción", "Hacia"], [
        ["01 Inicio de sesión", "Entrar con datos incorrectos / correctos", "02 Error / vista de su perfil"],
        ["03 Estudiantes del campus", "Pestaña «Importar CSV»", "04 Importar"],
        ["04 Archivo rechazado", "Validar el archivo corregido", "05 Vista previa"],
        ["05 Vista previa", "Confirmar importación", "06 Completado, o 07 Reversión si falla"],
        ["06 Completado", "Continuar con el paso 2", "08 Importar antecedentes"],
        ["09 Mis estudiantes", "Abrir a Diego / a Gabriela", "10 Incompleta / 11 Aún no aplicable"],
        ["09 Mis estudiantes", "Abrir por matrícula un expediente ajeno", "12 Sin acceso"],
    ]))

    h.append("<h2>4. Descripción de los procesos</h2>")
    h.append(tarea(1, "Iniciar sesión", "01 y 02", "RNF-01", [
        "La persona escribe su correo institucional de prueba y su contraseña.",
        "El sistema verifica la cuenta y abre la vista de su perfil: coordinación → «Estudiantes»; tutor → «Mis estudiantes»; estudiante → «Mi expediente».",
        "Arriba se muestran el nombre, el perfil, el periodo actual y el último concluido, calculados con la fecha y el catálogo (RNF-08)."],
        [["Correo o contraseña incorrectos", "Mensaje «Correo o contraseña incorrectos», sin indicar cuál falló, para no revelar qué cuentas existen (pantalla 02)."],
         ["Sesión vencida o cerrada", "Regresa al inicio de sesión; no se muestra ningún dato."],
         ["Entrar a una dirección sin iniciar sesión", "El servidor rechaza la petición y redirige al inicio de sesión."]]))
    h.append(tarea(2, "Importar estudiantes (todo o nada)", "03 a 07", "RF-IMP-01 a 08, RNF-02 · CA-01, CA-02", [
        "La coordinación entra a «Importar CSV», paso 1, y selecciona el archivo de estudiantes de su sede.",
        "Pulsa «Validar»: el sistema revisa todas las filas antes de guardar nada.",
        "Si no hay errores, muestra la vista previa y el botón «Confirmar importación» (pantalla 05).",
        "Al confirmar, las filas se guardan juntas en una sola operación; los estudiantes nuevos quedan «Pendiente de asignación» (pantalla 06).",
        "La importación queda registrada en la bitácora de la sede."],
        [["Errores en el archivo: campus desconocido, campo vacío, correo inválido, periodo fuera del catálogo, duplicado, estado no válido u otra sede", "Se rechaza el archivo completo con reporte de fila, campo, motivo y cómo corregirlo; total antes y después: 8 → 8 (pantalla 04, CA-01)."],
         ["Encabezados o número de columnas distintos", "Se rechaza el archivo e indica las columnas acordadas."],
         ["La matrícula ya existe en el sistema", "Es error; no se sobrescribe (RF-IMP-06)."],
         ["Falla mientras se guarda (otra persona registró la misma matrícula entre la validación y la confirmación, o se pierde la conexión con la base de datos)", "Se revierten todos los cambios: 0 filas incorporadas, total 8 → 8; se pide volver a validar (pantalla 07)."],
         ["Intento de importar sin permiso (tutor, estudiante, coordinación nacional u otra sede)", "La opción no aparece en su menú y, si se intenta por otra vía, el servidor la rechaza."]]))
    h.append(tarea(3, "Importar antecedentes académicos (todo o nada)", "08", "RF-IMP-01 a 08 · CA-03, CA-04", [
        "Igual que la tarea 2, en el paso 2 y después de importar estudiantes.",
        "Al terminar, cada expediente muestra sus antecedentes y se recalcula su situación (Mario Gil Reyes queda con «Evaluación incompleta» porque le falta 2026-1, CA-04)."],
        [["Promedio fuera de 0 a 10 o con coma decimal, materias no enteras, cursadas menor que 1, reprobadas mayores que cursadas, duplicados o estudiante inexistente", "Se rechaza el archivo completo con 7 errores; antecedentes 13 → 13 (CA-03)."],
         ["Antecedente del mismo estudiante y periodo ya existente", "Es error; no se sobrescribe."],
         ["Falla al guardar", "Se revierte todo, como en la tarea 2."]]))
    h.append(tarea(4, "Permisos por perfil", "03, 09, 12 y 13", "SRS §7, RNF-01 · CA-06", [
        "Coordinación de campus: estudiantes de su sede; importar CSV de su sede.",
        "Tutor: solo sus estudiantes con asignación activa, con motivos e indicadores.",
        "Estudiante: solo su expediente, con motivos en lenguaje claro y respetuoso.",
        "Coordinación nacional: consulta de toda la red; no importa ni modifica.",
        "Los permisos se revisan en el servidor en cada operación, no solo ocultando botones."],
        [["Un tutor abre por matrícula un expediente ajeno (Lucía Herrera intenta abrir a Carla Jiménez, asignada a Raúl Mendoza)", "Pantalla «Sin acceso», sin ningún dato del estudiante (pantalla 12); el intento queda registrado como evidencia."],
         ["Una coordinación intenta ver estudiantes de otra sede", "Rechazado por el servidor."],
         ["Un estudiante intenta ver otro expediente", "Rechazado; solo ve el suyo."]]))
    h.append("<div class='junto'><h3>Tarea 5 · Aplicar RN-06 y RN-07 en el expediente</h3><p class='meta'>Pantallas 10, 11 y 13 · RN-06 a RN-08, IND-01 a 04 · CA-09, CA-10, CA-15</p>")
    h.append("<p>Con último periodo concluido 2026-1, el sistema decide así:</p>")
    h.append(tabla(["Situación del estudiante", "Resultado", "Ejemplo"], [
        ["Ingresó en 2026-1 o antes y no tiene antecedente de 2026-1", "<b>Evaluación incompleta</b> (RN-06): promedio y reprobadas no se evalúan ni se sustituyen con un periodo anterior.", "Diego Morales (CA-10), Paula Ortega (CA-15)"],
        ["Ingresó después de 2026-1 (en 2026-2)", "<b>Evaluación académica aún no aplicable</b> (RN-07): no es información faltante.", "Gabriela Ramos (CA-09)"],
        ["En ambos casos", "Inasistencias (RN-03) y acuerdos vencidos (RN-04) sí se evalúan; sin motivos no se muestra «sin problemas» (RN-08).", "Paula requiere atención por 2 inasistencias"],
    ]) + "</div>")
    h.append("<p>Los indicadores muestran leyendas cuando no hay datos («Sin información suficiente», «Sin sesiones celebradas», «No aplica»), nunca un cero, "
             "y la evolución indica qué periodos compara (Diego: 2025-1 → 2025-2, +0.6).</p>")
    h.append(tabla(["Falla", "Cómo responde el sistema"], [
        ["Se importa después el antecedente que faltaba", "Deja de mostrarse «Evaluación incompleta» y se evalúan RN-01 y RN-02 con ese periodo."],
        ["Concluye un nuevo periodo", "El último periodo concluido se recalcula con la fecha y el catálogo (RNF-08)."]]))

    h.append("<h2>5. Pruebas sobre los prototipos</h2>")
    h.append("<p>Antes de construir, el equipo revisó cada pantalla contra el SRS y el prototipo v3:</p>")
    h.append(tabla(["Revisión", "Resultado"], [
        ["Los 7 errores de cada archivo coinciden con los del prototipo v3 y con CA-01 y CA-03", "Coinciden (filas 3 a 9 en ambos archivos)."],
        ["Los totales antes y después coinciden con lo acordado", "Estudiantes 8 → 8 (rechazo), 8 → 12 (éxito); antecedentes 13 → 13."],
        ["Las situaciones de los estudiantes coinciden con las reglas RN-01 a RN-11", "Coinciden para los 8 estudiantes de OAX."],
        ["Ninguna pantalla agrega funciones fuera del SRS", "Sin funciones nuevas; los problemas detectados se listan en la sección 6."]]))

    h.append("<h2>6. Problemas identificados</h2>")
    h.append(tabla(["#", "Problema", "Acción propuesta", "¿Requiere su aprobación?"], [
        ["1", "El SRS enviado dice «Versión 1.2» en la primera página, pero su control de cambios incluye la fila 1.3 sin fecha.", "La versión vigente es la 1.3, sin cambios de requisitos. En la versión 1.4 se corrigen la leyenda y las fechas.", "No. Es una corrección editorial."],
        ["2", "Los datos ficticios del prototipo v3 incluyen una tutora llamada «Elena Vargas» (PUE), igual que su nombre.", "Cambiar ese nombre ficticio en los datos de prueba del incremento, para que no se confunda con una persona real.", "No. Solo cambia un dato ficticio."],
        ["3", "El SRS no dice qué pasa si otra persona registra la misma matrícula entre la validación y la confirmación.", "Se vuelve a validar al guardar y, si hay conflicto, se revierte todo (pantalla 07). Se deriva de RF-IMP-06, RF-IMP-07 y RNF-02.", "No. Aplica reglas ya acordadas; se informa para su conocimiento."],
        ["4", "En la lista del tutor, un estudiante con dos motivos ocupa dos renglones (pantalla 09) y el segundo parece de otro estudiante.", "En la aplicación, los motivos de un mismo estudiante se mostrarán dentro de la misma fila.", "No. Es un ajuste de diseño."],
        ["5", "El texto que ve el estudiante («Tu tutor quiere acompañarte…») es una propuesta del equipo para cumplir RF-ATN-02.", "Se usará este texto salvo que usted indique otro.", "Sí, solo si desea cambiar la redacción."],
        ["6", "El SRS pide evidencia de los accesos rechazados (pantalla 12), pero no dice dónde se consultan.", "Se registrarán en la bitácora, con sus mismos permisos: coordinación de su sede y coordinación nacional.", "No. Sigue la tabla de permisos de la bitácora."],
    ]))

    h.append("<h2>7. Siguiente paso</h2>")
    h.append("<p>Con estos prototipos se construirá el incremento E2 (NestJS, PostgreSQL y node-postgres). Cuando esté listo, le avisaremos por el mismo hilo "
             "para que compruebe las cinco tareas; el resultado se registrará en el acta de aceptación, junto con el código en GitHub y los resultados de las pruebas.</p>")

    h.append("<section class='firmas'><h2>8. Revisión y firmas</h2>"
             "<p>La firma del líder confirma que el documento describe el diseño que el equipo construirá. La firma de la clienta "
             "confirma que revisó los prototipos y la descripción de procesos; no constituye la aceptación de la aplicación, "
             "que se registrará en el acta de aceptación del incremento.</p>"
             "<p class='op'><b>Resultado de la revisión de la clienta:</b></p>"
             "<p class='op'>☐ Sin observaciones: se continúa con este diseño.</p>"
             "<p class='op'>☐ Con observaciones (anotarlas abajo o en el hilo de seguimiento).</p>"
             "<div class='obs'>Observaciones:</div>"
             "<div class='fir'>"
             "<div><div class='linea'></div><b>Zair de Jesus Vazquez Moreno</b><br>Líder de equipo · Equipo 3<br>Fecha: ____________________</div>"
             "<div><div class='linea'></div><b>Elena Vargas</b><br>Clienta<br>Fecha: ____________________</div>"
             "</div></section>")

    h.append("<h2 class='salto'>Anexo · Pantallas en baja, media y alta fidelidad</h2>")
    h.append("<p>Cada página muestra una pantalla: arriba en alta fidelidad y abajo en baja y media fidelidad. El prototipo navegable está en Figma (enlace en la sección 3).</p>")
    h.append(tabla(["#", "Pantalla", "Perfil", "Tarea", "Criterio"],
                   [[n[:2], t, r, ta, c] for n, t, r, ta, c, _ in PANTALLAS]))
    for n, t, r, ta, c, d in PANTALLAS:
        h.append(
            f"<section class='pantalla'><h2>Pantalla {n[:2]} · {t}</h2>"
            f"<p class='meta'>Perfil: {r} · Tarea {ta} · {c}</p><p>{d}</p>"
            f"<img class='alta' src='pantallas/3_alta_fidelidad/{n}.svg'><p class='cap'>Alta fidelidad</p>"
            f"<div class='par'><figure><img src='pantallas/1_baja_fidelidad/{n}.svg'><figcaption>Baja fidelidad</figcaption></figure>"
            f"<figure><img src='pantallas/2_media_fidelidad/{n}.svg'><figcaption>Media fidelidad</figcaption></figure></div></section>")
    return "".join(h)


if __name__ == "__main__":
    salida = Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI / "Prototipos_y_Procesos.pdf"
    html = f"<!doctype html><html lang='es'><head><meta charset='utf-8'><title>Prototipos y descripción de procesos</title><style>{CSS}</style></head><body>{cuerpo()}</body></html>"
    HTML(string=html, base_url=str(AQUI)).write_pdf(salida)
    print("PDF:", salida)
