# Tañi Nemülkawe: cómo se arma el diccionario

El diccionario (`diccionario/`) es una app aparte que vive en el mismo sitio que el juego. Comparte con el juego el idioma
(`mpk_lang`), el grafemario (`mpk_graf`) y los ngülliw (`mpk_nuts`), porque los dos están en el mismo origen.

## Archivos de entrada (esta carpeta)

| archivo | qué es |
|---|---|
| `game_vocab.json` | todas las palabras y frases que enseña el juego (sale de `extract.js`) |
| `core_extra.tsv` | entradas del núcleo escritas a mano: palabra, clave de Augusta (`-` = ninguna), clase, español, inglés, tema |
| `../aug1916/augusta1916_entries.json` | el diccionario de Augusta (1916), leído del original impreso (ver `tools/aug1916/README.md`) |
| `builder.json`, `builder_en.json` | formas para «Arma la palabra»: segmentaciones del corpus de oro que el analizador reproduce, con español (del analizador) e inglés (`builder_en.py`) |
| `parser_extra.tsv` | entradas tomadas del léxico del analizador: raíces de Augusta que no se ubicaron en el escaneo y raíces por dictamen |
| `loan_stems.json`, `loan_en.tsv` | las 246 raíces tomadas del español que conoce el analizador, con su forma principal, variantes e inglés |
| `motor_patches.js`, `motor_edits.json` | dictámenes aplicados a la copia del analizador que usa el diccionario |
| `rootfreq.json` | frecuencia en el corpus AVENUE sumada por raíz |
| `revisiones.json` | (opcional) las decisiones exportadas desde la copia maestra |

## Derechos

- Catrileo (1995) y la edición digital de Augusta (2019, adaptada de CORLEXIM) tienen derechos vigentes: su texto no se
  publica ni se guarda en este repositorio. La edición digital se usa solo fuera del repositorio, para confirmar
  titulares y como referencia en la copia maestra privada.
- `clean_motor.js` quita del analizador las definiciones de esas fuentes. Deja de cada una el prefijo mínimo (casi
  siempre la etiqueta y una palabra) que el analizador necesita para decidir si una raíz es verbo, sustantivo o
  adjetivo, y agrega el texto de 1916 en un campo aparte para mostrarlo. Se comprobó que las 20.000 formas más
  frecuentes del corpus AVENUE se analizan igual antes y después.

## Analizador

El diccionario usa el analizador **build 182** (2026-11-28: tilde aguda leída como vocal simple, chemí; -l-e > -le, elupale, Konfuley, con -le final leído como condicional; -n-e > -ne, kuñiwtuneal; la segmentación muestra la raíz como la escribe la palabra, adum-uw-ke-fu-y, y la búsqueda sigue usando adüm; 2026-11-28: las capas 173-181a del analista, entre ellas las etiquetas de categoría de Augusta para palabras enteras, sustantivos verbales en -nge-n, ningún verbalizador sobre raíces verbales, pipi- como raíz y -pe-la- siempre segmentado pe-la; 2026-11-24: la capa de la auditoría M1-M14 y los dictámenes R1-R18 del analista, p. ej. punen «hijo» como sustantivo, -le final como condicional, -pe-la- dubitativo «quizás», palabras españolas sin cortar; 2026-11-22: verbo elegido por los traductores de AVENUE cuando la raíz se usa como verbo y la glosa es un sustantivo, kellu «ayudar», no «ayudante»; -e-chi es el imperativo de 1sg con -e- inverso, kellu-e-chi «¡que sea yo ayudado!», y -e-n se lee primero como «¡ayúdame!»; raíces compuestas abiertas, wiño + chillka-tu-n; pire- «nevar» es raíz, pire-le-y; 2026-11-18: -e-n, -e-l-i y el imperativo -e-chi sin -(m)ew leídos como 2sg→1sg, Smeets 2008: 157-160; el adverbial fam-e-chi, chum-e-chi queda como antes) sin cambios: todos los dictámenes viven en el propio
analizador, incluidos «presente o pasado» para las formas sin marca de tiempo (2026-11-07) y *la-lu* «el muerto, el que
murió» (2026-11-09). `motor_patches.js` y `motor_edits.json` quedan vacíos; úsalos solo para un dictamen que todavía no
esté en el analizador.

