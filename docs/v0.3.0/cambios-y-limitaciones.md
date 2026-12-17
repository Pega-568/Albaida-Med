# Cambios y límites de VitalLive 0.3.0

Se conservó la aplicación existente. La mejora concentra profundidad funcional en sus pantallas y cuatro destinos por perspectiva.

## Cambios

- Escenario normalizado: personas/vínculos, cuatro métricas, 64 registros históricos fechados y 12 eventos futuros explícitos. Se eliminaron las series y copias de salud por perspectiva de 0.2.0.
- Motor independiente de DOM con un único reloj, paso manual, reproducción, pausa, fin, actualización común y reinicio determinista.
- Tarjetas, detalle, historial, gráficos y tablas obtienen los registros disponibles del mismo estado. El gráfico usa las fechas reales del guion y admite un solo punto o ningún registro.
- Permisos para actividad, confirmación por nombre y protección contra pérdida silenciosa de borradores. Revocación aplicada a últimos valores, historia, tendencias, tablas, detalles e informe.
- Familiar organizado por personas vinculadas, con tendencias autorizadas y mensajes seleccionados/confirmados que llegan al inicio de Ana.
- Profesional organizado por selección de Ana, con estados vacío/pendiente/revisado y revisión de IDs. Nuevos registros/autorizaciones y revocación recalculan el seguimiento.
- Inicio personal con interacciones recientes y estado de revisión actual. Orden estable para acciones en el mismo momento simulado.
- Preservación de foco y detalles desplegados durante eventos. Actualizaciones automáticas sin anuncios de cada medición. Ajustes acotados para cuatro tarjetas y texto al 200%.
- Marca y paquete 0.3.0. Exportación con `--zip`, prueba del ZIP real en carpeta temporal y comprobación final de correspondencia con dist.
- Pruebas del motor, secuencia integral de 23 pasos y estados nuevos, conservando la matriz responsive previa.

## Límites

- No hay autenticación, base de datos, servicios clínicos, dispositivos reales, chat, diagnósticos, prescripciones, IA médica ni cálculo de riesgos.
- Permisos de demostración: el escenario completo es inspeccionable y se puede elegir cualquier perspectiva. Vínculo/identidad se conservan al revocar categorías.
- Estado efímero e independiente por documento. Recargar restaura incluso permisos revocados; otras pestañas comienzan de cero.
- Un día predeterminado, sin azar ni tiempo real. Se avanza de evento en evento; el navegador puede retrasar reproducción en segundo plano.
- Presión se grafica como sistólica; descanso usa horas decimales en la serie y horas/minutos en valores legibles; actividad es acumulado de cada día.
- Las revisiones son cobertura de IDs dentro de la sesión y notas genéricas, sin expediente clínico ni auditoría persistente.
- Una misma frase en el mismo momento simulado se deduplica. No hay edición, conversación remota ni notificaciones.
- Inicio presenta las ocho interacciones más recientes, en orden cronológico. Las anteriores siguen en memoria hasta reiniciar.
- El enrutador conserva aliases/tolerancia anteriores; no se hizo un rediseño general de URLs.
- El exportador no limpia archivos obsoletos del destino: usar una carpeta de salida dedicada. El ZIP refleja el contenido exportado.
- La auditoría automática usa Chromium con tamaños emulados. Pendientes Safari/Firefox, dispositivos físicos, lectores de pantalla, conformidad formal y pruebas de usabilidad con personas.
- No se publicó remotamente ni se generó una URL/QR públicos. Pages conserva el flujo manual previo y ejecuta pruebas Django; Node/Playwright se verifican localmente.

## Evidencia histórica y problemas corregidos

La primera línea base 0.2.0 registró una interrupción de favicon durante navegación; la repetición completa pasó. Ambos JSON se conservaron. En desarrollo, la regresión detectó desbordamiento del valor de descanso en Registros a 320 px con texto al 200%; se ajustaron el salto de fila y el ajuste de texto antes de la validación final. La suite espera ahora la finalización de cargas antes de cambiar de documento para evitar cancelaciones de favicon; no ignora fallos de recursos. Los intentos y resultados se detallan en resultados-pruebas.txt.

Los informes en `docs/revision-flujos/` describen 0.2.0 y no deben interpretarse como el comportamiento actual. El nuevo mapa está en `docs/v0.3.0/flujos.txt`.
