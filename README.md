# FitLife Tracker

Repositorio: https://github.com/Osval1012/FitLife-Tracker-WEB-Trabajo-Final

**Aplicación pública:** https://fitlife-tracker-ho8l.onrender.com

Osvaldo Cruz Ayala · Ciencia en Computadoras · Profesora Milagros Donato

Entrega del 7 de diciembre de 2026.

Aplicación Full-Stack de seguimiento personal de ejercicio, alimentación y sueño.
Conserva el logo y la paleta del proyecto original: coral `#FF5F5F`,
naranja `#FFA733`, crema `#FFE7C4` y gris `#333333`.

## Instalación y ejecución local

Requisito: Node.js 22 o posterior. Desde la carpeta raíz del proyecto:

```bash
npm ci
npm start
```

Acceso local: http://localhost:3000. La opción **Crea una cuenta** permite registrar
un usuario. La base local comienza vacía. La aplicación requiere el servidor
Express; abrir index.html directamente no ejecuta la API.

En Windows, `Iniciar-FitLife.cmd` instala las dependencias si es necesario e inicia
el servidor. La terminal debe permanecer abierta durante la ejecución.

Sin configuración adicional utiliza PostgreSQL embebido mediante PGlite y guarda
los datos en `.data/database.tar`. Es un modo de desarrollo de un solo proceso:
después de cada escritura confirmada se guarda una instantánea local. Para
producción se exige un servidor PostgreSQL mediante `DATABASE_URL`.

Para mantener las sesiones entre reinicios, se configura un archivo `.env`
a partir de `.env.example`, con un `JWT_SECRET` aleatorio y estable. Generación:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Sin un secreto estable, los datos se conservan, pero la sesión requiere un nuevo
inicio después del reinicio. Los archivos `.env` y `.data` se excluyen de Git.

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

Se ejecutaron 22 pruebas de integración, todas aprobadas: autenticación,
validación, CRUD en las tres entidades, aislamiento de cuentas, SQL
parametrizado, perfil, persistencia y cierre de sesión.
También se verificó el flujo en Chrome a 1440 × 1050 y 390 × 844, sin errores
JavaScript ni desbordamiento horizontal. Las capturas usan datos ilustrativos.
GitHub Actions aprobó también la suite con PostgreSQL 17 y PGlite en entornos
aislados. La descripción de las pruebas está en `docs/CI.md`. La API publicada también aprobó registro, sesión, validación y CRUD en los tres módulos el 5 de diciembre; evidencia en `docs/PRUEBAS-PUBLICAS.json`.

## Despliegue y acceso de evaluación

- Web: https://fitlife-tracker-ho8l.onrender.com
- Repositorio: https://github.com/Osval1012/FitLife-Tracker-WEB-Trabajo-Final
- Alojamiento: Render, servicio Node.js y PostgreSQL 18 en Oregon.
- Configuración reproducible: `render.yaml`; `/api/health` comprueba conexión a la base.
- El origen HTTPS se obtiene de `RENDER_EXTERNAL_URL`. Para un dominio propio,
  se configura `APP_ORIGIN`. Render genera `JWT_SECRET` y proporciona `DATABASE_URL`.
- Evaluación: cuenta con datos ficticios; credenciales en archivo privado separado,
  nunca en GitHub. También se puede crear una cuenta desde la web.

El plan Free puede tardar cerca de un minuto al despertar. La base gratuita
expira a los 30 días desde su creación, el 5 de diciembre de 2026. Debe migrarse
o cambiarse de plan antes de su vencimiento si se necesita conservar el servicio.
Condiciones del proveedor: https://render.com/docs/free.

Para reproducir el despliegue en otra cuenta: conectar este repositorio en Render,
crear un Blueprint desde `render.yaml` y verificar `/api/health` y los flujos de usuario.

## Documentos

- `docs/Informe-proyecto.pdf`: planificación, arquitectura, MER, pruebas y conclusiones.
- `docs/Manual-usuario.pdf`: guía ilustrada de uso.
- `docs/Documentacion-tecnica.pdf`: instalación, endpoints, datos y despliegue.
- `docs/ESTADO-ENTREGA.md`: relación entre la consigna y lo entregado.
- `docs/capturas/`: evidencias locales y públicas de la interfaz.
- `docs/video/FitLife-demostracion-final.mp4`: grabación del estudiante de 6:05, incluida en el ZIP de Blackboard; no publicada en este repositorio.
- `docs/PRUEBAS-PUBLICAS.json`: resultados de la comprobación sobre HTTPS.

## Referencias

- Consigna: Proyecto Final del Curso Full-Stack.pdf, proporcionada por el estudiante.
- Identidad visual: Mi Web (1).zip y Presentación de FitLife Tracker (1).pdf.
- Express: https://expressjs.com/
- PostgreSQL: https://www.postgresql.org/docs/
- PGlite y persistencia: https://pglite.dev/docs/filesystems
- JWT: https://www.rfc-editor.org/rfc/rfc7519
- Render Blueprints: https://render.com/docs/infrastructure-as-code
