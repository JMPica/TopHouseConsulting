# Top House Marine: el heroe con video

Paquete de diseno del heroe de `nautica.html`. Todo lo que hay aqui se decidio
antes de gastar un credito. El copy de las bandas va literal a la web.

## Estado (3/11/2026)

- Paleta azul: HECHA (body.mar en site.css), velo del heroe incluido.
- Video: HECHO y aprobado por Top House. Generado en Runway (la cuenta de
  Higgsfield estaba a 0):
  - Fotograma inicial: Nano Banana Pro, 2K, dos variantes (40 creditos).
    Elegida la B: proa centrada, canal libre hasta el faro.
  - Video: Kling 3.0 Pro, image-to-video. Pedido a 8 s, Runway lo dio a
    5 s (60 creditos). Recortado a 3,79 s: el ultimo segundo rozaba el
    espigon, desenfocado y sin pararse. El final elegido es la proa
    saliendo por la bocana, faro a la izquierda y mar abierto delante.
  - Bruto y copias de revision en previsualitzacio/marine/ (fuera del repo).
- Procesado: marine-scrub.mp4 (1600x900, 24 fps, keyframe cada 8, crf 24,
  2,9 MB), marine-poster.jpg, marine-ending.jpg y marine-mobil/ (97
  fotogramas 540x1174 en webp, 1,9 MB). El mismo motor que la portada.

## El concepto, y por que

Tres candidatos, decididos con la Sala de Genios (Hormozi + Sutherland):

1. **Subir a bordo** (pantalan, cubierta, camarote, proa). Descartado: muchas
   superficies y geometria de cerca (barandillas, escaleras, manos), que es lo
   que el video generado rompe. Y un vendedor no necesita que le ensenen su
   propio barco por dentro.
2. **Salir a navegar, desde la proa.** ELEGIDO.
3. **Dron cenital sobre un velero que sale del puerto.** Bonito y facil de
   generar, pero frio: se mira el barco desde fuera, no se siente.

Por que el 2:

- *Sutherland*: la proa saliendo por la bocana es el sabado que el propietario
  quiere recuperar, y a la vez el barco yendose a su nuevo dueno. Y la bocana es
  el umbral de Marine, igual que la puerta al mar lo es de la portada: la misma
  marca contada en el agua.
- *Hormozi*: el dolor del vendedor es el barco parado que paga cada mes y los
  sabados perdidos ensenandolo. Las tres bandas van de ese dolor a la salida,
  y la ultima se posa sobre la oferta.
- *Leyes del video*: un solo empuje hacia delante (bajar = avanzar), materia
  agradecida (agua, bruma, luz, siluetas lejanas), sin personas, y un final en
  calma: mar abierto, horizonte bajo el centro, sol bajo. El agua de la mitad
  de abajo es zona tranquila para el texto final.

## Las bandas (castellano; catalan e ingles en idiomas/)

| Banda | Momento del plano | Texto |
|---|---|---|
| 1 | Amarrado, entre las dos filas de barcos | "¿Cuándo salió / por última vez?" Sub: "El amarre y el seguro se pagan igual." |
| 2 | Cruzando la bocana, junto al faro | "Vendemos casas / en el Maresme." Sub: "Un barco pide lo mismo: un buen precio, buenas fotos y alguien que lo enseñe." |
| 3 | Mar abierto, en reposo | "Vendemos también / su barco." Sub: "Valoración gratuita en el puerto. Si no se vende, no paga." Botones: "Valorar mi barco" y "Llamar al 605 27 31 50" |

Las dos primeras, partidas a izquierda y derecha sobre las filas de barcos; el
carril central (canal y bocana) siempre libre. La tercera, centrada sobre el agua.

## Coste (consultado el 31/10, sin gastar nada)

| Paso | Modelo | Creditos |
|---|---|---|
| Fotograma inicial 16:9 | gpt_image_2_5 | 0,25 |
| Video 8 s, sin sonido | **Kling 3.0 Pro (recomendado)** | 14 |
| Video 8 s, sin sonido | Kling 3.0 Std | 12 |
| Video 8 s, 720p | Seedance 2.5 | 56 |
| Video 8 s, 1080p | Seedance 2.5 | 128 |

Con unos 30 creditos cabe el plano con Kling 3.0 Pro y un segundo intento.

## Prompts

### Fotograma inicial

Eye-level view from the foredeck of a white sailing yacht moored in a small
Mediterranean marina on the Catalan coast at first light, the bow pointing
straight ahead down a calm channel of water between two rows of moored
sailboats. The harbour mouth, with its stone breakwater and a small white
lighthouse, sits far ahead in the exact center of the frame, open sea beyond.
Composed as the first moment of a slow forward glide out to sea. Soft dawn
light from ahead, the low sun just below the horizon warming the sky pale gold
over deep blue water. Palette: deep sea blue, navy shadows, mist white, a touch
of brass on the deck fittings. Atmosphere: thin sea mist, gentle ripples, a few
gulls far away. The moored boats on the left and right form calm, softly
shadowed walls along both sides of the frame; the channel and the harbour mouth
stay clear in the middle. Cinematic, photorealistic, 16:9. No text, no logos,
no lettering, no boat names, no people anywhere.

### Video (image-to-video, 8 s, sin sonido)

