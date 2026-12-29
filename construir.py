#!/usr/bin/env python3
"""
Genera la web en los tres idiomas a partir de la fuente en castellano.

    python3 construir.py

QUE HACE
    Lee tophouse/ (la fuente, en castellano) y escribe web/ con:

        web/            -> catalan, que es el idioma principal
        web/es/         -> castellano
        web/en/         -> ingles
        web/assets/     -> los recursos, compartidos por los tres

COMO TRADUCE
    Con las tablas de idiomas/ca.json y idiomas/en.json, que van de la
    frase en castellano a su traduccion. No hay claves inventadas: la
    clave ES la frase, asi que la fuente se sigue leyendo y el castellano
    no necesita tabla.

POR QUE UN GENERADOR Y NO DOCE FICHEROS A MANO
    Porque a la primera correccion de copy, doce ficheros se
    desincronizan. Aqui se corrige la fuente, se regenera, y los tres
    idiomas van a la vez.

LA COMPROBACION QUE IMPORTA
    Al terminar, revisa la salida catalana e inglesa buscando frases de la
    tabla que se hayan quedado sin traducir. Si encuentra alguna, NO
    escribe nada y dice cuales son. Una web medio traducida da peor
    impresion que una que no lo esta.
"""
import hashlib, json, os, re, shutil, sys, html

RAIZ    = os.path.dirname(os.path.abspath(__file__))
FUENTE  = os.path.join(RAIZ, 'tophouse')
SALIDA  = os.path.join(RAIZ, 'web')
TABLAS  = os.path.join(RAIZ, 'idiomas')

PAGINAS = ['index.html', 'vender.html', 'valoracion.html', 'gestion-alquileres.html', 'contacto.html',
           'comprar.html', 'alquilar.html', 'nautica.html', 'legal.html', 'gracias.html', 'immoble.php']

# Como se llama cada pagina en cada idioma. La clave es el nombre en la
# fuente. Los enlaces entre paginas se reescriben con esto.
NOMBRES = {
    'ca': {'index.html':'index.html', 'vender.html':'vendre.html', 'valoracion.html':'valoracio.html', 'gestion-alquileres.html':'gestio-lloguers.html', 'contacto.html':'contacte.html', 'comprar.html':'comprar.html', 'alquilar.html':'llogar.html',  'nautica.html':'nautica.html', 'legal.html':'legal.html', 'gracias.html':'gracies.html', 'immoble.php':'immoble.php'},
    'es': {'index.html':'index.html', 'vender.html':'vender.html', 'valoracion.html':'valoracion.html', 'gestion-alquileres.html':'gestion-alquileres.html', 'contacto.html':'contacto.html', 'comprar.html':'comprar.html', 'alquilar.html':'alquilar.html', 'nautica.html':'nautica.html', 'legal.html':'legal.html', 'gracias.html':'gracias.html', 'immoble.php':'inmueble.php'},
    'en': {'index.html':'index.html', 'vender.html':'sell.html', 'valoracion.html':'valuation.html', 'gestion-alquileres.html':'rental-management.html', 'contacto.html':'contact.html', 'comprar.html':'buy.html',     'alquilar.html':'rent.html',     'nautica.html':'boats.html', 'legal.html':'legal.html', 'gracias.html':'thanks.html', 'immoble.php':'property.php'},
}
CARPETA = {'ca':'', 'es':'es', 'en':'en'}
CODIGO  = {'ca':'ca', 'es':'es', 'en':'en'}
LOCALE  = {'ca':'ca_ES', 'es':'es_ES', 'en':'en_GB'}
DOMINIO = 'https://www.tophouserealestate.es'


def cargar_tabla(idioma):
    if idioma == 'es':
        return {}
    with open(os.path.join(TABLAS, idioma + '.json'), encoding='utf-8') as f:
        return json.load(f)


