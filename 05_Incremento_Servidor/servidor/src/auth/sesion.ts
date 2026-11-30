export type Rol = 'estudiante' | 'tutor' | 'coord_campus' | 'coord_nacional';

/** Usuario autenticado, releído de la base de datos en cada petición. */
export type Sesion = { id: number; rol: Rol; campus: string | null; matricula: string | null; nombre: string };
