# Navegación de Albaida 0.3.0

Se mantienen 16 pantallas y 21 variantes canónicas de URL, sin añadir destinos principales. Las pantallas son secciones de un único documento y el servidor solo resuelve la raíz. Un fragmento como `#perfil?vista=family` contiene su parámetro dentro del hash.

| Perspectiva | Cuatro destinos del menú |
| --- | --- |
| Ana | Inicio `#inicio`; Mi salud `#salud`; Mi familia `#circulo`; Perfil `#perfil` |
| Elena | Inicio `#familia`; Compartido `#familia/ana`; Accesos `#accesos?vista=family`; Perfil `#perfil?vista=family` |
| Isabel | Inicio `#profesional`; Informe `#informe`; Accesos `#accesos?vista=professional`; Perfil `#perfil?vista=professional` |

El menú puede añadir `vista` redundante a las rutas específicas. El selector abre el inicio de cada perspectiva, salvo en Perfil y preferencias, donde conserva la sección. El avatar y el acceso a preferencias conservan el contexto. Cambiar papel no autentica ni reinicia el escenario.

| Pantalla | Fragmento | Comportamiento actual |
| --- | --- | --- |
| Bienvenida | `#bienvenida` | Libre, guía y tres escenas |
| Inicio | `#inicio` | Cuatro últimos valores, fechas, círculo, mensaje/revisión y estado actual |
| Mi salud | `#salud` | Entradas a seguimiento y comprensión |
| Registros | `#registros` | Últimos registros, detalle e historial completo disponible |
| Tendencias | `#tendencias` | Cuatro indicadores; 7/30/90 días respecto al reloj; tabla |
| Comprensión | `#comprender` | Contexto conceptual, sin cifras clínicas fijas |
| Bienestar | `#bienestar` | Intención temporal seleccionable |
| Controles | `#controles` | Cita del escenario y preparación conceptual |
| Círculo | `#circulo` | Vínculos existentes y permisos por persona |
| Inicio familiar | `#familia` | Seleccionar a Ana desde personas vinculadas |
| Detalle familiar | `#familia/ana` | Valores, historia y tendencias autorizadas; mensaje con confirmación |
| Profesional | `#profesional` | Lista y selección de Ana; detalle, cobertura de revisión y acción de revisar |
| Informe | `#informe` | Registros/historia autorizados y estado vigente |
| Accesos | `#accesos?vista=family` o `professional` | Consulta filtrada; sin edición |
| Perfil | `#perfil`, con vista opcional | Ayuda, preferencias, permisos de Ana y reinicio |
| Preferencias | `#preferencias`, con vista opcional | Texto, contraste, movimiento y vista sencilla |

La selección profesional abre detalle dentro de la misma ruta y ofrece volver a personas vinculadas. Informe es válido en carga directa y conserva el detalle al regresar. El detalle familiar mantiene su ruta previa. No hay pantallas sin retorno.

El reloj discreto está disponible en todas las perspectivas. Su estado sobrevive a cambios hash y a Atrás/Adelante. Los cambios de indicador, período, permisos, selección profesional y mensajes no crean otra URL. Recargar conserva la ruta/contexto codificados pero restaura todo el estado temporal.

Guía: Inicio → Tendencias → Comprender → Círculo → Familia → Profesional. Exposición: Inicio → Círculo → Profesional. Ambas son manuales, permiten omitir acciones y reutilizan el reloj común. Al terminar se puede volver a Ana para consultar consecuencias.

Diálogos: detalle de registro, perspectiva, consentimiento, ayuda, reinicio, mensaje con confirmación, preparación e información. Escape/cancelar no aplican borradores. Se mantiene el foco y se recupera su control de origen incluso si un evento reemplazó su tarjeta.

Los diagramas completos y las reglas de rutas inválidas están en [flujos.txt](v0.3.0/flujos.txt), junto al [diagrama Mermaid](v0.3.0/flujo-conectado.mmd) y las [matrices](v0.3.0/matrices.txt). No hay un enlace de exploración directa de Tendencias a Comprender: ese salto pertenece al recorrido guiado.

La apertura de Markab se muestra una vez por carga, conservando el fragmento solicitado. No es una ruta nueva ni una segunda introducción para Albaida. El tema se elige en las preferencias existentes desde cualquiera de las tres perspectivas; no navega, recarga ni cambia el estado del seguimiento.