def traducir(texto, tabla):
    """Traduce en UNA sola pasada, de izquierda a derecha.

    Hacerlo frase a frase corrompe el texto ya traducido. Ejemplo real:
    si primero se traduce la frase larga y el catalan resultante contiene
    "Pisos", la sustitucion posterior de "Piso" por "Pis" la deja en
    "Piss". Con una pasada unica, cada trozo se traduce una vez y lo ya
    traducido no se vuelve a mirar.

    Las claves van de la mas larga a la mas corta porque la alternancia de
    expresiones regulares se queda con la primera que encaja, y queremos
    que sea siempre la frase mas larga.
    """
    if not tabla:
        return texto
    equivale = {}
    for es, otro in tabla.items():
        equivale[es] = otro
        esc = html.escape(es, quote=True)
        if esc != es:
            equivale[esc] = html.escape(otro, quote=True)
    claves = sorted(equivale, key=len, reverse=True)
    patron = re.compile('|'.join(re.escape(k) for k in claves))
    return patron.sub(lambda m: equivale[m.group(0)], texto)


def visibles(html_texto):
    """Las frases que un visitante llega a leer: texto entre etiquetas y los
    atributos que se ven o se oyen."""
    # El codigo php no es texto que nadie lea, pero lleva '<' y '>' dentro
    # y sin quitarlo antes el buscador de frases lo trocea y pide traducir
    # trozos de programa. Fuera lo primero.
    x = re.sub(r'<\?php.*?\?>', '', html_texto, flags=re.S)
    x = re.sub(r'<\?=.*?\?>', '', x, flags=re.S)
    x = re.sub(r'<(script|style|svg)\b.*?</\1>', '', x, flags=re.S)
    x = re.sub(r'<!--.*?-->', '', x, flags=re.S)
    fuera = set()
    for m in re.finditer(r'>([^<>]+)<', x):
        s = html.unescape(m.group(1)).strip()
        if s:
            fuera.add(s)
    for atributo in ('alt', 'title', 'placeholder', 'aria-label', 'content'):
        for m in re.finditer(atributo + r'="([^"]*)"', x):
            s = html.unescape(m.group(1)).strip()
            if s and not s.startswith(('http', '/assets', 'width=')):
                fuera.add(s)
    return fuera


def castellano_suelto(original, traducido, idioma, pagina):
    """Comprueba que CADA frase visible de la fuente tiene entrada propia.

    Han hecho falta dos intentos para dar con la comprobacion correcta.

    La primera version miraba si quedaban claves de la tabla sin aplicar.
    No servia: si el copy nuevo no esta en la tabla, no hay clave que
    buscar, y se publica en castellano. Paso con cuatro bandas enteras.

    La segunda miraba si quedaba castellano literal en la salida. Mejor,
    pero se le colaba la traduccion A MEDIAS: si la frase nueva contiene
    una palabra que si esta en la tabla, esa palabra se traduce, la frase
    completa ya no aparece igual que en la fuente, y la comprobacion da el
    visto bueno a un "Immobiliaria en el Maresme" mitad y mitad.

    Esta version pregunta lo unico que de verdad garantiza el resultado:
    toda frase que un visitante vaya a leer tiene que tener su propia
    entrada en la tabla, o estar declarada en no-traducir.json.
    """
    with open(os.path.join(TABLAS, 'no-traducir.json'), encoding='utf-8') as f:
        exentas = set(json.load(f))
    with open(os.path.join(TABLAS, idioma + '.json'), encoding='utf-8') as f:
        tabla = json.load(f)
    fallos = []
    for frase in visibles(original):
        if len(frase) < 8 or frase in exentas:
            continue
        if not re.search(r'[a-zaeiouñu]', frase, re.I):
            continue
        if frase not in tabla:
            fallos.append('%s/%s: sin entrada -> "%s"' % (idioma, pagina, frase[:66]))
    return fallos


def huellas(base):
    """Huella corta del contenido de cada recurso, para meterla en la URL.

    Si el fichero cambia, cambia la huella, cambia la URL, y el navegador
    se lo baja de nuevo aunque tuviese el viejo guardado. Sin esto, Top
    House llego a ver el html nuevo con los estilos del dia anterior.
    """
    fuera = {}
    for raiz, _, ficheros in os.walk(base):
        for f in ficheros:
            ruta = os.path.join(raiz, f)
            rel = '/assets/' + os.path.relpath(ruta, base).replace(os.sep, '/')
            with open(ruta, 'rb') as fh:
                fuera[rel] = hashlib.sha1(fh.read()).hexdigest()[:8]
    return fuera


