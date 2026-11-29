#!/usr/bin/env python3
"""Genera las pantallas del proceso principal como SVG para importarlas en Figma.

Uso:  python3 _generar_pantallas.py      (escribe los SVG en ./pantallas/)

Cada pantalla es un marco de escritorio de 1280 px de ancho. Los textos, colores
y datos salen del prototipo v3 (revisado por la clienta) y de los criterios de
aceptación del SRS. En Figma cada grupo aparece con el nombre de su atributo id.
"""
from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).resolve().parent / "pantallas"

# Paleta del prototipo v3 (tema claro)
INK, MUT, BG, PN, LN = "#17313b", "#587079", "#eef2f4", "#ffffff", "#d3dce1"
AC, ACS = "#b5235a", "#f9e3ec"
OK, OKS, WN, WNS, ER, ERS = "#1f7a5a", "#dff1ea", "#9a5b00", "#fbecd2", "#b3261e", "#fbe1df"
BADGE = {"r": (ERS, ER), "o": (OKS, OK), "w": (WNS, WN), "n": (BG, MUT)}
SANS, SERIF = "Figtree", "Bitter"
W = 1280
X0, CW = 90, 1100  # columna de contenido (max-width 1100 como en el v3)

# Fidelidad: "baja" (boceto), "media" (estructura en grises), "alta" (diseño final)
MODE = "alta"
FIDELIDAD = {
    "baja": dict(carpeta="1_baja_fidelidad", fuente="Balsamiq Sans", titulo="Balsamiq Sans",
                 colores={INK: "#333333", MUT: "#777777", BG: "#ffffff", PN: "#ffffff", LN: "#555555",
                          AC: "#555555", ACS: "#eeeeee", OK: "#333333", OKS: "#f2f2f2", WN: "#333333",
                          WNS: "#f2f2f2", ER: "#333333", ERS: "#f2f2f2"}),
    "media": dict(carpeta="2_media_fidelidad", fuente="Inter", titulo="Inter",
                  colores={INK: "#222222", MUT: "#6b6b6b", BG: "#f2f2f2", PN: "#ffffff", LN: "#c9c9c9",
                           AC: "#3d3d3d", ACS: "#e4e4e4", OK: "#2e2e2e", OKS: "#e2e2e2", WN: "#2e2e2e",
                           WNS: "#ebebeb", ER: "#2e2e2e", ERS: "#dcdcdc"}),
    "alta": dict(carpeta="3_alta_fidelidad", fuente=SANS, titulo=SERIF, colores={}),
}


def tw(text, size, bold=False):
    """Ancho aproximado de un texto en Figtree."""
    return len(text) * size * (0.54 if bold else 0.52)


