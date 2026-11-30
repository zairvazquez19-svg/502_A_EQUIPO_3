-- Validaciones de importación: «validar» guarda las filas y entrega un identificador de un solo uso;
-- «confirmar» lo marca como usado dentro de la misma transacción que inserta las filas.
CREATE TABLE validacion (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campus     text NOT NULL REFERENCES campus(codigo),
  tipo       text NOT NULL CHECK (tipo IN ('estudiantes', 'antecedentes')),
  filas      jsonb NOT NULL,
  creada_por int NOT NULL REFERENCES usuario(id),
  creada_en  timestamp NOT NULL DEFAULT now(),
  usada_en   timestamp
);
