# Mapudungukeaiñ Fill Püle

Un juego para aprender mapudungun (grafemario Unificado), con niveles desde Principiante hasta Kimche, lecturas, pronunciación, vestuario, lof, palin y epew.

Juega en: https://brogers36.github.io/Mapudungukeain/

Diccionario compañero, **Tañi Nemülkawe: Miawülkeafiel ñi Kewün Fill Püle** (mapudungun, español e inglés, con juegos de vocabulario): https://brogers36.github.io/Mapudungukeain/diccionario/ (página: https://brogers36.github.io/Mapudungukeain/diccionario/acerca/) · cómo se arma: `tools/dicc/README.md`.

Constructor de verbos (arma y conjuga verbos, con la fuente de cada forma): https://brogers36.github.io/Mapudungukeain/verbos/ (página: https://brogers36.github.io/Mapudungukeain/verbos/acerca/) · cómo se actualiza: `tools/verbos/README.md`.

Todas las apps en un solo lugar, para instalarlas sin App Store ni Google Play (Kewün Newen, este juego, Tañi Nemülkawe, el constructor de verbos y Ruka mew): https://brogers36.github.io/apps/

Todo el juego está en un solo archivo, `index.html`. El progreso se guarda en el navegador de cada jugador.

## App

El sitio funciona como app instalable (PWA): en Android, Chrome ofrece «Instalar la app»; en iPhone/iPad, Safari → Compartir → «Añadir a pantalla de inicio». Una vez abierto, el juego funciona sin conexión.

`tools/make_site.py` arma `index.html`, el manifiesto, los íconos y `sw.js` a partir del archivo del juego.

## Novedades (avisos de actualización)

Cada app avisa a los jugadores cuando se actualiza: `novedades.js` lee el `novedades.json` de la app al abrirla y muestra las entradas que el jugador todavía no ha visto; si la app se reemplazó mientras estaba abierta y no hay entrada nueva, ofrece recargar. Con «🔔 Avisarme», en Chrome y Edge con la app instalada, `novedades_sw.js` revisa el archivo unas dos veces al día y muestra una notificación aunque la app esté cerrada (en iPhone y Firefox el aviso aparece al abrirla). Sin servidor y sin cuentas.

**Con cada actualización que los jugadores deban conocer, agrega una entrada y súbela junto con el cambio:**

```
python3 tools/novedad.py juego|diccionario|verbos|ruka "Texto breve en español." "Short text in English."
```

Una frase para jugadores (qué pueden hacer o ver ahora), no cómo se hizo. `tools/novedades.js` y `tools/novedades_sw.js` son copias para `make_site.py`; el mismo archivo está en Kewün Newen (`www/`) y en el centro de apps (brogers36/apps), que reúne los avisos de las cinco apps.

## Derechos

El analizador morfológico que usa el diccionario (`diccionario/motor.js`) es © 2026 Brandon M. A. Rogers, todos los derechos
reservados: no se permite copiarlo, modificarlo, redistribuirlo ni reutilizarlo, total o parcialmente, sin permiso escrito.
The morphological parser used by the dictionary (`diccionario/motor.js`) is © 2026 Brandon M. A. Rogers, all rights
reserved: no copying, modification, redistribution or reuse, in whole or in part, without written permission.