class Screen:
    def __init__(self, name, title):
        self.name, self.title = name, title
        self.el, self.y, self._ids = [], 0, {}

    def uid(self, base):
        n = self._ids.get(base, 0) + 1
        self._ids[base] = n
        return base if n == 1 else f"{base}-{n}"

    # --- primitivas -------------------------------------------------------
    def rect(self, x, y, w, h, fill, stroke=None, r=0, **kw):
        s = f' stroke="{stroke}"' if stroke else ""
        extra = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in kw.items())
        self.el.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"{s}{extra}/>')

    def text(self, x, y, t, size=15, fill=INK, weight=400, family=SANS, anchor="start"):
        if MODE == "baja" and weight < 600 and size < 17 and t.strip() and t not in ("•", "—"):
            w = tw(t, size)
            bx = x - w if anchor == "end" else x - w / 2 if anchor == "middle" else x
            self.el.append(f'<rect x="{bx:.0f}" y="{y - size * 0.62:.0f}" width="{w:.0f}" height="{size * 0.55:.0f}" rx="3" fill="#cfcfcf"/>')
            return
        a = f' text-anchor="{anchor}"' if anchor != "start" else ""
        self.el.append(
            f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" fill="{fill}"{a}>{escape(t)}</text>'
        )

    def group(self, gid, fn):
        self.el.append(f'<g id="{self.uid(gid)}">')
        fn()
        self.el.append("</g>")

    # --- componentes ------------------------------------------------------
    def badge(self, x, y, t, kind):
        bg, fg = BADGE[kind]
        w = tw(t, 12, True) + 18
        self.rect(x, y, w, 22, bg, r=11)
        self.text(x + 9, y + 15, t, 12, fg, 600)
        return w

    def button(self, x, y, t, primary=True, gid="boton"):
        w = tw(t, 15, True) + 28

        def f():
            if primary:
                self.rect(x, y, w, 36, AC, AC, r=6)
                self.text(x + 14, y + 23, t, 15, "#ffffff", 600)
            else:
                self.rect(x, y, w, 36, PN, LN, r=6)
                self.text(x + 14, y + 23, t, 15, AC, 600)

        self.group(gid, f)
        return w

    def field(self, x, y, w, label, value, placeholder=False, gid="campo"):
        def f():
            self.text(x, y + 12, label, 12, MUT)
            self.rect(x, y + 18, w, 36, PN, LN, r=6)
            self.text(x + 10, y + 41, value, 15, MUT if placeholder else INK)

        self.group(gid, f)

    def msg(self, x, y, w, lines, kind="e", gid="mensaje"):
        bg, fg = {"e": (ERS, ER), "k": (OKS, OK), "w": (WNS, WN)}[kind]
        h = 18 + 22 * len(lines)

        def f():
            self.rect(x, y, w, h, bg, r=6)
            for i, (t, b) in enumerate(lines):
                self.text(x + 14, y + 26 + 22 * i, t, 14, fg, 700 if b else 400)

        self.group(gid, f)
        return h

    def card(self, title, body_h, gid, draw, sub=None):
        y0 = self.y
        head = 44 if title else 16
        if sub:
            head += 20

        def f():
            self.rect(X0, y0, CW, head + body_h + 14, PN, LN, r=8)
            if title:
                self.text(X0 + 16, y0 + 30, title, 17, INK, 700, SERIF)
            if sub:
                self.text(X0 + 16, y0 + 52, sub, 13, MUT)
            draw(y0 + head)

        self.group(gid, f)
        self.y = y0 + head + body_h + 14 + 16

    def table(self, x, y, cols, rows, row_h=38):
        """cols: [(encabezado, ancho)]; celda = str o lista de (texto, tipo) para insignias."""
        cx = x
        for h, w in cols:
            self.text(cx + 8, y + 18, h, 12, MUT, 600)
            cx += w
        total = sum(w for _, w in cols)
        self.rect(x, y + 28, total, 1, LN)
        for i, r in enumerate(rows):
            ry = y + 29 + i * row_h
            cx = x
            for (h, w), cell in zip(cols, r):
                if isinstance(cell, list):
                    bx = cx + 8
                    for t, k in cell:
                        bx += self.badge(bx, ry + 8, t, k) + 4
                elif isinstance(cell, tuple):
                    self.text(cx + 8, ry + 24, cell[0], 14, cell[1], cell[2] if len(cell) > 2 else 400)
                else:
                    self.text(cx + 8, ry + 24, cell, 14)
                cx += w
            self.rect(x, ry + row_h, total, 1, LN)
        return 29 + len(rows) * row_h

    # --- marco de la aplicación ------------------------------------------
    def chrome(self, user, role, tabs, active):
        def head():
            self.rect(0, 0, W, 60, INK)
            self.text(24, 37, "Seguimiento de Tutorías", 20, BG, 700, SERIF)
            self.text(W - 150, 36, f"{user} · {role}", 14, BG, 400, anchor="end")
            self.rect(W - 132, 14, 108, 32, INK, "#587079", r=6)
            self.text(W - 78, 35, "Cerrar sesión", 13, BG, 600, anchor="middle")

        self.group("encabezado", head)

        def per():
            self.rect(0, 60, W, 34, PN)
            self.rect(0, 93, W, 1, LN)
            self.text(24, 82, "Periodo actual: 2026-2 · Último periodo concluido: 2026-1 · Fecha vigente: 3 nov 2026 (calculado con el catálogo, RNF-08)", 13, MUT)

        self.group("barra-periodo", per)

        def nav():
            x = 24
            for i, t in enumerate(tabs):
                on = i == active
                w = tw(t, 15, on) + 24
                self.text(x + 12, 124, t, 15, INK if on else MUT, 600 if on else 400)
                if on:
                    self.rect(x, 134, w, 3, AC)
                x += w + 4
            self.rect(0, 137, W, 1, LN)

        self.group("pestanas", nav)
        self.y = 162

    def page_title(self, t, sub=None):
        self.text(X0, self.y + 24, t, 24, INK, 700, SERIF)
        self.y += 34
        if sub:
            self.text(X0, self.y + 16, sub, 14, MUT)
            self.y += 26
        self.y += 12

    def svg(self, min_h=800):
        h = max(min_h, self.y + 40)
        body = "\n".join(self.el)
        cfg = FIDELIDAD[MODE]
        for old, new in cfg["colores"].items():
            body = body.replace(f'"{old}"', f'"{new}"')
        body = body.replace(f'font-family="{SERIF}"', f'font-family="{cfg["titulo"]}"')
        body = body.replace(f'font-family="{SANS}"', f'font-family="{cfg["fuente"]}"')
        bg = cfg["colores"].get(BG, BG)
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{h}" viewBox="0 0 {W} {h}">\n'
            f"<title>{escape(self.title)}</title>\n"
            f'<rect id="fondo" x="0" y="0" width="{W}" height="{h}" fill="{bg}"/>\n{body}\n</svg>\n'
        )