def sellar_recursos(destino):
    """Sella tambien las direcciones que viven DENTRO del css y del js.

    El html es facil: sus recursos van en atributos y se sellan al
    generar. Pero el video de cabecera lo pide site.js desde una cadena, y
    las tipografias las pide fonts.css por ruta relativa. Esos dos se
    quedaban fuera, y son justo los ficheros pesados: cambiar el video con
    el mismo nombre habria dejado con el viejo, durante un ano, a quien ya
    hubiese entrado.

    El orden importa: primero se sellan los .js y .css (lo que cambia su
    propio contenido), y DESPUES se calculan sus huellas. Al reves, el
    html apuntaria a una huella que ya no corresponde al fichero.
    """
    hojas = huellas(destino)

    for raiz, _, ficheros in os.walk(destino):
        for f in ficheros:
            if not f.endswith(('.js', '.css')):
                continue
            ruta = os.path.join(raiz, f)
            with open(ruta, encoding='utf-8') as fh:
                texto = fh.read()

            def absoluta(m):
                h = hojas.get(m.group(2))
                return m.group(0) if not h else "%s%s?v=%s%s" % (m.group(1), m.group(2), h, m.group(3))
            nuevo = re.sub(r"(['\"])(/assets/[^'\"?]+)(['\"])", absoluta, texto)

            def relativa(m):
                h = hojas.get('/assets/' + m.group(2))
                return m.group(0) if not h else "%s%s?v=%s" % (m.group(1), m.group(2), h)
            nuevo = re.sub(r"(url\(')(fonts/[^')?]+)", relativa, nuevo)

            if nuevo != texto:
                with open(ruta, 'w', encoding='utf-8') as fh:
                    fh.write(nuevo)

    return huellas(destino)


def sellar(texto, sellos):
    """Anade la huella a cada referencia a un recurso."""
    def cambia(m):
        ruta = m.group(1)
        h = sellos.get(ruta)
        return '"%s?v=%s"' % (ruta, h) if h else m.group(0)
    return re.sub(r'"(/assets/[^"?]+)"', cambia, texto)


def enlaces(texto, idioma):
    for origen, destino in NOMBRES[idioma].items():
        if origen != destino:
            texto = texto.replace('"' + origen, '"' + destino)
            texto = texto.replace('"/' + origen, '"/' + destino)
    return texto


def cabecera_idiomas(pagina, idioma):
    """Las etiquetas hreflang: le dicen a Google que estas tres paginas son
    la misma en tres idiomas, y cual servir a cada visitante. Sin esto,
    Google puede tomarlas por contenido duplicado."""
    fuera = []
    for otro in ('ca', 'es', 'en'):
        carpeta = CARPETA[otro]
        ruta = ('/' + carpeta + '/' if carpeta else '/') + NOMBRES[otro][pagina]
        ruta = ruta.replace('/index.html', '/')
        fuera.append('<link rel="alternate" hreflang="%s" href="%s%s">' % (CODIGO[otro], DOMINIO, ruta))
    # x-default: a quien no encaje en ninguno, el catalan, que es el principal
    ruta_ca = '/' + NOMBRES['ca'][pagina]
    ruta_ca = ruta_ca.replace('/index.html', '/')
    fuera.append('<link rel="alternate" hreflang="x-default" href="%s%s">' % (DOMINIO, ruta_ca))
    return '\n'.join(fuera)


