/* Sistema de Seguimiento de Tutorías · Modo conectado de la interfaz v3 (entrega final).
 *
 * Solo se activa cuando la página la sirve la API en /app/ (mismo origen). Abierta como archivo o desde
 * GitHub Pages, la interfaz sigue en modo demostrativo (datos en memoria y «Ver como»).
 *
 * En modo conectado:
 *  - Se inicia sesión con una cuenta real (POST /auth/entrar); el token viaja en cada petición.
 *  - Los datos vienen de la API (PostgreSQL) y solo incluyen lo que el servidor permite ver a ese perfil.
 *  - Cada acción (importar, asignar, sesión, acuerdo, seguimiento, corrección, cumplimiento, aporte) la
 *    valida y la guarda el servidor; la interfaz muestra su respuesta y vuelve a cargar los datos.
 *  - Reportes y bitácora salen de la API (GET /reportes/…, GET /bitacora).
 * Las pantallas y las reglas de presentación son las mismas funciones de prototipo_v3.js.
 */
(() => {
    if (!location.pathname.startsWith('/app/')) return;

    const CLAVE = 'tutorias.token';
    const ROL = { estudiante: 'est', tutor: 'tut', coord_campus: 'cc', coord_nacional: 'cn' };
    const NOMBRE_ROL = { est: 'Estudiante', tut: 'Tutor', cc: 'Coordinación de campus', cn: 'Coordinación nacional' };
    const W = window;
    let usuario = null, TUTID = {}, rechazo = null, reporte = { clave: '', datos: null }, ultimoCampus = null;

    /* ---------- Llamadas a la API ---------- */
    async function api(metodo, ruta, cuerpo, tipo = 'application/json') {
        const h = {}; const t = sessionStorage.getItem(CLAVE);
        if (t) h.Authorization = 'Bearer ' + t;
        if (cuerpo !== undefined) h['Content-Type'] = tipo;
        const r = await fetch(ruta, { method: metodo, headers: h, body: cuerpo === undefined ? undefined : tipo === 'application/json' ? JSON.stringify(cuerpo) : cuerpo });
        let datos = null; try { datos = await r.json() } catch { }
        if (r.status === 401 && ruta !== '/auth/entrar') { salir('Tu sesión venció. Vuelve a iniciar sesión.'); }
        return { ok: r.ok, status: r.status, datos: datos || {} };
    }
    // Ejecuta una escritura: '' si el servidor la aceptó (y recarga los datos), o el mensaje del servidor.
    async function escribir(metodo, ruta, cuerpo) {
        const r = await api(metodo, ruta, cuerpo);
        if (!r.ok) return r.datos.mensaje || `El servidor rechazó la operación (${r.status}).`;
        await cargarDatos(); return '';
    }
    const ruta = s => `/estudiantes/${encodeURIComponent(s.c)}/${encodeURIComponent(s.m)}`;

    /* ---------- Carga de datos desde la API al formato del v3 ---------- */
    function aV3(E) {
        const e = E.estudiante;
        return {
            c: e.campus, m: e.matricula, n: e.nombre, ing: e.periodoIngreso, st: e.estado, t: e.tutor || null, f: E.fechaSeguimiento || null,
            h: Object.fromEntries(E.antecedentes.map(a => [a.periodo, [a.promedio, a.cursadas, a.reprobadas]])),
            s: E.sesiones.map(x => ({ id: x.id, d: x.fechaHora, r: x.resultado, m: x.modalidad, tm: x.tema, o: x.observaciones, a: x.autor, av: x.aviso || undefined, cor: x.correccion || undefined })),
            a: E.acuerdos.map(x => ({ id: x.id, x: x.descripcion, lim: x.fechaLimite, done: !!x.cumplidoEn, ev: x.evidencia, on: x.cumplidoEn, au: x.autor, ap: (x.aportes || []).map(p => ({ tx: p.texto, on: p.registradoEn })) })),
            hist: E.asignaciones.map(x => ({ t: x.tutor, ini: x.inicio, fin: x.fin, mot: x.motivo, by: x.asigno })),
        };
    }
    async function cargarDatos() {
        const l = await api('GET', '/estudiantes'); if (!l.ok) return;
        const exps = await Promise.all(l.datos.map(x => api('GET', `/estudiantes/${x.campus}/${x.matricula}`)));
        S = exps.filter(r => r.ok).map(r => aV3(r.datos));
        // Tutores: los de la sede (coordinación) más los nombres que aparecen en los expedientes visibles.
        const tut = {}; TUTID = {};
        if (role === 'cc') { const r = await api('GET', '/tutores'); if (r.ok) r.datos.forEach(t => { tut[t.nombre] = [t.nombre, t.campus]; TUTID[t.nombre] = t.id }) }
        S.forEach(s => [s.t, ...s.s.map(x => x.a), ...s.a.map(x => x.au), ...s.hist.map(x => x.t)].forEach(n => { if (n && !tut[n]) tut[n] = [n, s.c] }));
        if (role === 'tut' && !tut[usuario.nombre]) tut[usuario.nombre] = [usuario.nombre, usuario.campus];
        for (const k in TUT) delete TUT[k]; Object.assign(TUT, tut);
        if (role === 'cc' || role === 'cn') {
            const b = await api('GET', '/bitacora');
            LOG = b.ok ? b.datos.map(x => ({ t: x.fechaHora.replace('T', ' '), w: x.responsable, c: x.campus || '*', x: x.accion, orig: x.autorOriginal, antes: x.antes, desp: x.despues, mot: x.motivo })) : [];
        } else LOG = [];
        reporte = { clave: '', datos: null };
    }

    /* ---------- Sesión ---------- */
    async function iniciar() {
        const r = await api('GET', '/auth/yo');
        if (!r.ok) return pintarAcceso();
        usuario = r.datos; role = ROL[usuario.rol];
        ctx = role === 'est' ? usuario.matricula : role === 'tut' ? usuario.nombre : role === 'cc' ? usuario.campus : null;
        view = 0; sel = role === 'est' ? ctx : null; msg = ''; ed = null; impE = impA = null; rt = ''; rc = ''; rp = CUR; rechazo = null;
        await cargarDatos();
        pintarBarra(); render();
    }
    async function entrar() {
        const correo = $('lc').value.trim(), contrasena = $('lp').value;
        const r = await api('POST', '/auth/entrar', { correo, contrasena });
        if (!r.ok) return pintarAcceso(r.datos.mensaje || 'No se pudo iniciar sesión.');
        sessionStorage.setItem(CLAVE, r.datos.token); await iniciar();
    }
    function salir(aviso) { sessionStorage.removeItem(CLAVE); usuario = null; S = []; LOG = []; pintarAcceso(aviso) }

    /* ---------- Pantallas propias del modo conectado ---------- */
    function pintarAviso() {
        const f = usuario && usuario.fechaReferencia;
        $('aviso').innerHTML = `<b>Modo conectado a la API.</b> Inicio de sesión real; los datos se leen y se guardan en PostgreSQL, y el servidor valida cada permiso.${f ? ` Fecha de referencia del servidor: ${esc(f.replace('T', ' '))}.` : ''}${f && f.slice(0, 10) !== T ? ` <b>Atención:</b> la interfaz calcula los indicadores con ${T}; arranca la API con FECHA_REFERENCIA=${T}T12:00 para que coincidan.` : ''}`;
    }
    function pintarBarra() {
        pintarAviso();
        $('barra').innerHTML = usuario
            ? `<span>Sesión: <b>${esc(usuario.nombre)}</b> · ${NOMBRE_ROL[role]}${usuario.campus ? ' · ' + usuario.campus : ''}</span><button class="g" id="salir" onclick="__conectado.salir()">Cerrar sesión</button>`
            : '';
    }
    function pintarAcceso(error) {
        pintarBarra(); $('nav').innerHTML = '';
        $('app').innerHTML = `<div class="card" id="acceso" style="max-width:420px"><h2>Iniciar sesión</h2><p class="mut">Cuentas de prueba: carla.jimenez, lucia.herrera, raul.mendoza, marina.solis, coord.oax, coord.pue y coord.nacional, todas @mixteca.edu.mx.</p>
<form onsubmit="event.preventDefault();__conectado.entrar()"><div class="row"><label style="flex:1">Correo institucional<input id="lc" type="email" autocomplete="username" required></label></div>
<div class="row"><label style="flex:1">Contraseña<input id="lp" type="password" autocomplete="current-password" required></label></div><div class="row"><button id="entrar" type="submit">Entrar</button></div></form>
${error ? `<div class="msg e" role="status">${esc(error)}</div>` : ''}</div>`;
    }

    /* ---------- Acciones: las valida y las guarda el servidor ---------- */
    doAssign = (s, n, m) => TUTID[n] === undefined ? Promise.resolve('No hay otro tutor disponible en esta sede.') : escribir('POST', ruta(s) + '/asignacion', { tutorId: TUTID[n], motivo: m });
    doSes = (s, x) => escribir('POST', ruta(s) + '/sesiones', { fecha: x.f, hora: x.h, resultado: x.r, modalidad: x.m, tema: x.tm, observaciones: x.o, avisoFecha: x.af, avisoHora: x.ah });
    doAcu = (s, x, lim) => escribir('POST', ruta(s) + '/acuerdos', { descripcion: x, fechaLimite: lim });
    doF = (s, f) => escribir('PUT', ruta(s) + '/seguimiento', { fecha: f });
    doCorr = (s, k, o, j) => escribir('PUT', `${ruta(s)}/sesiones/${s.s[k].id}/observaciones`, { observaciones: o, justificacion: j });
    doCum = (s, k, e) => escribir('POST', `${ruta(s)}/acuerdos/${s.a[k].id}/cumplimiento`, { evidencia: e });
    doAp = (s, k, tx) => escribir('POST', `${ruta(s)}/acuerdos/${s.a[k].id}/aportes`, { texto: tx });
    const uLocal = u;
    u = (err, ok) => (err && typeof err.then === 'function') ? err.then(e => uLocal(e, ok)) : uLocal(err, ok);

    /* ---------- Importación: validar y confirmar en el servidor (una sola transacción) ---------- */
    const TIPO = { E: 'estudiantes', A: 'antecedentes' };
    uVal = async k => {
        const txt = $('csv' + k).value, r = await api('POST', `/importaciones/${TIPO[k]}/validar`, txt, 'text/csv'), d = r.datos;
        const o = r.ok
            ? { txt, id: d.validacionId, html: `<div class="msg k">Archivo válido: ${d.filas} ${TIPO[k]}. Total actual: ${d.totalActual}.</div><div class="row"><button onclick="uImp('${k}')">Confirmar e importar</button></div>` }
            : { txt, html: `<div class="msg e"><b>${esc(d.mensaje || 'Archivo rechazado.')}</b>${d.totalAntes !== undefined ? ` Total antes: ${d.totalAntes}; total después del intento: ${d.totalDespues}.` : ''} Corrige las filas indicadas y vuelve a validar.</div>${d.errores ? errTable(d.errores.map(e => [e.fila, e.campo, e.motivo])) : ''}` };
        if (k === 'E') impE = o; else impA = o; render();
    };
    uImp = async k => {
        const o = k === 'E' ? impE : impA, r = await api('POST', `/importaciones/${o.id}/confirmar`), d = r.datos;
        const html = r.ok
            ? `<div class="msg k">Importados ${d.importadas} ${TIPO[k]} en una sola transacción. Total: ${d.totalAntes} → ${d.totalDespues}.${k === 'E' ? ' Aparecen como pendientes de asignación en la pestaña Estudiantes.' : ''}</div>`
            : `<div class="msg e">${esc(d.mensaje || 'La importación no se realizó.')}</div>`;
        await cargarDatos();
        if (k === 'E') impE = { txt: '', html }; else impA = { txt: '', html }; render();
    };

    /* ---------- Expediente fuera de alcance: se pregunta al servidor ---------- */
    pick = async m => {
        sel = m; ed = null; msg = ''; rechazo = null;
        if (!F(m)) {
            const campus = usuario.campus || 'OAX', r = await api('GET', `/estudiantes/${encodeURIComponent(campus)}/${encodeURIComponent(m)}`);
            if (r.ok) { await cargarDatos() } else rechazo = { m, campus, status: r.status, mensaje: r.datos.mensaje || '' };
        }
        render(); const e = $('exp'); if (e) e.scrollIntoView();
    };
    const expLocal = exp;
    exp = m => (!F(m) && rechazo && rechazo.m === m)
        ? `<div class="card" id="exp" data-status="${rechazo.status}"><h2>Sin acceso</h2><p>El servidor rechazó la consulta de ${esc(rechazo.campus)}/${esc(m)}: <b>${rechazo.status} «${esc(rechazo.mensaje)}»</b>.</p><p class="mut">${role === 'tut' ? 'No tienes asignación activa con este estudiante. Si eras su tutor, tus registros se conservan con tu autoría, pero ya no puedes consultarlos.' : 'No tienes permiso para consultar este expediente.'}</p></div>`
        : expLocal(m);

    /* ---------- Reportes: cifras calculadas por la API ---------- */
    const SIT = d => ({ act: d.activos, con: d.conTutor, sin: d.sinTutor, att: d.requierenAtencion, inc: d.evaluacionIncompleta, na: d.aunNoAplicable, prog: d.pendientesProgramacion });
    const ACT = d => ({ ses: d.sesiones, as: d.asistio, na: d.noAsistio, ca: d.canceladas, av: d.acuerdosVencidos, cu: d.cumplidos });
    const claveReporte = () => role === 'cc' ? `cc|${rp}|${rt}` : `cn|${rp}|${rc}`;
    stats = c => {
        ultimoCampus = c; const d = reporte.datos;
        if (role === 'cc') return SIT(d.situacion);
        const f = d.campus.find(x => x.campus === c); return f ? SIT(f.situacion) : SIT({});
    };
    actPer = () => {
        const d = reporte.datos;
        if (role === 'cc') return ACT(d.actividad);
        const f = d.campus.find(x => x.campus === ultimoCampus); return f ? ACT(f.actividad) : ACT({});
    };
    const esReporte = () => ['Reportes', 'Resumen nacional'].includes(tabs()[view]);
    const renderLocal = render;
    render = () => {
        if (!usuario) return pintarAcceso();
        if (esReporte() && reporte.clave !== claveReporte()) {
            const clave = claveReporte(), q = role === 'cc' ? `/reportes/campus?periodo=${rp}${rt ? '&tutor=' + TUTID[rt] : ''}` : `/reportes/nacional?periodo=${rp}${rc ? '&campus=' + rc : ''}`;
            $('app').innerHTML = '<div class="card">Cargando el reporte desde el servidor…</div>';
            api('GET', q).then(r => { reporte = { clave, datos: r.ok ? r.datos : null }; if (!r.ok) { $('app').innerHTML = `<div class="msg e">${esc(r.datos.mensaje || 'No se pudo obtener el reporte.')}</div>`; return } renderLocal() });
            return;
        }
        renderLocal();
    };

    // La verificación integrada (CA-01 a CA-16) usa los datos de demostración en memoria: en modo conectado
    // las pruebas son las de la API y las del recorrido conectado.
    const tabsLocal = tabs;
    tabs = () => tabsLocal().filter(t => t !== 'Verificación');

    /* ---------- Arranque ---------- */
    W.__conectado = { entrar, salir: () => salir(), recargar: cargarDatos };
    document.querySelector('.warn').id = 'aviso';
    const bar = document.querySelector('.bar'); bar.innerHTML = '<div id="barra" class="row" style="margin:0;align-items:center;gap:12px"></div>';
    document.querySelector('header p').textContent = 'Fase 1 · UTM · Campus OAX, PUE, VER · datos ficticios · conectado a la API';
    S = []; LOG = [];
    iniciar();
})();
