# Verificación actual de Albaida

La integración de identidad de Albaida y Markab Studio conserva la versión funcional 0.3.0. Se ejecutaron las **6 pruebas Django**, **13 pruebas del motor**, el **flujo conectado de 23 pasos**, la regresión anterior y la nueva suite de identidad.

| Suite | Diseños | Auditorías axe | Resultado |
| --- | --- | --- | --- |
| Regresión anterior: 21 variantes, seis resoluciones, preferencias y texto 200% | 252 | 52 | Aprobada; scope complete |
| Flujo conectado y estados de seguimiento | 16 | 11 | 23 pasos y 6 grupos adicionales aprobados |
| Identidad: ambos temas, apertura, preferencias y texto 200% | 296 | 72 | 10 grupos aprobados |
| Total | **564** | **135** | Sin incidencias axe registradas |

Las pasadas normales no registran errores inesperados de consola ni recursos fallidos. El logo de Markab se bloqueó en un caso deliberado para comprobar la recuperación; ese fallo esperado se registra aparte.

Los originales de Logos/ y las ocho copias se verificaron byte a byte. El motor no cambió y scenarios.json es idéntico al previo excluyendo brand. Cambiar tema no altera permisos, registros, interacciones, reproducción, perspectiva ni sección. El ZIP se comprueba contra la exportación.

La suite de identidad cubre 21 variantes a 320/390/768/1440 en ambos temas. Añade ocho pantallas con preferencias combinadas y texto al 200% en esos cuatro tamaños; audita las pantallas/componentes compartidos y cuatro diálogos por tema. Se verifican tiempos y cinco formas de omitir la apertura, falta de imagen, foco, ausencia de clic posterior, no repetición y archivo local sin red. Las capturas permiten revisar pequeños teléfonos, teléfonos, tabletas y escritorio emulados.

El ajuste visual final limitó el color del interruptor a la pista redondeada conservando su zona táctil; se volvió a ejecutar completa la suite de identidad y se actualizaron capturas. Los helpers de pruebas reconocen la apertura y evitan correr contra su cierre automático. No se modificaron las acciones de simulación, consentimiento o revisión.

## Evidencia

- [Resultados detallados en TXT](identidad-albaida/RESULTADOS.txt).
- [Resumen actual](identidad-albaida/resumen-validacion.json) y [suite de identidad](identidad-albaida/branding-results.json).
- [Regresión funcional](browser-results.json) y [secuencia conectada](v0.3.0/connected-results.json).
- [Integridad de entrega](identidad-albaida/integridad-entrega.json), [preservación funcional](identidad-albaida/preservacion-funcional.json) y [contrastes](identidad-albaida/contrastes-tokens.json).
- Capturas de identidad en `docs/identidad-albaida/capturas/`; las de seguimiento permanecen en sus carpetas anteriores.

## Reproducir

Seguir el [README](../README.md): `python manage.py check`, `python manage.py test`, servidores Django en 8000 y estático en 4173, y `npm test`. Por separado: `npm run test:model`, `test:connected`, `test:browser` y `test:branding`. No cambiar recursos de la app durante una pasada. Reconstruir carpeta y ZIP con `python manage.py export_static --zip`.

La verificación es Chromium con tamaños emulados, no hardware físico ni lectores de pantalla. No se afirma conformidad WCAG integral. Los informes previos de VitalLive se conservan como cortes históricos; los resultados vigentes de identidad son los enlazados arriba. No se publicó ni se comprobó un sitio remoto en esta intervención.

## Funcionamiento automático vigente

El seguimiento se inicia solo al finalizar la apertura y continúa en días sucesivos. Las pruebas de diseño lo pausan desde la UI para estabilizar las capturas. El flujo conectado verifica el arranque automático, el paso al siguiente día y un único temporizador al reiniciar. Se añadió una prueba del motor de 27 eventos/91 IDs únicos y una comprobación de navegador de 26 eventos/90 IDs únicos. La apertura es clara, con el logo normal intacto y sin botón visible; clic/toque/teclas siguen operativos. La evidencia vigente está en docs/automatico/ y el alcance en docs/actualizacion-automatica.txt.
