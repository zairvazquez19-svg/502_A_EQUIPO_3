-- Semilla ficticia: los mismos 13 estudiantes del arreglo S de prototipo_v3.js.
-- Las cuentas (usuario) las crea migrar.ts con el hash de bcrypt; aquí se referencian por correo.

INSERT INTO estudiante(campus, matricula, nombre, correo, programa, periodo_ingreso, estado, fecha_seguimiento) VALUES
  ('OAX', '00260101', 'Carla Jiménez Ríos',    'carla.jimenez@mixteca.edu.mx',   'Computación', '2025-1', 'ACTIVO',   '2026-11-20'),
  ('OAX', '00260102', 'Gabriela Ramos Torres', 'gabriela.ramos@mixteca.edu.mx',  'Computación', '2026-2', 'ACTIVO',   '2026-11-15'),
  ('OAX', '00260103', 'Diego Morales Sánchez', 'diego.morales@mixteca.edu.mx',   'Computación', '2025-1', 'ACTIVO',   '2026-11-10'),
  ('OAX', '00260104', 'Héctor López Medina',   'hector.lopez@mixteca.edu.mx',    'Computación', '2025-2', 'ACTIVO',   '2026-10-20'),
  ('OAX', '00260106', 'Paula Ortega Ruiz',     'paula.ortega@mixteca.edu.mx',    'Computación', '2026-1', 'ACTIVO',   '2026-11-12'),
  ('OAX', '00260107', 'Mario Gil Reyes',       'mario.gil@mixteca.edu.mx',       'Computación', '2025-1', 'ACTIVO',   '2026-11-18'),
  ('OAX', '00260120', 'Sofía Cruz Pérez',      'sofia.cruz@mixteca.edu.mx',      'Computación', '2025-2', 'ACTIVO',   '2026-11-09'),
  ('OAX', '00250130', 'Tomás Aguilar Vera',    'tomas.aguilar@mixteca.edu.mx',   'Computación', '2025-1', 'EGRESADO', NULL),
  ('PUE', '00250201', 'Andrea Núñez Gómez',    'andrea.nunez@mixteca.edu.mx',    'Computación', '2025-1', 'ACTIVO',   '2026-11-22'),
  ('PUE', '00250202', 'Jorge Castillo Ruiz',   'jorge.castillo@mixteca.edu.mx',  'Computación', '2025-1', 'ACTIVO',   NULL),
  ('PUE', '00260203', 'Valeria Soto Mena',     'valeria.soto@mixteca.edu.mx',    'Computación', '2026-1', 'ACTIVO',   NULL),
  ('VER', '00250301', 'Iker Domínguez Paz',    'iker.dominguez@mixteca.edu.mx',  'Computación', '2025-1', 'ACTIVO',   '2026-11-25'),
  ('VER', '00250302', 'Mónica Reyes Lara',     'monica.reyes@mixteca.edu.mx',    'Computación', '2025-2', 'ACTIVO',   '2026-11-05');

INSERT INTO antecedente(campus, matricula, periodo, promedio, cursadas, reprobadas) VALUES
  ('OAX', '00260101', '2025-1', 8.4, 6, 0), ('OAX', '00260101', '2025-2', 8.1, 6, 0), ('OAX', '00260101', '2026-1', 8.6, 6, 0),
  ('OAX', '00260103', '2025-1', 6.8, 6, 2), ('OAX', '00260103', '2025-2', 7.4, 6, 1),
  ('OAX', '00260104', '2025-2', 7.5, 6, 0), ('OAX', '00260104', '2026-1', 7.2, 6, 1),
  ('OAX', '00260107', '2025-1', 7.9, 6, 0), ('OAX', '00260107', '2025-2', 7.6, 6, 0),
  ('OAX', '00260120', '2025-2', 7.1, 6, 0), ('OAX', '00260120', '2026-1', 6.4, 6, 3),
  ('OAX', '00250130', '2025-1', 9.0, 6, 0), ('OAX', '00250130', '2025-2', 9.1, 6, 0),
  ('PUE', '00250201', '2025-2', 8.7, 6, 0), ('PUE', '00250201', '2026-1', 8.9, 6, 0),
  ('PUE', '00250202', '2025-2', 6.8, 6, 1), ('PUE', '00250202', '2026-1', 6.2, 5, 2),
  ('PUE', '00260203', '2026-1', 8.0, 6, 0),
  ('VER', '00250301', '2025-2', 7.5, 6, 0), ('VER', '00250301', '2026-1', 7.8, 6, 0),
  ('VER', '00250302', '2025-2', 7.2, 6, 0), ('VER', '00250302', '2026-1', 6.9, 6, 1);