def selector(pagina, idioma):
    """El selector de idioma de la barra de arriba."""
    partes = []
    for otro in ('ca', 'es', 'en'):
        carpeta = CARPETA[otro]
        ruta = ('/' + carpeta + '/' if carpeta else '/') + NOMBRES[otro][pagina]
        ruta = ruta.replace('/index.html', '/')
        # La ficha tiene una direccion por inmueble y solo el php sabe cual.
        # Con la fija (/es/inmueble.php, sin referencia) cambiar de idioma
        # en cualquier ficha acababa en un 404.
        if pagina == 'immoble.php':
            ruta = "<?php echo h($enIdioma['%s']); ?>" % otro
        etiqueta = {'ca':'CA', 'es':'ES', 'en':'EN'}[otro]
        nombre   = {'ca':'Català', 'es':'Castellano', 'en':'English'}[otro]
        if otro == idioma:
            partes.append('<span class="lang__on" aria-current="true"><abbr title="%s">%s</abbr></span>' % (nombre, etiqueta))
        else:
            partes.append('<a href="%s" hreflang="%s" lang="%s"><abbr title="%s">%s</abbr></a>'
                          % (ruta, CODIGO[otro], CODIGO[otro], nombre, etiqueta))
    return '<div class="lang" role="group" aria-label="Idioma">' + ''.join(partes) + '</div>'


def canonica(pagina, idioma):
    carpeta = CARPETA[idioma]
    ruta = ('/' + carpeta + '/' if carpeta else '/') + NOMBRES[idioma][pagina]
    return DOMINIO + ruta.replace('/index.html', '/')


# ---------------------------------------------------------------------
# Datos estructurados (JSON-LD)
#
# Lo que Google, Bing y los asistentes de IA leen para saber, sin
# adivinar, quien es la empresa, donde esta, que hace y de que va cada
# pagina. TODO sale de datos que ya estan en la web (aviso legal, pie,
# textos de cada pagina) y del propio html ya traducido: si cambia un
# texto, cambian los datos con el. Nada de valoraciones, premios ni
# perfiles que no se puedan comprobar.
# ---------------------------------------------------------------------
AGENCIA_ID = DOMINIO + '/#agencia'
WEB_ID = DOMINIO + '/#web'
INICIO = {'ca': 'Inici', 'es': 'Inicio', 'en': 'Home'}
# Las paginas que son un servicio que se contrata.
SERVICIOS = {'vender.html', 'valoracion.html', 'gestion-alquileres.html', 'nautica.html'}
# Las preguntas solo se marcan en una pagina por pregunta: en la portada
# se repiten las de vender, y marcarlas dos veces no aporta nada.
CON_FAQ = {'vender.html', 'valoracion.html', 'nautica.html'}
NO_INDEXABLES = {'gracias.html'}


def _texto(fragmento):
    t = re.sub(r'<[^>]+>', ' ', fragmento)
    return re.sub(r'\s+', ' ', html.unescape(t)).strip()


