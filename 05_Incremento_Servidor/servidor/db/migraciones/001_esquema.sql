-- Esquema del Sistema de Seguimiento de Tutorías (SRS v1.4, §6). Datos ficticios.

CREATE TABLE campus (
  codigo text PRIMARY KEY
);

CREATE TABLE periodo (
  id     text PRIMARY KEY,
  inicio date NOT NULL,
  fin    date NOT NULL,
  CHECK (fin > inicio)
);

CREATE TABLE usuario (
  id        serial PRIMARY KEY,
  correo    text NOT NULL UNIQUE,
  nombre    text NOT NULL,
  rol       text NOT NULL CHECK (rol IN ('estudiante', 'tutor', 'coord_campus', 'coord_nacional')),
  campus    text REFERENCES campus(codigo),
  matricula text,
  hash      text NOT NULL,
  CHECK ((rol = 'coord_nacional') = (campus IS NULL)),
  CHECK ((rol = 'estudiante') = (matricula IS NOT NULL))
);

CREATE TABLE estudiante (
  campus            text NOT NULL REFERENCES campus(codigo),
  matricula         text NOT NULL,
  nombre            text NOT NULL,
  correo            text NOT NULL,
  programa          text NOT NULL,
  periodo_ingreso   text NOT NULL REFERENCES periodo(id),
  estado            text NOT NULL CHECK (estado IN ('ACTIVO', 'BAJA', 'EGRESADO')),
  fecha_seguimiento date,
  PRIMARY KEY (campus, matricula)
);

CREATE TABLE antecedente (
  campus      text NOT NULL,
  matricula   text NOT NULL,
  periodo     text NOT NULL REFERENCES periodo(id),
  promedio    numeric(4, 2) NOT NULL CHECK (promedio BETWEEN 0 AND 10),
  cursadas    int NOT NULL CHECK (cursadas >= 1),
  reprobadas  int NOT NULL CHECK (reprobadas BETWEEN 0 AND cursadas),
  PRIMARY KEY (campus, matricula, periodo),
  FOREIGN KEY (campus, matricula) REFERENCES estudiante(campus, matricula)
);

CREATE TABLE asignacion (
  id        serial PRIMARY KEY,
  campus    text NOT NULL,
  matricula text NOT NULL,
  tutor_id  int NOT NULL REFERENCES usuario(id),
  inicio    date NOT NULL,
  fin       date,
  motivo    text NOT NULL CHECK (btrim(motivo) <> ''),
  asigno_id int REFERENCES usuario(id), -- NULL: asignación inicial del sistema
  FOREIGN KEY (campus, matricula) REFERENCES estudiante(campus, matricula),
  CHECK (fin IS NULL OR fin >= inicio)
);
-- Un solo tutor activo por estudiante.
CREATE UNIQUE INDEX asignacion_una_activa ON asignacion(campus, matricula) WHERE fin IS NULL;

CREATE TABLE sesion (
  id            serial PRIMARY KEY,
  campus        text NOT NULL,
  matricula     text NOT NULL,
  fecha_hora    timestamp NOT NULL,
  resultado     text NOT NULL CHECK (resultado IN ('programada', 'asistió', 'no asistió', 'cancelada por el tutor', 'cancelada por el estudiante')),
  modalidad     text NOT NULL CHECK (modalidad IN ('Presencial', 'Virtual')),
  tema          text NOT NULL DEFAULT '',
  observaciones text NOT NULL DEFAULT '',
  autor_id      int NOT NULL REFERENCES usuario(id),
  aviso         timestamp,
  FOREIGN KEY (campus, matricula) REFERENCES estudiante(campus, matricula)
);

CREATE TABLE acuerdo (
  id            serial PRIMARY KEY,
  campus        text NOT NULL,
  matricula     text NOT NULL,
  descripcion   text NOT NULL CHECK (btrim(descripcion) <> ''),
  fecha_limite  date NOT NULL,
  registrado_en date NOT NULL,
  cumplido_en   date,
  evidencia     text,
  autor_id      int NOT NULL REFERENCES usuario(id),
  FOREIGN KEY (campus, matricula) REFERENCES estudiante(campus, matricula),
  CHECK (fecha_limite >= registrado_en) -- P-03, opción B
);

CREATE TABLE bitacora (
  id             serial PRIMARY KEY,
  fecha_hora     timestamp NOT NULL,
  responsable    text NOT NULL,
  campus         text REFERENCES campus(codigo), -- NULL: toda la red
  accion         text NOT NULL,
  autor_original text NOT NULL DEFAULT '',
  antes          text NOT NULL DEFAULT '',
  despues        text NOT NULL DEFAULT '',
  motivo         text NOT NULL DEFAULT ''
);

-- RNF-03: la bitácora es de solo inserción.
CREATE FUNCTION bitacora_rechazar_cambios() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'La bitácora es de solo inserción: no se permite %', TG_OP;
END $$;

CREATE TRIGGER bitacora_solo_insercion
  BEFORE UPDATE OR DELETE ON bitacora
  FOR EACH ROW EXECUTE FUNCTION bitacora_rechazar_cambios();
CREATE TRIGGER bitacora_solo_insercion_truncate
  BEFORE TRUNCATE ON bitacora
  FOR EACH STATEMENT EXECUTE FUNCTION bitacora_rechazar_cambios();

-- Catálogos (supuesto B): campus y periodos 2025-1 a 2026-2.
INSERT INTO campus VALUES ('OAX'), ('PUE'), ('VER');

INSERT INTO periodo VALUES
  ('2025-1', '2025-02-01', '2025-07-31'),
  ('2025-2', '2025-08-01', '2026-01-31'),
  ('2026-1', '2026-02-01', '2026-07-31'),
  ('2026-2', '2026-08-01', '2027-01-31');