# ---------------------------------------------------------------------------
# Datos (los mismos del prototipo v3 y de los CA)
# ---------------------------------------------------------------------------
TABS_CC = ["Estudiantes", "Importar CSV"]
TABS_TUT = ["Mis estudiantes"]
TABS_EST = ["Mi expediente"]

OAX = [
    ("00260101", "Carla Jiménez Ríos", "2025-1", "Raúl Mendoza", [("Sin motivos de atención", "n")]),
    ("00260102", "Gabriela Ramos Torres", "2026-2", "Lucía Herrera", [("Evaluación académica aún no aplicable", "w")]),
    ("00260103", "Diego Morales Sánchez", "2025-1", "Lucía Herrera", [("Evaluación incompleta", "w")]),
    ("00260104", "Héctor López Medina", "2025-2", "Raúl Mendoza", [("Sin motivos de atención", "n"), ("Pendiente de programación", "w")]),
    ("00260106", "Paula Ortega Ruiz", "2026-1", "Raúl Mendoza", [("Requiere atención", "r"), ("Evaluación incompleta", "w")]),
    ("00260107", "Mario Gil Reyes", "2025-1", "Raúl Mendoza", [("Requiere atención", "r"), ("Evaluación incompleta", "w")]),
    ("00260120", "Sofía Cruz Pérez", "2025-2", "Lucía Herrera", [("Requiere atención", "r")]),
    ("00250130", "Tomás Aguilar Vera", "2025-1", "—", [("EGRESADO", "n")]),
]
NUEVOS = [
    ("00260105", "Ana Cruz López", "ana.cruz@mixteca.edu.mx"),
    ("00260108", "Luis Pérez", "luis.perez@mixteca.edu.mx"),
    ("00260109", "Rosa Díaz", "rosa.diaz@mixteca.edu.mx"),
    ("00260110", "Iván Soto", "ivan.soto@mixteca.edu.mx"),
]
ERR_EST = [
    ("3", "campus", "Campus desconocido (XXX)", "Usa OAX, PUE o VER"),
    ("4", "nombre_completo", "Campo vacío", "Escribe el nombre completo"),
    ("5", "correo_institucional", "Correo inválido (luis.perez#mixteca)", "Usa el formato nombre@dominio"),
    ("6", "periodo_ingreso", "Periodo fuera del catálogo (2027-1)", "Usa un periodo de 2025-1 a 2026-2"),
    ("7", "matricula", "Duplicado dentro del archivo (fila 2)", "Deja una sola fila por estudiante"),
    ("8", "estado", "Estado fuera del catálogo (SUSPENDIDO)", "Usa ACTIVO, BAJA o EGRESADO"),
    ("9", "campus", "Campus de otra sede (PUE)", "Importa solo estudiantes de OAX"),
]
ERR_ANT = [
    ("3", "columnas", "Se esperaban 6 columnas y hay 7", "Si el promedio usa coma decimal, cámbiala por punto"),
    ("4", "promedio", "Promedio fuera de 0 a 10 (11)", "Corrige el promedio"),
    ("5", "materias_cursadas", "Debe ser un número entero (6.5)", "Escribe un entero"),
    ("6", "materias_cursadas", "Materias cursadas menor que 1 (0)", "Debe ser 1 o más"),
    ("7", "matricula", "Duplicado dentro del archivo (fila 4)", "Deja un solo registro por periodo"),
    ("8", "materias_reprobadas", "Reprobadas fuera de 0..cursadas (8 de 6)", "No puede superar las cursadas"),
    ("9", "matricula", "Estudiante inexistente (00269999)", "Importa primero el archivo de estudiantes"),
]


