export class InputError extends Error {}
export function text(value, label, min, max) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max)
    throw new InputError(`${label}: debe tener entre ${min} y ${max} caracteres.`);
  return value.trim();
}
function number(value, label, min, max, integer = false) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value)))
    throw new InputError(`${label}: introduce un número ${integer ? 'entero ' : ''}entre ${min} y ${max}.`);
  return value;
}
function choice(value, options, label) {
  if (!options.includes(value)) throw new InputError(`${label}: opción inválida.`);
  return value;
}
function date(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)) ||
    new Date(value).toISOString().slice(0,10) !== value || value < '2000-01-01' || value > '2100-12-31')
    throw new InputError('Fecha inválida (2000–2100).');
  return value;
}
export function credentials(body, register) {
  const email = text(body.email, 'Correo', 3, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new InputError('Introduce un correo válido.');
  const password = body.password;
  if (typeof password !== 'string' || password.length < (register ? 10 : 1) || Buffer.byteLength(password) > 72)
    throw new InputError('La contraseña debe tener al menos 10 caracteres y como máximo 72 bytes.');
  return { email, password, ...(register ? { name: text(body.name, 'Nombre', 2, 80) } : {}) };
}
export const resources = {
  workouts: { table: 'workouts', validate: b => ({
    title: text(b.title, 'Actividad', 2,100), date: date(b.date),
    minutes: number(b.minutes, 'Minutos', 1,1440,true),
    intensity: choice(b.intensity,['suave','moderada','alta'],'Intensidad'),
    notes: text(b.notes ?? '', 'Notas',0,500)
  }) },
  meals: { table: 'meals', validate: b => ({
    title: text(b.title,'Comida',2,100), date: date(b.date),
    category: choice(b.category,['desayuno','almuerzo','cena','merienda'],'Tipo'),
    calories: number(b.calories,'Calorías',0,10000,true),
    notes: text(b.notes ?? '', 'Notas',0,500)
  }) },
  sleep: { table: 'sleep_logs', validate: b => ({
    date: date(b.date), hours: Math.round(number(b.hours,'Horas',0.1,24)*10)/10,
    quality: choice(b.quality,['reparador','regular','malo'],'Calidad'),
    notes: text(b.notes ?? '', 'Notas',0,500)
  }) }
};
export function profile(b) {
  return {
    name: text(b.name,'Nombre',2,80),
    exercise_goal: number(b.exercise_goal,'Meta de ejercicio',1,600,true),
    sleep_goal: Math.round(number(b.sleep_goal,'Meta de sueño',1,24)*10)/10
  };
}