One continuous shot, no cuts. The camera on the foredeck of a sailing yacht
glides slowly straight forward down the calm marina channel, past the moored
boats on both sides, out through the harbour mouth beside the stone breakwater
and its small white lighthouse, and onto the open sea. The yacht stays alive
throughout: a gentle rise and fall on the water, the forestay and lines swaying
slightly. The scene stays alive: ripples, thin drifting mist, gulls far away,
the dawn light growing warmer. As the bow clears the harbour mouth a light spray
of sea water catches the lens for a moment with a brief soft blur. The shot ends
at rest on open sea: the bow steady at the bottom center, calm deep blue water
filling the lower half, the horizon a little below the middle, the low golden
sun just above the horizon at the center, a clear pale sky above. No text, no
logos, no lettering, no people anywhere.

## Lo que se hizo cuando hubo video (hecho)

1. Fotograma, revisarlo (marcas, nombres de barco, composicion) y ensenarlo.
2. Video, revisar inicio, medio y final, y PUERTA: lo aprueba Top House antes
   de montar nada.
3. Procesarlo como el de la portada (recodificado para scroll, poster, final,
   y la secuencia de fotogramas para el movil).
4. site.js lee hoy las rutas del video escritas a pelo. Pasarlas a atributos
   del heroe (data-video, data-poster, data-ending, data-seq) para que la
   portada y Marine compartan motor, y que el formulario de site.js no se
   enganche al de nautica.js.
5. Bandas con el copy de arriba, prueba de lectura sobre el peor fotograma de
   cada banda, y prueba de scroll a golpes.

---

## Publicar un barco desde Mobilia (desde el 9/11/2026)

Los barcos se dan de alta en Mobilia como una ficha más: precio, fotos,
municipio y título. Lo que la convierte en barco es **la primera línea de la
descripción**, que tiene que ser la eslora. Debajo, el resto de datos, uno
por línea, y después el texto normal:

```
Eslora: 9,5 m
Año: 2015
Motor: Yanmar 21 CV
Horas: 850
Puerto: Arenys de Mar

Velero de crucero en muy buen estado...
```

- Con la línea `Eslora:`, la ficha sale de Comprar/Alquilar y aparece en la
  página de Marine, con su ficha propia en azul (`/es/barco/REF`,
  `/vaixell/REF`, `/en/boat/REF`). Tarda hasta 15 minutos (la copia de
  Mobilia).
- Esas líneas se convierten en la tabla de datos de la ficha (hasta 10), y
  las tres primeras salen en la tarjeta de la lista.
- El tipo de inmueble de Mobilia da igual. Si un día se quiere marcar por
  tipo, se puede poner en `mobilia-config.php`: `'tipos_marine' => 'Nombre'`.
- Que vaya o no a los portales se decide en Mobilia, ficha a ficha, como
  siempre.

## Revision de textos (29/12/2026)

- Los sabados salian cuatro veces; ahora solo en la segunda banda.
- El amarre no se "vende": se traspasa, segun el contrato y las normas de
  cada puerto. En catalan, la plaza es "amarrador" (asi lo dicen Ports de la
  Generalitat y el Club Nautic d'Arenys); "amarratge" es el gasto.
- Nada de lo que dice la pagina es nuevo como servicio. Preguntas anadidas:
  los papeles para vender y el traspaso del amarre.
- Bloque "¿Busca barco?": deja el formulario en modo comprar
  (`data-modo="comprar"`; los textos los cambia assets/nautica.js).
- Ficha de barco: los nombres de los datos (Eslora, Año, Horas...) se
  escriben en castellano en Mobilia y salen traducidos ($NOM_DATO en
  immoble.php). No ensena certificado energetico.
- La opcion "Alquilar" se quito del formulario: ningun texto explicaba ese servicio (29/12/2026).

### De donde salen los datos legales (comprobado el 29/12/2026)

- Traspaso del amarre: Ley 10/2019, art. 104.6 y 105 (BOE-A-2020-443). Se
  comunica al gestor del puerto, que lo verifica, lo autoriza si procede y
  tiene un mes de tanteo. La Ley 5/1998 esta DEROGADA: no usarla.
- Venta de un barco matriculado: Real Decreto 1435/2010, art. 17.3
  (BOE-A-2010-17038). El vendedor lo comunica en tres meses como maximo. Los
  de hasta 12 m con marcado CE pueden ir sin matricula (art. 8), por eso el
  texto dice "Si esta matriculado".
- Sin leer: el reglamento del Club Nautic d'Arenys (es un PDF).
- Los tramites en Capitania Maritima NO entran en el encargo (confirmado el
  29/12/2026). Ningun texto debe prometerlos.

## Segunda revision de textos, con la Sala de Genios (30/12/2026)

- La duda del propietario es "por que una inmobiliaria". Se contesta de
  frente en el video, en los pasos y en la primera pregunta.
- En El Masnou hay brokers especializados: la pagina no presume de experto en
  barcos. Lo propio es la oficina en Arenys y mas de diez años de casas.
- Los seis recuadros son los pasos del encargo, numerados y en orden.
- Fuera lo que no se puede demostrar: comparar con ventas reales de barcos y
  "lo que nos preguntan siempre".
- Falta: el porcentaje que se cobra, y barcos vendidos si los hay.
