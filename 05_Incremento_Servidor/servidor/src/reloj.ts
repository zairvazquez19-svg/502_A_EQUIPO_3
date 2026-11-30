// Fecha de referencia (RNF-08): FECHA_REFERENCIA=AAAA-MM-DDTHH:mm para pruebas reproducibles;
// sin la variable, la fecha vigente en America/Mexico_City.
const ZONA = 'America/Mexico_City';

function vigente(): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** 'AAAA-MM-DDTHH:mm' */
export function ahora(): string {
  const f = process.env.FECHA_REFERENCIA;
  return f ? f.slice(0, 16) : vigente();
}

/** 'AAAA-MM-DD' */
export function hoy(): string {
  return ahora().slice(0, 10);
}