def stepper(s, active):
    def f():
        x = X0
        for i, t in enumerate(["Paso 1 · Estudiantes", "Paso 2 · Antecedentes"]):
            on = i == active
            w = tw(t, 14, True) + 52
            s.rect(x, s.y, w, 34, ACS if on else PN, AC if on else LN, r=17)
            s.rect(x + 8, s.y + 7, 20, 20, AC if on else LN, r=10)
            s.text(x + 18, s.y + 22, str(i + 1), 12, "#ffffff" if on else MUT, 700, anchor="middle")
            s.text(x + 36, s.y + 22, t, 14, AC if on else MUT, 600)
            x += w + 12

    s.group("pasos-importacion", f)
    s.y += 50


def file_card(s, filename, step_label, counter):
    def body(y):
        s.text(X0 + 16, y + 4, f"Archivo CSV de {step_label} (separado por comas, UTF-8, columnas en el orden acordado).", 14, MUT)
        s.field(X0 + 16, y + 16, 560, "Archivo", filename, gid="campo-archivo")
        bx = X0 + 592
        bx += s.button(bx, y + 34, "Seleccionar archivo", False, "boton-seleccionar") + 10
        s.button(bx, y + 34, "Validar", True, "boton-validar")
        s.text(X0 + CW - 16, y + 57, counter, 13, MUT, anchor="end")

    s.card("Archivo a importar", 80, "tarjeta-archivo", body)


# ---------------------------------------------------------------------------
# Pantallas
# ---------------------------------------------------------------------------
def p01_login(error=False):
    s = Screen("02_inicio_sesion_error" if error else "01_inicio_sesion", "Inicio de sesión")
    s.y = 0

    def brand():
        s.rect(0, 0, W, 60, INK)
        s.text(24, 37, "Seguimiento de Tutorías", 20, BG, 700, SERIF)

    s.group("encabezado", brand)
    cx, cw = 430, 420
    top = 110

    def card():
        h = 386 if error else 310
        s.rect(cx, top, cw, h, PN, LN, r=10)
        s.text(cx + 32, top + 52, "Iniciar sesión", 26, INK, 700, SERIF)
        s.text(cx + 32, top + 80, "Usa tu cuenta institucional de prueba.", 14, MUT)
        y = top + 100
        if error:
            s.msg(cx + 32, y, cw - 64, [("Correo o contraseña incorrectos.", True), ("Revisa los datos e inténtalo de nuevo.", False)], "e", "mensaje-error")
            y += 76
        s.field(cx + 32, y, cw - 64, "Correo institucional", "lucia.herrera@tutorias.test", gid="campo-correo")
        s.field(cx + 32, y + 70, cw - 64, "Contraseña", "••••••••", gid="campo-contrasena")

        def btn():
            s.rect(cx + 32, y + 146, cw - 64, 40, AC, AC, r=6)
            s.text(cx + cw / 2, y + 172, "Entrar", 16, "#ffffff", 700, anchor="middle")

        s.group("boton-entrar", btn)

    s.group("tarjeta-inicio-sesion", card)
    ty = top + (406 if error else 330)

    def cuentas():
        s.rect(cx, ty, cw, 196, PN, LN, r=10)
        s.text(cx + 24, ty + 30, "Cuentas de prueba (fase 1, sin SSO)", 15, INK, 700)
        rows = [
            ("Coordinación de campus OAX", "coord.oax@tutorias.test"),
            ("Coordinación nacional", "coord.nacional@tutorias.test"),
            ("Tutora · Lucía Herrera (OAX)", "lucia.herrera@tutorias.test"),
            ("Tutor · Raúl Mendoza (OAX)", "raul.mendoza@tutorias.test"),
            ("Estudiante · Paula Ortega Ruiz", "00260106@tutorias.test"),
        ]
        for i, (r, c) in enumerate(rows):
            s.text(cx + 24, ty + 60 + 26 * i, r, 13, INK)
            s.text(cx + cw - 24, ty + 60 + 26 * i, c, 13, MUT, anchor="end")

    s.group("cuentas-de-prueba", cuentas)
    s.y = ty + 196
    return s