def datos_estructurados(pagina, idioma, t, desc_agencia):
    canon = canonica(pagina, idioma)
    titulo = _texto((re.search(r'<title>(.*?)</title>', t, re.S) or [None, ''])[1] or '')
    m = re.search(r'<meta name="description" content="([^"]*)"', t)
    desc = html.unescape(m.group(1)) if m else ''
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S)
    nombre_h1 = _texto(h1.group(1)) if h1 else titulo
    if pagina == 'nautica.html':
        # Su h1 es la frase del video, escrita dos veces (una para lectores
        # de pantalla). Para Google, el servicio se llama como dice el titulo.
        nombre_h1 = html.unescape(titulo).split(' · ')[0]

    agencia = {
        '@type': 'RealEstateAgent',
        '@id': AGENCIA_ID,
        'name': 'Top House Real Estate',
        'legalName': 'Top House Real Estate, S.L.',
        'taxID': 'B06925135',
        'url': canonica('index.html', idioma),
        'logo': DOMINIO + '/assets/logo.png',
        'image': DOMINIO + '/assets/hero-ending.jpg',
        'description': desc_agencia,
        'telephone': '+34 605 27 31 50',
        'email': 'info@tophouserealestate.es',
        'address': {
            '@type': 'PostalAddress',
            'streetAddress': 'Riera del Bisbe Pol, 56',
            'postalCode': '08350',
            'addressLocality': 'Arenys de Mar',
            'addressRegion': 'Barcelona',
            'addressCountry': 'ES',
        },
        'areaServed': {'@type': 'AdministrativeArea', 'name': 'Maresme'},
        'knowsLanguage': ['ca', 'es', 'en'],
        'identifier': {'@type': 'PropertyValue', 'propertyID': 'AICAT',
                       'name': "Registre d'Agents Immobiliaris de Catalunya", 'value': '11152'},
        'contactPoint': {'@type': 'ContactPoint', 'telephone': '+34 605 27 31 50',
                         'email': 'info@tophouserealestate.es', 'contactType': 'customer service',
                         'availableLanguage': ['ca', 'es', 'en']},
    }
    web = {'@type': 'WebSite', '@id': WEB_ID, 'url': canonica('index.html', idioma),
           'name': 'Top House Real Estate', 'publisher': {'@id': AGENCIA_ID},
           'inLanguage': CODIGO[idioma]}
    pagina_ld = {'@type': 'WebPage', '@id': canon + '#pagina', 'url': canon, 'name': titulo,
                 'description': desc, 'inLanguage': CODIGO[idioma], 'isPartOf': {'@id': WEB_ID},
                 'about': {'@id': AGENCIA_ID}}
    if pagina == 'contacto.html':
        pagina_ld['@type'] = 'ContactPage'
    grafo = [agencia, web, pagina_ld]

    if pagina != 'index.html':
        miga = {'@type': 'BreadcrumbList', '@id': canon + '#migas', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': INICIO[idioma], 'item': canonica('index.html', idioma)},
            {'@type': 'ListItem', 'position': 2, 'name': nombre_h1, 'item': canon}]}
        pagina_ld['breadcrumb'] = {'@id': canon + '#migas'}
        grafo.append(miga)

    if pagina in SERVICIOS:
        grafo.append({'@type': 'Service', '@id': canon + '#servicio', 'name': nombre_h1,
                      'description': desc, 'url': canon, 'provider': {'@id': AGENCIA_ID},
                      'areaServed': {'@type': 'AdministrativeArea', 'name': 'Maresme'},
                      'availableChannel': {'@type': 'ServiceChannel', 'serviceUrl': canon,
                                           'servicePhone': '+34 605 27 31 50'}})
        pagina_ld['mainEntity'] = {'@id': canon + '#servicio'}

    if pagina in CON_FAQ:
        preguntas = []
        for q, a in re.findall(r'<details class="qa[^"]*">\s*<summary><span>(.*?)</span></summary>\s*<p>(.*?)</p>', t, re.S):
            preguntas.append({'@type': 'Question', 'name': _texto(q),
                              'acceptedAnswer': {'@type': 'Answer', 'text': _texto(a)}})
        if preguntas:
            grafo.append({'@type': 'FAQPage', '@id': canon + '#preguntas', 'mainEntity': preguntas,
                          'inLanguage': CODIGO[idioma], 'isPartOf': {'@id': canon + '#pagina'}})

    js = json.dumps({'@context': 'https://schema.org', '@graph': grafo}, ensure_ascii=False, separators=(',', ':'))
    # '</' dentro de un <script> cerraria la etiqueta antes de tiempo.
    js = js.replace('</', '<\\/')
    return '<script type="application/ld+json">' + js + '</script>\n'


def fecha_git(*rutas):
    """La fecha del ultimo commit que toco estos ficheros: la de verdad,
    para el lastmod del sitemap. Antes era una fecha fija que no cambiaba
    nunca, y Google aprende a no fiarse de un lastmod que miente."""
    import subprocess
    fechas = []
    for r in rutas:
        try:
            f = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', r], cwd=RAIZ,
                               capture_output=True, text=True, timeout=10).stdout.strip()
        except Exception:
            f = ''
        if f:
            fechas.append(f)
    return max(fechas) if fechas else None


