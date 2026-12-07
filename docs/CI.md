# Pruebas automáticas

El workflow `.github/workflows/tests.yml` ejecuta la misma suite de integración
en dos trabajos independientes: PostgreSQL embebido (PGlite) y PostgreSQL 17
como servicio real de GitHub Actions. Cada ejecución usa datos ficticios y una
base de pruebas nueva. La contraseña incluida en el workflow pertenece solo al
contenedor temporal de CI; no es una credencial de producción.

Para ejecutar localmente: `npm ci` y `npm test`.

Para probar contra un servidor PostgreSQL, se configura `TEST_DATABASE_URL` con
una base **vacía y exclusiva para pruebas** antes de ejecutar `npm test`.
La suite requiere una base aislada; no debe ejecutarse contra la base de usuarios.

La ejecución local del 3 de diciembre de 2026 aprobó las 18 pruebas.
Los resultados en GitHub se consultan en la pestaña Actions del repositorio.

Ejecución verificada y aprobada en ambos motores:
https://github.com/Osval1012/FitLife-Tracker-WEB-Trabajo-Final/actions/runs/47237376026

Revisión del 6 de diciembre: suite ampliada a 22 pruebas, todas aprobadas localmente.
Se añadieron propietario/id no confiables, cabeceras y archivos privados, bloqueo
de escrituras entre orígenes y límite de intentos de autenticación.
