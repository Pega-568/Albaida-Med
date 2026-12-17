# Estado compartido y simulación de VitalLive 0.3.0

El escenario vive en `demo/data/scenarios.json`. `simulation.js` crea una sola copia mutable por documento y `app.js` la utiliza para las tres perspectivas. Django prepara el HTML; no recibe las interacciones.

## Configuración y datos

`people` contiene a Ana, Elena e Isabel. `links` relaciona a Ana con sus dos destinatarias, con independencia de sus permisos. `metrics` define nombres, unidades, iconos y descripciones de ritmo cardíaco, presión, descanso y actividad. `device` describe la fuente ficticia.

`initialRecords` contiene 64 registros históricos explícitos, desde el 16 de septiembre hasta el 13 de diciembre de 2026. No son puntos inventados durante el renderizado. Cada registro tiene `id`, `personId`, `indicator`, `value`, `unit`, `at`, `source`, `deviceId` y `context`. Presión usa `[sistólica, diastólica]`; descanso usa horas decimales; actividad usa pasos acumulados por fecha. La presentación convierte descanso a horas/minutos y el gráfico de presión usa solo la sistólica.

`simulation.start` fija el 14 de diciembre de 2026 a las 06:45. La zona explícita es `America/Bogota`. Los 12 eventos futuros son:

| Evento | Hora | Indicador | Contexto del guion |
| --- | --- | --- | --- |
| 1 | 07:00 | Descanso: 7 h 30 min | Termina el período de sueño |
| 2 | 08:30 | Ritmo: 74 lpm | Comienzo tranquilo de la mañana |
| 3 | 08:45 | Actividad: 120 pasos | Primeros desplazamientos de hoy |
| 4 | 10:15 | Ritmo: 86 lpm | Caminata ilustrativa |
| 5 | 10:30 | Actividad: 2450 pasos | Acumulado de la mañana |
| 6 | 12:00 | Presión: 120/78 mmHg | Medición puntual en reposo |
| 7 | 14:00 | Ritmo: 78 lpm | Momento tranquilo después de comer |
| 8 | 17:30 | Actividad: 5200 pasos | Acumulado de la tarde |
| 9 | 18:00 | Ritmo: 80 lpm | Después de un paseo breve |
| 10 | 20:30 | Presión: 116/74 mmHg | Segunda medición puntual |
| 11 | 21:00 | Actividad: 6800 pasos | Total del día |
| 12 | 22:00 | Ritmo: 70 lpm | Descanso al terminar el día |

Los valores describen ficción; no se clasifican mediante umbrales médicos. El descanso no cambia con cada evento y los pasos de hoy no se suman a los de ayer.

## Estado durante el uso

El controlador mantiene personas, vinculaciones, dispositivo, `records`, `latest`, `sharing`, `interactions`, `reviews`, secuencia de interacciones, reloj y selección de interfaz. La interfaz conserva perspectiva, indicador/período, selección profesional, intención de bienestar, preferencias, recorrido y borrador de permisos dentro de ese estado.

`latest` es una proyección calculada de `records`, no una segunda historia por perspectiva. `visibleRecords(state, who, indicator)` es el filtro común de categorías. `series()` filtra los registros disponibles dentro de los últimos 7, 30 o 90 días respecto al reloj simulado: no completa huecos ni exige un número fijo de puntos.

## Un único controlador temporal

El inicio está pausado. Reproducir programa un único `setTimeout` de cuatro segundos. Cada vencimiento aplica el próximo evento, actualiza `records`/`latest`, avanza el reloj y notifica al renderizador. Solo se programa otro vencimiento si sigue reproduciendo y quedan eventos.

Reproducir repetidamente es idempotente. El paso manual cancela el vencimiento pendiente antes de aplicar un evento y programa como máximo uno nuevo si estaba reproduciendo. Pausar cancela el vencimiento. El último evento marca el fin y detiene reproducción. Navegar o cambiar de perspectiva nunca crea otro controlador. Salir del documento pausa el existente.

Los cuatro segundos son una cadencia de exposición. El reloj del guion salta entre eventos; no representa el tiempo real, telemetría ni una reproducción clínica continua. El navegador puede ralentizar pestañas en segundo plano.

## Mensajes y revisiones

Un mensaje se selecciona y se confirma. El estado registra emisor, destinatario, texto, momento simulado e identificador/secuencia. La misma frase en el mismo momento simulado no crea un duplicado; tras otro evento puede repetirse intencionalmente. Cancelar no crea interacción. No hay envío de red.

Una revisión guarda profesional, momento, nota fija y los IDs de todos los registros actualmente autorizados. No copia valores. La cobertura es la unión de los IDs de revisiones previas de Isabel. `reviewStatus()` calcula:

- Sin registros autorizados: el conjunto actualmente visible está vacío.
- Información pendiente: hay al menos un ID actualmente visible sin cobertura.
- Información revisada: todos los IDs actualmente visibles tienen cobertura.

Autorizar una categoría existente puede añadir IDs pendientes. Un evento no autorizado no cambia la cobertura. Revocar retira los IDs de la evaluación actual, sin borrar las revisiones históricas internas. Reautorizar información previamente cubierta conserva esa cobertura; registros posteriores quedan pendientes.

La historia visible de revisiones profesionales intersecta sus IDs con los permisos vigentes. Oculta entradas sin IDs actualmente autorizados y recalcula los conteos. Las notas son genéricas y no guardan valores/categorías revocables. Ana conserva la interacción genérica de revisión y ve por separado el estado actual.

Las interacciones se ordenan por su inserción, con reloj monótono y secuencia creciente para desempatar un mismo momento. Inicio muestra las ocho más recientes en orden cronológico.

## Renderizado, foco y reinicio

El suscriptor del controlador actualiza las vistas sin cambiar ruta, desplazar la página ni anunciar cada valor por una región viva. Se conserva el foco por clave de control y la apertura de historiales al sustituir contenido. Los detalles de un registro abierto conservan su ID/momento original; los nuevos valores no sobrescriben ese registro pasado.

Restablecer preferencias afecta solo a las cuatro opciones de accesibilidad. Reiniciar demostración cancela el reloj y los temporizadores auxiliares pendientes, crea de nuevo el estado inicial, restablece controles y abre bienvenida. El aviso de reinicio tiene su propio temporizador nuevo. Recargar crea otro escenario original. No se utilizan cookies, localStorage, sessionStorage ni IndexedDB y no hay sincronización entre pestañas.

El escenario futuro completo continúa incluido en el archivo estático, inspeccionable como ficción. No se renderizan sus registros como disponibles antes del evento. Los permisos representan visualización de la demo, sin constituir una barrera de seguridad entre usuarios reales.