def construir():
    problemas = []
    generado = {}
    desc_es = re.search(r'<meta name="description" content="([^"]*)"',
                        open(os.path.join(FUENTE, 'index.html'), encoding='utf-8').read()).group(1)

    for idioma in ('ca', 'es', 'en'):
        tabla = cargar_tabla(idioma)
        for pagina in PAGINAS:
            with open(os.path.join(FUENTE, pagina), encoding='utf-8') as f:
                t = f.read()

            original = t
            t = traducir(t, tabla)
            t = enlaces(t, idioma)
            t = t.replace('<html lang="es">', '<html lang="%s">' % CODIGO[idioma])
            t = re.sub(r'<meta property="og:locale" content="[^"]*">',
                       '<meta property="og:locale" content="%s">' % LOCALE[idioma], t)
            # La direccion de una pagina php NO la pone el generador.
            #
            # Una ficha de inmueble no tiene una direccion fija: tiene una
            # por inmueble, y solo el php sabe cual, porque depende de la
            # referencia que le pidan. Si el generador escribiese aqui su
            # direccion estatica, las treinta y cuatro fichas le dirian a
            # Google que la buena es /immoble.php, y Google no indexaria
            # ninguna. El php pone su canonica y sus hreflang por inmueble.
            if pagina.endswith('.html'):
                t = re.sub(r'<link rel="canonical" href="[^"]*">',
                           '<link rel="canonical" href="%s">\n%s' % (canonica(pagina, idioma),
                                                                     cabecera_idiomas(pagina, idioma)), t)
                t = re.sub(r'<meta property="og:url" content="[^"]*">',
                           '<meta property="og:url" content="%s">' % canonica(pagina, idioma), t)
            if pagina.endswith('.html') and pagina not in NO_INDEXABLES:
                t = t.replace('</head>', datos_estructurados(
                    pagina, idioma, t, html.unescape(traducir(desc_es, tabla))) + '</head>', 1)
            # Marcas para las paginas php: necesitan saber en que idioma se
            # han generado para elegir los textos de Mobilia que tocan y
            # para componer sus propias direcciones.
            t = t.replace('{{IDIOMA}}', CODIGO[idioma])
            t = t.replace('{{CARPETA}}', CARPETA[idioma])

            # el selector va justo antes del telefono de la barra
            # dentro de nav__actions, no suelto en la barra: como cuarto hijo
            # de un flex con space-between quedaba flotando en medio, sin
            # nada que lo anclara y encima del cielo del video, ilegible.
            t = t.replace('<div class="nav__actions">',
                          '<div class="nav__actions">\n    ' + selector(pagina, idioma), 1)

            if idioma != 'es':
                problemas += castellano_suelto(original, t, idioma, pagina)

            # Todos los enlaces a paginas de la web van con la ruta entera.
            #
            # Antes solo en las php, que se sirven con una carpeta de mas
            # (/immoble/1432): un "comprar.html" relativo iba a
            # /immoble/comprar.html. Pero pasa lo mismo con CUALQUIER
            # direccion que no existe: el servidor ensena la portada, y la
            # portada servida en /es/sant_andreu_de_llavaneres/pisos/ref-1401
            # (los QR de los carteles) mandaba "Comprar" a
            # /es/sant_andreu_de_llavaneres/pisos/comprar.html, otra vez
            # inexistente: el visitante daba vueltas sin ver un piso.
            # Los de ancla (#main), los de fuera y los que pone el php no
            # se tocan.
            base = '/' + (CARPETA[idioma] + '/' if CARPETA[idioma] else '')
            t = re.sub(r'(href|data-gracias)="(?!https?:|/|#|tel:|mailto:|<\?|%)([^"]+)"',
                       lambda m: '%s="%s%s"' % (m.group(1), base, m.group(2)), t)
            # La portada es "/" (o "/es/", "/en/"), no "/index.html". Las
            # dos direcciones ensenan lo mismo, y enlazar a la segunda le
            # dice a Google que hay dos portadas. Los enlaces van a la
            # buena y el .htaccess redirige la otra.
            t = re.sub(r'href="%sindex\.html(#[^"]*)?"' % re.escape(base),
                       lambda m: 'href="%s%s"' % (base, m.group(1) or ''), t)

            destino = os.path.join(SALIDA, CARPETA[idioma], NOMBRES[idioma][pagina])
            generado[destino] = t

    if problemas:
        print('NO SE HA GENERADO NADA. Frases sin traducir:\n')
        for p in problemas[:25]:
            print('   ' + p)
        if len(problemas) > 25:
            print('   ... y %d mas' % (len(problemas) - 25))
        return 1

    if os.path.isdir(SALIDA):
        shutil.rmtree(SALIDA)

    # los recursos van PRIMERO: sellarlos cambia su contenido y por tanto
    # su huella, y el html tiene que apuntar a la huella definitiva.
    shutil.copytree(os.path.join(FUENTE, 'assets'), os.path.join(SALIDA, 'assets'))
    sellos = sellar_recursos(os.path.join(SALIDA, 'assets'))

    for destino, contenido in generado.items():
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        with open(destino, 'w', encoding='utf-8') as f:
            f.write(sellar(contenido, sellos))
    # el puente con Mobilia: php, no se sella ni se toca, va tal cual y
    # compartido por los tres idiomas (los datos son los mismos)
    api = os.path.join(FUENTE, 'api')
    if os.path.isdir(api):
        shutil.copytree(api, os.path.join(SALIDA, 'api'))

    for suelto in ('.htaccess', 'robots.txt', 'sitemap-immobles.php', '404.php', 'llista.php'):
        origen = os.path.join(FUENTE, suelto)
        if os.path.exists(origen):
            shutil.copy2(origen, os.path.join(SALIDA, suelto))

    escribir_sitemap()
    escribir_textos_llista()
    escribir_llms(generado)
    print('Generado web/ con %d paginas en tres idiomas.' % len(generado))
    return 0