def p03_cc_estudiantes():
    s = Screen("03_coordinacion_estudiantes", "Coordinación OAX · Estudiantes")
    s.chrome("Coordinación OAX", "Coordinación de campus", TABS_CC, 0)
    s.page_title("Estudiantes · Campus OAX", "8 estudiantes. Solo ves los estudiantes de tu sede.")
    cols = [("Matrícula", 110), ("Nombre", 220), ("Ingreso", 80), ("Estado", 90), ("Tutor", 140), ("Situación", 428)]
    rows = [(m, n, i, "EGRESADO" if t == "—" else "ACTIVO", t, b) for m, n, i, t, b in OAX]

    def body(y):
        s.table(X0 + 16, y, cols, rows)

    s.card(None, 29 + 38 * len(rows), "tabla-estudiantes", body)
    return s


def p04_import_errores():
    s = Screen("04_importar_estudiantes_rechazado", "Importar CSV · archivo rechazado")
    s.chrome("Coordinación OAX", "Coordinación de campus", TABS_CC, 1)
    s.page_title("Importar CSV · Campus OAX")
    stepper(s, 0)
    file_card(s, "estudiantes_oax_con_errores.csv", "estudiantes", "Estudiantes en OAX: 8")
    h = s.msg(X0, s.y, CW, [("Archivo rechazado: 7 errores. No se incorporó ninguna fila.", True),
                            ("Estudiantes en OAX antes del intento: 8 · después del intento: 8. Corrige el archivo y vuelve a validarlo.", False)], "e", "mensaje-rechazo")
    s.y += h + 16
    cols = [("Fila", 60), ("Campo", 190), ("Motivo", 420), ("Cómo corregirlo", 398)]

    def body(y):
        s.table(X0 + 16, y, cols, [(f, (c, INK, 600), (m, ER), k) for f, c, m, k in ERR_EST])

    s.card("Reporte de errores", 29 + 38 * 7, "reporte-errores", body)
    return s


def p05_import_confirmar():
    s = Screen("05_importar_estudiantes_confirmar", "Importar CSV · confirmar")
    s.chrome("Coordinación OAX", "Coordinación de campus", TABS_CC, 1)
    s.page_title("Importar CSV · Campus OAX")
    stepper(s, 0)
    file_card(s, "estudiantes_oax_corregido.csv", "estudiantes", "Estudiantes en OAX: 8")
    h = s.msg(X0, s.y, CW, [("Archivo válido: 4 filas sin errores.", True),
                            ("Revisa la vista previa. Al confirmar, las 4 filas se guardan juntas en una sola operación; si algo falla, no se guarda ninguna.", False)], "k", "mensaje-valido")
    s.y += h + 16
    cols = [("Fila", 60), ("Matrícula", 120), ("Nombre", 200), ("Correo", 280), ("Programa", 130), ("Ingreso", 90), ("Estado", 188)]
    rows = [(str(i + 2), m, n, c, "Computación", "2026-1", "ACTIVO") for i, (m, n, c) in enumerate(NUEVOS)]

    def body(y):
        s.table(X0 + 16, y, cols, rows)
        by = y + 29 + 38 * 4 + 20
        bx = X0 + 16
        bx += s.button(bx, by, "Confirmar importación (4 filas)", True, "boton-confirmar") + 10
        s.button(bx, by, "Cancelar", False, "boton-cancelar")

    s.card("Vista previa", 29 + 38 * 4 + 60, "vista-previa", body)
    return s