`diccionario/motor_dictamenes.js` (2026-12-01) es una capa sobre `motor.js`, cargada por `worker.js` antes de
`motor_cond.js`, con los dictámenes del analizador build 186b que `motor.js` (build 185) todavía no trae: *tuw-ün*
«proceder de» (no *tu-w-ün*), *pital* «hospital» y *femechi* / *vemechi* como una sola palabra. Al reconstruir `motor.js`
desde build 186b o posterior, borrar la capa y sus dos líneas en `worker.js` y `sw_template.js`.

`diccionario/motor_2a.js` (2026-12-02) es otra capa, cargada después de `motor_cond.js`: el agente de 2.a persona
-mu/-mo (posición 6) ante -yu/-iñ, con o sin el futuro -a- (*pe-mu-yu*, *ferene-mo-a-iñ*, posiciones 6, 9, 2, marcado
`order:2A-before-NRLD`), *fürene-mo-a-n*, y la lectura 2A ofrecida como alternativa en -mu-a-n de 1sg (analizador builds
187-189). Al reconstruir `motor.js` desde build 189 o posterior, borrarla igual que la anterior.

`diccionario/motor_kutran.js` (2026-12-02) es otra capa, cargada después de `motor_2a.js`: *kutran-(n)ge-* con el
-nge- verbalizador (posición 36), las raíces compuestas enteras *piwkeye-*, *kutranpiwkeye-* y *kutranyepiwke-* (con *che*
incorporado dentro de la raíz) y *kutran-yem* como sustantivo + -yem (analizador build 190a). Al reconstruir `motor.js`
desde build 190a o posterior, borrarla igual que las anteriores.

## Ejemplos

`build_examples.js` toma del corpus AVENUE hasta tres oraciones por raíz (solo mapudungun, sin cambio de código al
español, sin nombres propios, de 3 a 12 palabras) y escribe `diccionario/ejemplos.js`.

## Reconstruir

```
node extract.js ../../index.html "Mapudungun Verb Parser 140.html" GOLD.csv .   # game_vocab.json, builder.json, motor.js
python3 build_dict.py ../../diccionario/datos.js && node clean_motor.js motor.js ../aug1916/augusta1916_entries.json ../../diccionario/motor.js ../../diccionario/datos.js   # sin texto con derechos
python3 builder_en.py builder.json builder_en.json
python3 build_dict.py ../../diccionario/datos.js            # también escribe datos_es.js (vacío por ahora)
node build_examples.js CORPUS_DIR ../../diccionario/motor.js ../../diccionario/datos.js ../../diccionario/ejemplos.js
sed "s/__VERSION__/$(date +%Y%m%d%H%M%S)/" sw_template.js > ../../diccionario/sw.js
python3 build_master.py ../../diccionario/datos.js copia_maestra.html PRIVADO/augusta_digital_entries.json   # copia de revisión; NO se publica
```

## Revisión

La copia maestra es un solo archivo HTML con todas las entradas editables. Exporta `revisiones.json`, que es acumulativo
(trae también las revisiones ya publicadas). Ponerlo en esta carpeta y volver a correr `build_dict.py` publica los
cambios: los campos editados reemplazan a los originales y la marca «Revisado» aparece en la app.

## Analizador: fuera del repositorio público

El código del analizador (y lo que se deriva de él: `builder.json`, `parser_extra.tsv`, `loan_stems.json`, `rootfreq.json`,
`extract.js`, `clean_motor.js`, `motor_patches.js`, `motor_edits.json`, `tools/parser/`) ya no está en este repositorio.
Se guarda aparte (por defecto en `/home/claude/privado_parser/`; `build_dict.py` lo busca ahí con la variable
`MPK_PRIVADO`). `diccionario/motor.js` se publica minificado y con los nombres internos cambiados, con el aviso de
derechos al comienzo:

```
# el motor público lleva cuatro raíces inventadas como marca de agua (lista en el archivo privado CANARIOS.txt)
terser motor_publico_marcado.js --compress --mangle toplevel,reserved=['MOTOR'] --comments false -o motor_min.js
# y anteponer el aviso de derechos de autor (ver el comienzo de diccionario/motor.js)
```


## Engine source (build 162 on)

The engine is no longer patched in place. The private source tree (`privado_parser/src153`: core, patch layer, UI and
meaning region, page, and the list of differences between the app and the dictionary engine) rebuilds the parser app,
the dictionary engine and the marked public engine in one step:

    python3 build_app.py . "Mapudungun Verb Parser 153.html" app_script.js motor_legible_build153.js motor_publico_marcado.js ../CANARIOS.txt

then minify `motor_publico_marcado.js` with terser into `diccionario/motor.js` as before.
