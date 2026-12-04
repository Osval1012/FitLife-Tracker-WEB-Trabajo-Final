# Estado de entrega · 20 de octubre de 2026

## Implementado y verificado localmente

| Requisito | Evidencia |
|---|---|
| Frontend responsivo, navegación y validación | `frontend/`; capturas de escritorio y móvil |
| API REST y manejo de errores | `backend/src/app.js` y `validation.js` |
| JWT y protección de rutas | cookie HttpOnly, verificación por ruta, pruebas de acceso |
| CRUD completo | ejercicio, alimentación y descanso |
| Base persistente, PK, FK y restricciones | `backend/src/schema.sql`; prueba de cierre/reapertura |
| Arquitectura, navegación y MER | Informe-proyecto.pdf |
| Esquema y diccionario de datos | Documentacion-tecnica.pdf |
| Pruebas funcionales | 16/16 pruebas API; flujo en Chrome escritorio/móvil |
| Documentación y manual separados | tres documentos PDF en `docs/` |

## Pendiente antes de entregar al profesor

- Completar autor, matrícula, curso/sección y profesor en la portada si se requieren.
- Crear repositorio en GitHub y subir el código.
- Crear el servicio de alojamiento y la base de datos PostgreSQL remota.
- Configurar APP_ORIGIN, DATABASE_URL y JWT_SECRET.
- Verificar el flujo completo sobre HTTPS en la URL pública.
- Crear una cuenta de evaluación y compartir el acceso de forma privada.
- Añadir URL pública y enlace de repositorio a la documentación.
- Completar la evidencia audiovisual con la aplicación pública.

La demostración y capturas locales no acreditan un despliegue en internet.
No se han creado cuentas externas, contratado servicios ni publicado información.

## Alcance de la verificación

API: Node.js 24 y PGlite 0.5.10, 16 pruebas aprobadas, 0 fallos.
Navegador: Google Chrome, escritorio 1440 × 1050 y emulación móvil 390 × 844.
No se ha probado en un teléfono físico, Safari ni Firefox.
Auditoría de npm: 0 vulnerabilidades reportadas en la revisión realizada.

Los valores y nombres de las capturas son ejemplos de prueba, no datos reales
de salud ni recomendaciones personalizadas.
