# Revisión inicial y navegación propuesta

Revisión realizada el 16 de diciembre de 2026 antes de modificar las fuentes.

## Estructura conservada
Django 5.2, plantillas HTML por pantalla, componentes SVG, CSS con variables, JavaScript autónomo, escenario JSON y comando `export_static`. No hay base de datos ni autenticación. Se conservan el paisaje ilustrado, tarjetas, gráficos SVG, selector de perspectiva, diálogo accesible y exportador.

## Inventario inicial
Bienvenida; inicio personal; salud; registros; tendencias con tres intervalos; bienestar; controles; círculo; familia; detalle familiar; profesional; informe; perfil; preferencias. Hay pruebas Django y un guion Playwright, pero no documentación de entrega ni informe de pruebas terminado.

## Problemas encontrados
- La persona principal es Andrea (32), mientras familia y profesional muestran principalmente a Elena (63). No existe la historia compartida de Ana (48).
- Permisos globales sin destinatario ni consentimiento explícito; los cambios no alteran las vistas familiar y profesional.
- La perspectiva se deduce únicamente de la pantalla y se pierde en perfil y preferencias.
- No hay recorrido guiado ni secuencia de exposición ni reinicio de toda la sesión.
- Muchos textos móviles entre 8 y 12 px; la demostración deja de identificarse en la cabecera móvil.
- Las capturas existentes se tomaron durante una animación de opacidad. El guion no verifica realmente el reinicio completo ni el botón Atrás.
- Marca y datos de personas repetidos en plantillas y JavaScript.

## Mapa actualizado previsto
Bienvenida → recorrido guiado / exploración libre / elección de perspectiva.
Personal: Inicio → Mi salud (registros, tendencias, comprensión, bienestar, controles) → Mi familia (personas, permisos por destinatario) → Perfil (ayuda, accesibilidad, reinicio).
Familiar (Elena): Inicio de acompañamiento → Compartido de Ana → Accesos autorizados → Perfil.
Profesional (Isabel): Inicio con resumen de Ana → Informe → Accesos autorizados → Perfil.
Cada perspectiva dispone del selector global. Perfil y preferencias conservan la perspectiva en la URL. Rutas hash para carga directa y botón Atrás en GitHub Pages.

## Recorridos
- Jurado, 30–60 s: inicio de Ana → tendencia → comprensión → consentimiento → vista familiar → vista profesional, con controles Anterior / Continuar / Salir.
- Libre: todas las secciones disponibles con cuatro destinos por perspectiva.
- Exposición, menos de 20 s: tres escenas manuales (Ana / compartir / profesional), sin temporizador obligatorio; capturas de respaldo.
