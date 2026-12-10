-- Entrega final: correcciones con bitácora (RF-AUD-01 a 03) y aportes del estudiante (RF-ACU-03).

-- Motivo de la última corrección de las observaciones (los valores anteriores quedan en la bitácora).
ALTER TABLE sesion ADD COLUMN correccion text;

-- Aportes del estudiante a sus acuerdos: no cambian el estado del acuerdo y no se eliminan.
CREATE TABLE aporte (
  id            serial PRIMARY KEY,
  acuerdo_id    int NOT NULL REFERENCES acuerdo(id),
  texto         text NOT NULL CHECK (btrim(texto) <> ''),
  registrado_en date NOT NULL,
  autor_id      int NOT NULL REFERENCES usuario(id)
);
