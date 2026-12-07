# Estado de entrega · 6 de diciembre de 2026

Autor: Osvaldo Cruz Ayala  
Área: Ciencia en Computadoras  
Docente: Profesora Milagros Donato

Web: https://fitlife-tracker-ho8l.onrender.com
Código: https://github.com/Osval1012/FitLife-Tracker-WEB-Trabajo-Final

| Requisito | Evidencia |
|---|---|
| Interfaz responsiva y validaciones | frontend/; capturas locales y públicas |
| API REST, JWT, rutas protegidas y errores | backend/src/ y pruebas |
| CRUD en tres entidades | ejercicio, alimentación y sueño, con propiedad por cuenta |
| Base persistente y relaciones | PostgreSQL 18 en Render; backend/src/schema.sql |
| Planificación, arquitectura, navegación y MER | Informe-proyecto.pdf |
| Diccionario de datos y endpoints | Documentacion-tecnica.pdf |
| Manual de usuario | Manual-usuario.pdf |
| Pruebas locales y CI | 22 pruebas; PGlite y PostgreSQL 17 aprobados |
| Pruebas del despliegue público | PRUEBAS-PUBLICAS.json; capturas 10 a 16 |
| Código publicado | GitHub, con historial original conservado |
| Video | video/FitLife-demostracion-final.mp4 |
| Acceso de evaluación | Cuenta creada; archivo privado separado del repositorio |

El video fue sustituido el 7 de diciembre por la grabación del estudiante de la web pública (6:05, con pista de audio). Se incluye únicamente en el paquete de Blackboard. Los videos anteriores se retiraron de la entrega.

## Mantenimiento

El plan gratuito de PostgreSQL dura 30 días desde el 5 de diciembre de 2026.
El servidor gratuito puede tardar cerca de un minuto al salir de reposo.
No se contrataron planes de pago. La evaluación debe realizarse antes del
vencimiento o el propietario debe mantener/migrar el alojamiento.

## Límites de la verificación

No se ha probado en un teléfono físico, Safari ni Firefox. La persistencia tras
cierre y reapertura se comprueba en CI; las pruebas públicas comprueban escritura
y lectura desde PostgreSQL. No se presentan las pruebas de CI como reinicio de Render.
