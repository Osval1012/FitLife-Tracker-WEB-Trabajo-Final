# FitLife Tracker

Repositorio: https://github.com/Osval1012/FitLife-Tracker-WEB-Trabajo-Final

Versión Full-Stack revisada el 3 de diciembre de 2026.

Aplicación Full-Stack de seguimiento personal de ejercicio, alimentación y sueño.
Conserva el logo y la paleta del proyecto original: coral `#FF5F5F`,
naranja `#FFA733`, crema `#FFE7C4` y gris `#333333`.

## Ejecutar en tu computadora

Instala Node.js 22 o posterior. Abre una terminal en esta carpeta y ejecuta:

```bash
npm ci
npm start
```

Abre http://localhost:3000 y pulsa **Crea una cuenta**. No hay una contraseña
compartida ni usuarios precargados en el paquete. No se abre haciendo doble clic
en index.html: el servidor debe estar funcionando.

En Windows también puedes ejecutar `Iniciar-FitLife.cmd`. La primera ejecución
descarga las dependencias. Mantén abierta la terminal mientras utilizas el sitio.

Sin configuración adicional utiliza PostgreSQL embebido mediante PGlite y guarda
los datos en `.data/database.tar`. Es un modo de desarrollo de un solo proceso:
después de cada escritura confirmada se guarda una instantánea local. Para
producción se exige un servidor PostgreSQL mediante `DATABASE_URL`.

Si quieres conservar la sesión al reiniciar el servidor, copia `.env.example`
a `.env` y sustituye `JWT_SECRET` por un valor aleatorio:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Sin un secreto configurado, los datos se conservan pero debes iniciar sesión de
nuevo después de reiniciar. No subas `.env` ni `.data` a GitHub.

## Funciones

- Registro, inicio y cierre de sesión; JWT de 8 horas en cookie HttpOnly.
- CRUD de actividades, comidas y descanso, privado por usuario.
- Resumen diario y gráfica de actividad de los últimos siete días.
- Búsqueda por texto o fecha y edición de metas personales.
- Validaciones de formularios y API; confirmación antes de eliminar.
- Interfaz adaptable con etiquetas accesibles, navegación por teclado y mensajes de error.

Las calorías se introducen manualmente. No existe una base externa de alimentos,
integración con relojes, recuperación de contraseña ni verificación de correo.
Las metas son preferencias personales, no recomendaciones clínicas.

## Organización

```text
FitLife-Tracker/
  backend/
    src/             servidor, rutas, validación, conexión y esquema SQL
    test/            pruebas de integración
  frontend/          HTML, CSS, JavaScript y logo original
  docs/              informe, manual, documentación técnica y evidencias
  package.json       dependencias y comandos
  package-lock.json  versiones reproducibles
  render.yaml        configuración de publicación
  .env.example       variables de entorno
```

Se eligió JavaScript nativo para el frontend, permitido por la consigna.
Express sirve la interfaz y la API desde el mismo origen; no se necesita
compilar un frontend separado.

## Pruebas

```bash
npm test
npm audit
```

Se ejecutaron 18 pruebas de integración, todas aprobadas: autenticación,
validación, CRUD en las tres entidades, aislamiento de cuentas, SQL
parametrizado, perfil, persistencia y cierre de sesión.
También se verificó el flujo en Chrome a 1440 × 1050 y 390 × 844, sin errores
JavaScript ni desbordamiento horizontal. Las capturas usan datos ilustrativos.
GitHub Actions aprobó también la suite con PostgreSQL 17 y PGlite en entornos
aislados. Consulta `docs/CI.md`. El alojamiento público aún no está desplegado.

## Publicación: pasos pendientes

1. El repositorio de GitHub indicado arriba conserva el historial del proyecto.
2. El código se organiza en frontend/, backend/ y docs/.
3. Crear una cuenta en Render y conectar el repositorio.
4. Crear un Blueprint usando `render.yaml`. Revisar el costo del plan antes de
   aceptarlo. No se ha contratado ningún servicio.
5. Render proporciona `RENDER_EXTERNAL_URL`, que la aplicación usa como origen
   HTTPS automáticamente. Para un dominio propio configura `APP_ORIGIN` con
   la URL exacta sin `/` final. Render genera el secreto JWT y conecta la base.
6. Ejecutar el despliegue; comprobar `/api/health`, registro, login y los tres CRUD.
7. Crear una cuenta exclusiva de evaluación y compartir sus datos con el profesor
   por un canal privado, junto con la URL pública.
8. Añadir el enlace del repositorio y la URL al informe. Completar el video con
   una demostración desde la URL pública.

**Estado de publicación:** el código está publicado en el repositorio indicado.
La URL pública y el acceso de evaluación se completarán al conectar Render.
El Blueprint selecciona planes Free. La base gratuita de Render expira a los
30 días: debe migrarse o cambiarse de plan para mantener disponible el proyecto
después de ese plazo. El servidor puede tardar aproximadamente un minuto al
reactivarse. Condiciones: https://render.com/docs/free.

## Documentos

- `docs/Informe-proyecto.pdf`: planificación, arquitectura, MER, pruebas y conclusiones.
- `docs/Manual-usuario.pdf`: guía ilustrada de uso.
- `docs/Documentacion-tecnica.pdf`: instalación, endpoints, datos y despliegue.
- `docs/ESTADO-ENTREGA.md`: relación entre la consigna y lo entregado.
- `docs/capturas/`: evidencias de la interfaz funcionando.

## Referencias

- Consigna: Proyecto Final del Curso Full-Stack.pdf, proporcionada por el estudiante.
- Identidad visual: Mi Web (1).zip y Presentación de FitLife Tracker (1).pdf.
- Express: https://expressjs.com/
- PostgreSQL: https://www.postgresql.org/docs/
- PGlite y persistencia: https://pglite.dev/docs/filesystems
- JWT: https://www.rfc-editor.org/rfc/rfc7519
- Render Blueprints: https://render.com/docs/infrastructure-as-code