def p06_import_exito():
    s = Screen("06_importar_estudiantes_exito", "Importar CSV · importación completada")
    s.chrome("Coordinación OAX", "Coordinación de campus", TABS_CC, 1)
    s.page_title("Importar CSV · Campus OAX")
    stepper(s, 0)
    h = s.msg(X0, s.y, CW, [("Importación completada: 4 estudiantes incorporados en una sola operación.", True),
                            ("Estudiantes en OAX: 8 → 12. Quedó registrado en la bitácora (Coordinación OAX, 3 nov 2026).", False)], "k", "mensaje-exito")
    s.y += h + 16
    cols = [("Matrícula", 130), ("Nombre", 240), ("Ingreso", 100), ("Tutor", 140), ("Situación", 458)]
    rows = [(m, n, "2026-1", "—", [("Pendiente de asignación", "w")]) for m, n, _ in NUEVOS]

    def body(y):
        s.table(X0 + 16, y, cols, rows)
        s.text(X0 + 16, y + 29 + 38 * 4 + 26, "La matrícula se guarda como texto: 00260105 conserva sus ceros iniciales.", 13, MUT)
        s.button(X0 + 16, y + 29 + 38 * 4 + 44, "Continuar con el paso 2 · Antecedentes", True, "boton-paso-2")

    s.card("Estudiantes incorporados", 29 + 38 * 4 + 84, "estudiantes-incorporados", body)
    return s


def p07_import_revertido():
    s = Screen("07_importar_revertido", "Importar CSV · falla y reversión")
    s.chrome("Coordinación OAX", "Coordinación de campus", TABS_CC, 1)
    s.page_title("Importar CSV · Campus OAX")
    stepper(s, 0)
    h = s.msg(X0, s.y, CW, [("No se pudo completar la importación. Se revirtieron todos los cambios.", True),
                            ("Filas incorporadas: 0. Estudiantes en OAX antes: 8 · después: 8.", False),
                            ("Motivo: la matrícula 00260108 se registró en otra sesión mientras confirmabas (fila 3).", False),
                            ("Vuelve a validar el archivo; el sistema volverá a revisar todas las filas.", False)], "e", "mensaje-reversion")
    s.y += h + 16

    def body(y):
        s.text(X0 + 16, y + 4, "Importar es «todo o nada»: el archivo se guarda completo o no se guarda nada.", 14, INK)
        s.text(X0 + 16, y + 28, "Nunca quedan filas sueltas de un intento fallido. El intento queda en la bitácora con su resultado.", 14, MUT)
        s.button(X0 + 16, y + 46, "Volver a validar", True, "boton-revalidar")

    s.card("¿Qué pasó con los datos?", 86, "explicacion-reversion", body)
    return s


def p08_ant_errores():
    s = Screen("08_importar_antecedentes_rechazado", "Importar antecedentes · rechazado")
    s.chrome("Coordinación OAX", "Coordinación de campus", TABS_CC, 1)
    s.page_title("Importar CSV · Campus OAX")
    stepper(s, 1)
    file_card(s, "antecedentes_oax_con_errores.csv", "antecedentes", "Antecedentes en OAX: 13")
    h = s.msg(X0, s.y, CW, [("Archivo rechazado: 7 errores. No se incorporó ninguna fila.", True),
                            ("Antecedentes en OAX antes del intento: 13 · después del intento: 13.", False)], "e", "mensaje-rechazo")
    s.y += h + 16
    cols = [("Fila", 60), ("Campo", 190), ("Motivo", 400), ("Cómo corregirlo", 418)]

    def body(y):
        s.table(X0 + 16, y, cols, [(f, (c, INK, 600), (m, ER), k) for f, c, m, k in ERR_ANT])

    s.card("Reporte de errores", 29 + 38 * 7, "reporte-errores", body)
    return s


def expediente(s, name, info, badges, rule_box, ant_rows, inds):
    s.text(X0, s.y + 14, "← Mis estudiantes", 14, AC, 600)
    s.y += 30
    s.text(X0, s.y + 24, name, 26, INK, 700, SERIF)
    s.y += 36
    s.text(X0, s.y + 14, info, 14, MUT)
    s.y += 26
    bx = X0
    for t, k in badges:
        bx += s.badge(bx, s.y, t, k) + 6
    s.y += 38

    def sit(y):
        s.msg(X0 + 16, y, CW - 32, rule_box, "w", "regla-aplicada")

    s.card("Situación actual", 18 + 22 * len(rule_box), "situacion-actual", sit)
    cols = [("Periodo", 160), ("Promedio", 160), ("Materias cursadas", 200), ("Materias reprobadas", 200), ("", 348)]

    def ant(y):
        s.table(X0 + 16, y, cols, ant_rows)

    s.card("Antecedentes académicos", 29 + 38 * len(ant_rows), "antecedentes", ant)

    def ind(y):
        cw = (CW - 32 - 30) / 4
        for i, (t, v, n) in enumerate(inds):
            x = X0 + 16 + i * (cw + 10)
            s.rect(x, y, cw, 92, PN, LN, r=8)
            s.text(x + 12, y + 24, t, 12, MUT, 600)
            s.text(x + 12, y + 54, v, 18 if len(v) < 22 else 15, INK, 700, SERIF)
            s.text(x + 12, y + 78, n, 12, MUT)

    s.card("Indicadores", 92, "indicadores", ind)