-- Asignación inicial (carga de datos): inicio 2026-08-01, sin coordinación que la registre.
INSERT INTO asignacion(campus, matricula, tutor_id, inicio, motivo)
SELECT a.campus, a.matricula, u.id, '2026-08-01', 'Asignación inicial (carga de datos)'
FROM (VALUES
  ('OAX', '00260101', 'raul.mendoza@mixteca.edu.mx'),
  ('OAX', '00260102', 'lucia.herrera@mixteca.edu.mx'),
  ('OAX', '00260103', 'lucia.herrera@mixteca.edu.mx'),
  ('OAX', '00260104', 'raul.mendoza@mixteca.edu.mx'),
  ('OAX', '00260106', 'raul.mendoza@mixteca.edu.mx'),
  ('OAX', '00260107', 'raul.mendoza@mixteca.edu.mx'),
  ('OAX', '00260120', 'lucia.herrera@mixteca.edu.mx'),
  ('PUE', '00250201', 'marina.solis@mixteca.edu.mx'),
  ('PUE', '00250202', 'marina.solis@mixteca.edu.mx'),
  ('VER', '00250301', 'marcos.ibarra@mixteca.edu.mx'),
  ('VER', '00250302', 'marcos.ibarra@mixteca.edu.mx')
) AS a(campus, matricula, correo)
JOIN usuario u ON u.correo = a.correo;

INSERT INTO sesion(campus, matricula, fecha_hora, resultado, modalidad, tema, observaciones, autor_id)
SELECT s.campus, s.matricula, s.fecha_hora::timestamp, s.resultado, s.modalidad, s.tema, s.obs, u.id
FROM (VALUES
  ('OAX', '00260101', '2026-09-15 10:00', 'asistió',    'Presencial', 'Plan de estudio', 'Buen avance'),
  ('OAX', '00260104', '2026-09-20 09:00', 'asistió',    'Virtual',    'Seguimiento',     ''),
  ('OAX', '00260106', '2026-09-10 11:00', 'no asistió', 'Presencial', 'Primera sesión',  ''),
  ('OAX', '00260106', '2026-10-08 11:00', 'no asistió', 'Presencial', 'Seguimiento',     ''),
  ('OAX', '00260107', '2026-09-25 12:00', 'asistió',    'Presencial', 'Revisión',        '')
) AS s(campus, matricula, fecha_hora, resultado, modalidad, tema, obs)
JOIN usuario u ON u.correo = 'raul.mendoza@mixteca.edu.mx';

INSERT INTO acuerdo(campus, matricula, descripcion, fecha_limite, registrado_en, cumplido_en, evidencia, autor_id)
SELECT a.campus, a.matricula, a.descripcion, a.lim::date, a.reg::date, a.cum::date, a.ev, u.id
FROM (VALUES
  ('OAX', '00260101', 'Entregar horario de estudio',   '2026-10-10', '2026-09-15', '2026-10-08', 'Horario entregado'),
  ('OAX', '00260107', 'Asistir a asesoría de cálculo', '2026-10-15', '2026-09-25', NULL,         NULL),
  ('OAX', '00260107', 'Entregar reporte de avance',    '2026-11-30', '2026-09-25', '2026-11-01', 'Reporte entregado antes de la fecha')
) AS a(campus, matricula, descripcion, lim, reg, cum, ev)
JOIN usuario u ON u.correo = 'raul.mendoza@mixteca.edu.mx';

INSERT INTO bitacora(fecha_hora, responsable, campus, accion)
VALUES ('2026-11-03 09:00', 'Sistema', NULL, 'Carga inicial de datos ficticios');