def escribir_textos_llista():
    """Los textos de las tarjetas, para llista.php.

    Las listas de Comprar y Alquilar salen ya pintadas del servidor
    (tophouse/llista.php) con las mismas tarjetas que pinta cartera.js. Para
    que digan lo mismo en los tres idiomas sin escribir las traducciones dos
    veces, se sacan de donde ya estan: assets/idioma.js (las frases) y
    assets/extras.js (el nombre de cada caracteristica). Si un dia cambia el
    formato de esos ficheros y no se encuentra nada, se para aqui en vez de
    publicar una lista a medio traducir.
    """
    par = re.compile(r"'((?:[^'\\]|\\.)*)'\s*:\s*'((?:[^'\\]|\\.)*)'")
    limpia = lambda s: s.replace("\\'", "'").replace('\\\\', '\\')
    js = open(os.path.join(FUENTE, 'assets', 'idioma.js'), encoding='utf-8').read()
    ini_ca, ini_en = js.find('ca: {'), js.find('en: {')
    if ini_ca < 0 or ini_en < ini_ca:
        raise SystemExit('idioma.js: no encuentro las tablas ca y en')
    tablas = {'ca': dict((limpia(k), limpia(v)) for k, v in par.findall(js[ini_ca:ini_en])),
              'en': dict((limpia(k), limpia(v)) for k, v in par.findall(js[ini_en:]))}
    ex = open(os.path.join(FUENTE, 'assets', 'extras.js'), encoding='utf-8').read()
    tablas['extras'] = dict(re.findall(r"'([a-z0-9-]+)'\s*:\s*T\('((?:[^'\\]|\\.)*)'\)", ex))
    for idioma in ('ca', 'en'):
        for frase in ('Quiero verlo', ' habitaciones', ' inmuebles', 'A consultar', 'Terraza'):
            if frase not in tablas[idioma]:
                raise SystemExit('idioma.js: falta "%s" en %s; llista.php saldria a medio traducir' % (frase, idioma))
    if len(tablas['extras']) < 20:
        raise SystemExit('extras.js: solo he encontrado %d caracteristicas' % len(tablas['extras']))
    with open(os.path.join(SALIDA, 'api', 'textos-llista.json'), 'w', encoding='utf-8') as f:
        json.dump(tablas, f, ensure_ascii=False)


