# Guion de presentación · 5 a 10 minutos

Guion de apoyo para una presentación oral. El video entregado combina grabación
local y capturas públicas con textos; sus tiempos exactos están en video/capitulos.json.
La aplicación ya está publicada en https://fitlife-tracker-ho8l.onrender.com.

1. **0:00–0:40 · Presentación.** FitLife Tracker registra ejercicio, nutrición y
   sueño. Explica el problema y los colores heredados del diseño anterior.
2. **0:40–1:20 · Acceso.** Crea una cuenta de evaluación o inicia sesión. Explica
   que las contraseñas se almacenan como hashes y la sesión utiliza JWT.
3. **1:20–2:30 · CRUD de ejercicio.** Añade una caminata, consulta la tarjeta,
   cambia la duración, busca por nombre y elimina un registro temporal.
4. **2:30–3:30 · Nutrición y sueño.** Añade una comida con calorías manuales y
   una noche de descanso. Muestra el error de sueño duplicado para una fecha.
5. **3:30–4:15 · Perfil y resumen.** Ajusta metas. Explica los totales diarios y
   la gráfica semanal; recarga la página para mostrar persistencia.
6. **4:15–5:15 · Arquitectura.** Frontend → API Express → PostgreSQL.
   Muestra el esquema de cuatro tablas, las FK y una prueba de acceso rechazado.
7. **5:15–6:00 · Móvil y pruebas.** Enseña el diseño móvil y las pruebas aprobadas.
8. **6:00–7:00 · Publicación y cierre.** Abre la URL pública, identifica el
   repositorio, demuestra el login en línea y concluye. El despliegue público
   y el acceso de evaluación están implementados y verificados.
