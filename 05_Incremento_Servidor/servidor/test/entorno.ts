// Variables de entorno de las pruebas (se cargan antes de cada archivo).
process.env.NODE_ENV = 'test';
process.env.TZ = 'America/Mexico_City';
process.env.FECHA_REFERENCIA ??= '2026-11-03T12:00';
process.env.DATABASE_URL ??= 'postgres://tutorias:tutorias@localhost:5432/tutorias_prueba';
process.env.JWT_SECRETO ??= 'secreto-de-pruebas';
