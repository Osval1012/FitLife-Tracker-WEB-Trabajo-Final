# Estado de entrega · 3 de diciembre de 2026

## Implementado y verificado

| Requisito | Evidencia |
|---|---|
| Frontend responsivo, navegación y validación | frontend/; capturas de escritorio y móvil |
| API REST, JWT y rutas protegidas | backend/src/app.js y validation.js |
| CRUD completo | ejercicio, alimentación y descanso, privados por cuenta |
| Base persistente, PK, FK y restricciones | backend/src/schema.sql; pruebas de persistencia |
| Arquitectura, navegación y MER | Informe-proyecto.pdf |
| Esquema y diccionario de datos | Documentacion-tecnica.pdf |
| Pruebas funcionales | 18 pruebas locales; CI aprobada con PGlite y PostgreSQL 17 |
| Documentación y manual separados | tres PDF en docs/ |
| Código en GitHub | repositorio publicado con historial conservado |
| Video local | docs/video/FitLife-demostracion-local.webm; falta evidencia pública |

Repositorio: https://github.com/Osval1012/FitLife-Tracker-WEB-Trabajo-Final

Pruebas: https://github.com/Osval1012/FitLife-Tracker-WEB-Trabajo-Final/actions/runs/47237376026

## Pendiente para completar la entrega

- Iniciar sesión en Render y conectar el repositorio; crear web y PostgreSQL con render.yaml.
- Verificar registro, sesión, los tres CRUD y persistencia sobre la URL HTTPS pública.
- Crear una cuenta de evaluación y compartir sus credenciales en privado.
- Incorporar la URL pública al informe y a la demostración en video.
- Completar los datos académicos de portada que solicite el docente.

La configuración usa planes gratuitos. La base de Render expira a los 30 días;
el mantenimiento posterior requiere migración o cambio de plan.

## Alcance de la evidencia

API local: 18 pruebas aprobadas. GitHub Actions: PostgreSQL 17 y PGlite aprobados.
Auditoría npm del 3 de diciembre: cero vulnerabilidades reportadas.
Interfaz revisada en octubre: Chrome a 1440 × 1050 y 390 × 844, nueve capturas.
No se ha probado en teléfono físico, Safari ni Firefox.
Los datos de las capturas son ficticios. La prueba de PostgreSQL en CI no
equivale a la validación del alojamiento público, que sigue pendiente.