def p09_incompleta():
    s = Screen("10_expediente_evaluacion_incompleta", "Expediente · evaluación incompleta (RN-06)")
    s.chrome("Lucía Herrera", "Tutora · OAX", TABS_TUT, 0)
    expediente(
        s, "Diego Morales Sánchez",
        "Matrícula 00260103 · Campus OAX · Computación · Ingreso 2025-1 · ACTIVO · Tutora: Lucía Herrera",
        [("Evaluación incompleta", "w")],
        [("Evaluación incompleta (RN-06)", True),
         ("Falta el antecedente de 2026-1, el último periodo concluido. Promedio y reprobadas no se evalúan", False),
         ("y no se sustituyen con un periodo anterior. Inasistencias y acuerdos vencidos sí se evalúan: sin motivos.", False)],
        [("2025-1", "6.8", "6", "2", ""), ("2025-2", "7.4", "6", "1", ""),
         (("2026-1", WN, 600), ("Sin registro", WN), ("—", MUT), ("—", MUT), ("Falta este antecedente", WN))],
        [("Evolución del promedio", "+0.6", "Compara 2025-1 → 2025-2"),
         ("Evolución de reprobadas", "−1", "Compara 2025-1 → 2025-2"),
         ("Asistencia (2026-2)", "Sin sesiones celebradas", "Sin datos, no es cero"),
         ("Cumplimiento de acuerdos", "No aplica", "Sin acuerdos vencidos")],
    )
    return s


def p10_no_aplicable():
    s = Screen("11_expediente_aun_no_aplicable", "Expediente · evaluación aún no aplicable (RN-07)")
    s.chrome("Lucía Herrera", "Tutora · OAX", TABS_TUT, 0)
    expediente(
        s, "Gabriela Ramos Torres",
        "Matrícula 00260102 · Campus OAX · Computación · Ingreso 2026-2 · ACTIVO · Tutora: Lucía Herrera",
        [("Evaluación académica aún no aplicable", "w")],
        [("Evaluación académica aún no aplicable (RN-07)", True),
         ("Ingresó en 2026-2, después del último periodo concluido (2026-1). No le falta información:", False),
         ("todavía no tiene periodos concluidos. Inasistencias y acuerdos vencidos sí se evalúan: sin motivos.", False)],
        [(("Aún no tiene periodos concluidos.", MUT), "", "", "", "")],
        [("Evolución del promedio", "Sin información suficiente", "Requiere dos periodos"),
         ("Evolución de reprobadas", "Sin información suficiente", "Requiere dos periodos"),
         ("Asistencia (2026-2)", "Sin sesiones celebradas", "Sin datos, no es cero"),
         ("Cumplimiento de acuerdos", "No aplica", "Sin acuerdos vencidos")],
    )
    return s


def p11_tutor_lista():
    s = Screen("09_tutor_mis_estudiantes", "Tutora · Mis estudiantes")
    s.chrome("Lucía Herrera", "Tutora · OAX", TABS_TUT, 0)
    s.page_title("Mis estudiantes", "Solo ves a los estudiantes con asignación activa contigo.")
    cols = [("Matrícula", 110), ("Nombre", 210), ("Situación", 330), ("Motivos", 418)]
    rows = [
        ("00260102", "Gabriela Ramos Torres", [("Evaluación académica aún no aplicable", "w")], ("—", MUT)),
        ("00260103", "Diego Morales Sánchez", [("Evaluación incompleta", "w")], ("—", MUT)),
        ("00260120", "Sofía Cruz Pérez", [("Requiere atención", "r")], "Promedio 6.4 en 2026-1 (menor a 7)"),
        ("", "", "", "3 materias reprobadas de 6 cursadas en 2026-1"),
    ]

    def body(y):
        s.table(X0 + 16, y, cols, rows)

    s.card(None, 29 + 38 * 4, "tabla-mis-estudiantes", body)

    def abrir(y):
        s.field(X0 + 16, y - 4, 300, "Matrícula", "00260101", gid="campo-matricula")
        s.button(X0 + 330, y + 14, "Abrir expediente", True, "boton-abrir-expediente")

    s.card("Abrir expediente por matrícula", 56, "abrir-por-matricula", abrir)
    return s