def escribir_llms(generado):
    """/llms.txt: la web contada en una pagina de texto, para asistentes de IA.

    Es una convencion reciente (llmstxt.org) y ningun buscador ha confirmado
    que la use; cuesta poco y no hace dano. Todo sale de lo que ya dice la
    web: los datos de la empresa del aviso legal y el titulo y la descripcion
    de cada pagina ya generada, asi que no se puede quedar atras.
    """
    orden = ['index.html', 'vender.html', 'valoracion.html', 'gestion-alquileres.html',
             'comprar.html', 'alquilar.html', 'contacto.html', 'nautica.html', 'legal.html']
    nombre = {'ca': 'Català', 'es': 'Castellano', 'en': 'English'}
    filas = ['# Top House Real Estate', '',
             "> Immobiliària amb oficina a Arenys de Mar (Barcelona) que treballa als trenta municipis del Maresme, "
             "de Montgat a Tordera: venda, compra i lloguer d'habitatges, valoració gratuïta i gestió de lloguers per a propietaris. "
             "Atén en català, castellà i anglès.", '',
             '- Empresa: Top House Real Estate, S.L. (NIF B06925135)',
             "- Registre d'agents immobiliaris de Catalunya: AICAT 11152",
             '- Oficina: Riera del Bisbe Pol, 56, 08350 Arenys de Mar, Barcelona',
             '- Telèfon i WhatsApp: +34 605 27 31 50',
             '- Correu: info@tophouserealestate.es',
             '- Web: %s/' % DOMINIO,
             "- Honoraris de venda: un percentatge sobre el preu final, acordat abans de signar; si l'habitatge no es ven, el propietari no paga res.",
             "- Immobles en venda i lloguer, actualitzats: %s/comprar.html i %s/llogar.html (una pàgina per immoble a /immoble/REFERÈNCIA)." % (DOMINIO, DOMINIO),
             '']
    for idioma in ('ca', 'es', 'en'):
        filas.append('## ' + nombre[idioma])
        filas.append('')
        for pagina in orden:
            t = generado.get(os.path.join(SALIDA, CARPETA[idioma], NOMBRES[idioma][pagina]))
            if not t:
                continue
            titulo = _texto(re.search(r'<title>(.*?)</title>', t, re.S).group(1))
            desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', t).group(1))
            filas.append('- [%s](%s): %s' % (titulo, canonica(pagina, idioma), desc))
        filas.append('')
    with open(os.path.join(SALIDA, 'llms.txt'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(filas))


def escribir_sitemap():
    """Un sitemap con las tres versiones de cada pagina enlazadas entre si."""
    filas = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
             '        xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for pagina in PAGINAS:
        # Las paginas php no son UNA direccion: son una plantilla que sirve
        # una direccion por inmueble. Listar aqui /immoble.php mandaria a
        # Google a una pagina que sin referencia no existe. Las fichas de
        # verdad las lista sitemap-immobles.php, que si sabe cuales hay.
        if not pagina.endswith('.html'):
            continue
        # La pagina de gracias no es para buscadores: lleva noindex y no
        # tiene sentido ofrecersela a Google.
        if pagina == 'gracias.html':
            continue
        for idioma in ('ca', 'es', 'en'):
            filas.append('  <url>')
            filas.append('    <loc>%s</loc>' % canonica(pagina, idioma))
            for otro in ('ca', 'es', 'en'):
                filas.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>'
                             % (CODIGO[otro], canonica(pagina, otro)))
            filas.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>'
                         % canonica(pagina, 'ca'))
            # La pagina cambia cuando cambia su fuente o, en catalan e
            # ingles, su tabla de traduccion.
            fuentes = [os.path.join('tophouse', pagina)]
            if idioma != 'es':
                fuentes.append(os.path.join('idiomas', idioma + '.json'))
            fecha = fecha_git(*fuentes)
            if fecha:
                filas.append('    <lastmod>%s</lastmod>' % fecha)
            filas.append('    <priority>%s</priority>' % ('1.0' if pagina == 'index.html' else '0.8'))
            filas.append('  </url>')
    filas.append('</urlset>')
    with open(os.path.join(SALIDA, 'sitemap.xml'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(filas) + '\n')


if __name__ == '__main__':
    sys.exit(construir())