def p12_sin_acceso():
    s = Screen("12_sin_acceso", "Sin acceso (permiso rechazado)")
    s.chrome("Lucía Herrera", "Tutora · OAX", TABS_TUT, 0)
    s.text(X0, s.y + 14, "← Mis estudiantes", 14, AC, 600)
    s.y += 40

    def body(y):
        s.rect(X0 + CW / 2 - 32, y + 10, 64, 64, ERS, r=32)
        s.text(X0 + CW / 2, y + 54, "!", 32, ER, 700, SERIF, "middle")
        s.text(X0 + CW / 2, y + 116, "Sin acceso", 26, INK, 700, SERIF, "middle")
        s.text(X0 + CW / 2, y + 148, "El expediente 00260101 no está asignado a ti.", 15, INK, 400, anchor="middle")
        s.text(X0 + CW / 2, y + 172, "Solo puedes consultar a los estudiantes con asignación activa contigo.", 15, MUT, 400, anchor="middle")
        s.text(X0 + CW / 2, y + 204, "El intento quedó registrado en la bitácora de la sede.", 13, MUT, 400, anchor="middle")
        bw = tw("Volver a mis estudiantes", 15, True) + 28
        s.button(X0 + CW / 2 - bw / 2, y + 226, "Volver a mis estudiantes", True, "boton-volver")

    s.card(None, 276, "mensaje-sin-acceso", body)
    return s


def p13_estudiante():
    s = Screen("13_estudiante_mi_expediente", "Estudiante · Mi expediente")
    s.chrome("Paula Ortega Ruiz", "Estudiante · OAX", TABS_EST, 0)
    s.page_title("Hola, Paula", "Matrícula 00260106 · Campus OAX · Ingreso 2026-1 · Tu tutor: Raúl Mendoza")

    def mot(y):
        s.text(X0 + 16, y + 4, "Tu tutor quiere acompañarte en lo siguiente:", 15, INK, 600)
        s.text(X0 + 32, y + 32, "• Este periodo (2026-2) no pudiste asistir a 2 sesiones de tutoría.", 15, INK)
        s.text(X0 + 32, y + 56, "  Platica con tu tutor para encontrar un horario que te funcione.", 15, MUT)

    s.card("Tu seguimiento", 64, "motivos-estudiante", mot)

    def info(y):
        s.msg(X0 + 16, y, CW - 32, [("Tu información académica está incompleta", True),
                                     ("Aún no tenemos tus resultados de 2026-1. Cuando la coordinación los registre, se mostrarán aquí.", False)], "w", "aviso-incompleta")

    s.card("Información académica", 62, "info-academica", info)

    def ses(y):
        s.table(X0 + 16, y, [("Fecha", 200), ("Modalidad", 160), ("Tema", 300), ("Resultado", 408)],
                [("10 sep 2026, 11:00", "Presencial", "Primera sesión", "No asististe"),
                 ("8 oct 2026, 11:00", "Presencial", "Seguimiento", "No asististe")])

    s.card("Tus sesiones de tutoría", 29 + 76, "sesiones-estudiante", ses)
    return s


PANTALLAS = [
    p01_login, lambda: p01_login(True), p03_cc_estudiantes, p04_import_errores, p05_import_confirmar,
    p06_import_exito, p07_import_revertido, p08_ant_errores, p11_tutor_lista, p09_incompleta,
    p10_no_aplicable, p12_sin_acceso, p13_estudiante,
]

if __name__ == "__main__":
    for modo, cfg in FIDELIDAD.items():
        MODE = modo
        out = OUT / cfg["carpeta"]
        out.mkdir(parents=True, exist_ok=True)
        for fn in PANTALLAS:
            sc = fn()
            (out / f"{sc.name}.svg").write_text(sc.svg(), encoding="utf-8")
        print("ok", cfg["carpeta"], len(PANTALLAS), "pantallas")
