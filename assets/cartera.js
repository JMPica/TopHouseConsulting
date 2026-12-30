/* =========================================================
   La cartera: filtra y pinta los inmuebles
   =========================================================

   DE DONDE SALEN LOS INMUEBLES

   Top House trabaja con Mobilia, que ya empuja cada ficha nueva a su web.
   Lo suyo es que esta web beba de esa misma fuente y no de una copia a mano,
   que se quedaria vieja al dia siguiente.

   Por eso hay dos caminos, y el codigo aguanta los dos:

   1. CON FEED. window.CARTERA_FEED apunta a /api/cartera.php, el puente
      que habla con Mobilia desde el servidor y devuelve los inmuebles ya
      traducidos. Mientras ese puente tenga su configuracion, la cartera
      esta siempre al dia sin tocar nada a mano.

   2. SIN FEED. Si el puente no esta configurado o Mobilia no responde, se
      usa lo que haya en inmuebles.js.

   Si el feed falla, se cae al fichero local sin romper la pagina: mas vale
   una cartera vieja que una pagina rota.
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* Revelar la pagina y la barra de arriba los lleva base.js, que cargan
     todas las paginas que no son la portada. Aqui solo va la cartera. */

  /* Se monta por ambito y no con un global: asi pueden convivir la cartera
     de venta y la de alquiler en un mismo documento, que es lo que necesita
     la vista previa de las tres paginas juntas. */
  var raices = document.querySelectorAll('[data-cartera]');
  if (!raices.length) return;

  var NOM_TIPO = { piso:T('Piso'), atico:T('Ático'), casa:T('Casa'), bajo:T('Planta baja'),
                   local:T('Local'), terreno:T('Terreno'),
                   garaje:T('Plaza de aparcamiento'), trastero:T('Trastero') };

  /* El nombre de cada caracteristica vive en assets/extras.js, que lo
     comparten estas tarjetas y la ficha de cada inmueble. */
  var NOM_EXTRA = window.NOM_EXTRA || {};

  /* En que idioma se esta leyendo la pagina. El generador deja el codigo en
     <html lang>, asi que no hace falta preguntarselo a nadie. */
  var IDIOMA = (document.documentElement.getAttribute('lang') || 'es').slice(0, 2);

  /* El texto de un inmueble en el idioma de la pagina.

     El puente manda el castellano en el campo de siempre y, cuando Mobilia
     lo tiene, el catalan y el ingles en i.i18n. Antes esto no se leia y las
     fichas salian en castellano en las tres versiones de la web, teniendo
     la traduccion al lado. Si falta, se cae al castellano: mejor una ficha
     en el idioma que no toca que una ficha sin titulo.

     El TIPO es aparte: si es uno de los que la web sabe nombrar, manda su
     traduccion (NOM_TIPO), que esta escrita por nosotros. El campo de
     Mobilia solo se usa para los tipos que no conocemos. */
  function texto(i, campo) {
    if (IDIOMA !== 'es' && i.i18n && i.i18n[IDIOMA] && i.i18n[IDIOMA][campo]) {
      return i.i18n[IDIOMA][campo];
    }
    return i[campo] || '';
  }

  function nombreTipo(i) {
    return NOM_TIPO[i.tipo] || texto(i, 'tipo') || i.tipo || '';
  }

  /* El titulo en el idioma de la pagina. Mobilia rellena el castellano casi
     siempre y el catalan y el ingles casi nunca, asi que cuando no lo hay
     se compone aqui y no en el puente: aqui se sabe decir 'Pis', mientras
     que Mobilia guarda los tipos en plural y saldria 'Pisos a Arenys'. */
  function tituloDe(i) {
    var propio = (IDIOMA !== 'es' && i.i18n && i.i18n[IDIOMA])
      ? i.i18n[IDIOMA].titulo
      : i.titulo;
    if (propio) return propio;
    var tipo = nombreTipo(i), donde = i.poblacio || '';
    if (tipo && donde) return tipo + T(' en ') + donde;
    return tipo || donde || i.titulo || '';
  }

  /* Trae los inmuebles del feed si lo hay, y si no del fichero local. */
  function traerInmuebles() {
    var local = window.INMUEBLES || [];
    if (!window.CARTERA_FEED || !window.fetch) return Promise.resolve(local);

    /* Tope de espera. La cartera no se pinta hasta que contesta el feed, asi
       que un servidor lento dejaria la rejilla en blanco un rato largo. A los
       4 segundos se corta y se pinta con lo local, que siempre esta a mano. */
    var corte = null, aborto = null;
    var opciones = { headers: { 'Accept': 'application/json' } };
    if (window.AbortController) {
      aborto = new AbortController();
      opciones.signal = aborto.signal;
      /* Si llista.php ya ha puesto las tarjetas no hay rejilla en blanco que
         evitar, y se puede esperar mas a que lleguen los filtros. */
      corte = setTimeout(function () { aborto.abort(); },
        document.querySelector('.cart__grid[data-ssr]') ? 20000 : 4000);
    }

    return fetch(window.CARTERA_FEED, opciones)
      .then(function (res) {
        if (corte) { clearTimeout(corte); corte = null; }
        if (!res.ok) throw new Error('el feed responde ' + res.status);
        return res.json();
      })
      .then(function (datos) {
        var f = window.CARTERA_ADAPTADOR;
        var lista = typeof f === 'function' ? f(datos) : datos;
        if (!Array.isArray(lista) || !lista.length) throw new Error('el feed no trae inmuebles');
        return lista;
      })
      .catch(function (e) {
        if (corte) { clearTimeout(corte); corte = null; }
        /* Nunca se rompe la pagina por esto: se avisa en consola para quien
           lo mantenga y se sigue con lo que haya en local. */
        if (window.console) console.warn('Cartera: no se ha podido leer el feed (' + e.message + '). Se usa inmuebles.js.');
        return local;
      });
  }

  traerInmuebles().then(function (INMUEBLES_OK) {
  Array.prototype.forEach.call(raices, function (raiz) {
  var OPER = raiz.getAttribute('data-cartera') || 'venta';
  /* Los barcos (Top House Marine) viajan en la misma cartera, marcados con
     seccion 'marine'. Salen solo en la pagina de Marine (data-cartera
     "marine") y nunca en Comprar ni en Alquilar. */
  var MARINE = OPER === 'marine';
  var TODOS = INMUEBLES_OK.filter(function (i) {
    var esBarco = i.seccion === 'marine';
    return MARINE ? esBarco : (!esBarco && i.operacion === OPER);
  });
  /* En Marine, mientras no haya ningun barco publicado, la seccion entera
     sigue escondida: mejor que no exista a que diga "no hay nada". */
  if (MARINE) {
    var seccion = raiz.closest('[data-seccion-barcos]') || raiz;
    seccion.hidden = !TODOS.length;
    if (!TODOS.length) return;
  }

  var grid   = $('.cart__grid', raiz);
  var vacio  = $('.cart__vacio', raiz);
  var cuenta = $('.cart__cuenta', raiz);
  var sinres = $('.cart__sinres', raiz);
  var fRef   = $('.f-ref', raiz);
  var fTipo  = $('.f-tipo', raiz);
  var fPob   = $('.f-pob', raiz);
  var fHab   = $('.f-hab', raiz);
  var fMin   = $('.f-min', raiz);
  var fMax   = $('.f-max', raiz);
  var limpiar = raiz.querySelectorAll('.f-limpiar');
  if (!grid) return;

  /* EL FEED HA FALLADO, PERO EL SERVIDOR YA HABIA PUESTO LA LISTA. Se deja
     como esta: pintarla con el fichero local, que esta vacio, borraba todos
     los inmuebles y decia que no habia ninguno. Los filtros se esconden,
     porque sin datos no harian nada. */
  if (!INMUEBLES_OK.length && grid.hasAttribute('data-ssr') && grid.children.length) {
    var filtros = $('.cart__filtros', raiz);
    if (filtros) filtros.style.display = 'none';
    return;
  }

  /* Los seis mandos, en una lista: casi todo lo que se hace con ellos se
     hace con los seis a la vez. */
  var MANDOS = [fRef, fTipo, fPob, fHab, fMin, fMax].filter(Boolean);

  /* LOS FILTROS, PLEGADOS EN EL MOVIL. Solo se nota por debajo de 760px:
     el css de .plegable vive dentro de ese @media, asi que en ordenador
     esto no cambia nada. Ver site.css. */
  var caja     = $('.cart__filtros', raiz);
  var plegar   = $('.cart__plegar', raiz);
  var plegarN  = $('.cart__plegar-n', raiz);
  var campos   = $('.cart__campos', raiz);
  if (caja && plegar && campos) {
    caja.classList.add('plegable');
    plegar.addEventListener('click', function () {
      var abrir = !caja.classList.contains('is-obert');
      caja.classList.toggle('is-obert', abrir);
      plegar.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    });
  }
  /* ¿Se ve el boton de plegar? Solo en movil. */
  function plegado() {
    return !!(plegar && plegar.offsetParent !== null && !caja.classList.contains('is-obert'));
  }

  /* UN DISTINTIVO QUE LO LLEVA TODO EL MUNDO NO DISTINGUE A NADIE.

     La cartera de verdad venia entera marcada como destacada, asi que
     las treinta y tres fichas salian con su etiqueta y con el borde
     resaltado. Una etiqueta que lo lleva todo el mundo deja de querer
     decir nada: es ruido repetido en cada tarjeta.

     Asi que el distintivo se ensena solo cuando de verdad senala a unos
     pocos. Si lo lleva la mitad o mas, se apaga entero, etiqueta y borde.
     Y se corrige solo: el dia que en Mobilia se marquen cuatro pisos en
     vez de treinta y tres, vuelve a aparecer sin tocar nada de aqui.

     El ORDEN no depende de esto: si todos estan destacados ese criterio
     no desempata y manda la fecha, que es justo lo que se quiere. */
  var DESTACA = (function () {
    if (!TODOS.length) return false;
    var cuantos = TODOS.filter(function (i) { return i.destacado; }).length;
    return cuantos > 0 && cuantos < TODOS.length / 2;
  })();
  function destaca(i) { return !!i.destacado && DESTACA; }

  /* El separador de miles cambia con el idioma, y aqui no es un detalle:
     '380.000' leido por un ingles son trescientos ochenta euros. */
  var LOCAL = { ca: 'ca-ES', es: 'es-ES', en: 'en-GB' }[IDIOMA] || 'es-ES';
  var eur = function (n) { return new Intl.NumberFormat(LOCAL).format(n); };

  /* Los filtros se construyen con lo que hay de verdad en la cartera, no con
     una lista fija: asi nunca se ofrece un filtro que no devuelve nada. */
  function opcionesDe(clave, nombres) {
    var vistos = {};
    TODOS.forEach(function (i) { if (i[clave]) vistos[i[clave]] = true; });
    return Object.keys(vistos).sort(function (a, b) {
      return String(nombres ? nombres[a] || a : a).localeCompare(String(nombres ? nombres[b] || b : b), 'es');
    });
  }

  function montarFiltros() {
    /* La etiqueta del desplegable sale del propio inmueble cuando el tipo
       no es de los que la web sabe nombrar: asi un 'Trastero' que Mobilia
       llame de otra manera sigue saliendo en catalan o en ingles. El VALOR
       es siempre la clave, que es igual en los tres idiomas; si no, filtrar
       en catalan no encontraria nada. */
    var ETIQUETA = {};
    TODOS.forEach(function (i) { if (i.tipo && !ETIQUETA[i.tipo]) ETIQUETA[i.tipo] = nombreTipo(i); });
    if (fTipo) opcionesDe('tipo', ETIQUETA).forEach(function (t) {
      var o = document.createElement('option');
      o.value = t; o.textContent = ETIQUETA[t] || t; fTipo.appendChild(o);
    });
    if (fPob) opcionesDe('poblacio').forEach(function (p) {
      var o = document.createElement('option');
      o.value = p; o.textContent = p; fPob.appendChild(o);
    });
    if (!TODOS.length) return;

    /* Habitaciones: se ofrece "2 o mas" y no "exactamente 2", que es como
       busca la gente de verdad. Solo salen los numeros que existen en la
       cartera, asi que ninguna opcion devuelve cero. */
    if (fHab) {
      var haysHab = {};
      TODOS.forEach(function (i) { if (i.hab > 0) haysHab[i.hab] = true; });
      Object.keys(haysHab).map(Number).sort(function (a, b) { return a - b; })
        .forEach(function (n) {
          /* El maximo de la cartera como "o mas" solo se cumpliria a si
             mismo, asi que no aporta nada como minimo: se deja igual
             porque delimita, y quien pide 5+ quiere ver los de 5. */
          var o = document.createElement('option');
          o.value = String(n);
          o.textContent = n + T(' o más');
          fHab.appendChild(o);
        });
    }

    /* Precio: los escalones se sacan del rango real de la cartera. Uno por
       encima del inmueble mas caro no lo veria nadie, y uno por debajo del
       mas barato dejaria fuera la cartera entera. */
    var precios = TODOS.map(function (i) { return i.precio; }).filter(Boolean).sort(function (a, b) { return a - b; });
    if (!precios.length) return;
    var suelo = precios[0];
    var tope = precios[precios.length - 1];
    var pasos = OPER === 'alquiler' ? [600, 800, 1000, 1200, 1600, 2200, 3000]
                                    : [150000, 200000, 300000, 400000, 600000, 900000, 1500000];
    var conMes = function (v) { return eur(v) + ' €' + (OPER === 'alquiler' ? T(' al mes') : ''); };

    pasos.forEach(function (v) {
      if (fMin && v > suelo && v < tope) {
        var a = document.createElement('option');
        a.value = String(v);
        a.textContent = T('Desde ') + conMes(v);
        fMin.appendChild(a);
      }
      if (fMax && v >= suelo && v < tope) {
        var b = document.createElement('option');
        b.value = String(v);
        b.textContent = T('Hasta ') + conMes(v);
        fMax.appendChild(b);
      }
    });
  }

  /* -------------------------------------------------------------------
     Construir la ficha con nodos, NUNCA pegando cadenas de HTML.

     Esto no es purismo. Los titulos, poblaciones y etiquetas de cada
     inmueble los escriben personas a mano en Mobilia. Pegando texto en
     HTML, un titulo con un simbolo < parte la pagina, y uno escrito con
     mala idea, o un feed que alguien intercepte, puede meter codigo que
     se ejecuta en vuestro dominio: cambiar los telefonos de contacto,
     colocar un formulario falso de reserva con senal por adelantado, o
     mandar a los visitantes a otra web. En una inmobiliaria eso es una
     estafa montada sobre vuestra marca.

     Con textContent el navegador trata todo como texto y ese ataque no
     existe. Si alguien anade campos aqui en el futuro: mismo camino, y
     no volver a innerHTML.
     ------------------------------------------------------------------- */

  function nodo(etiqueta, clase, texto) {
    var n = document.createElement(etiqueta);
    if (clase) n.className = clase;
    if (texto !== undefined && texto !== null && texto !== '') n.textContent = texto;
    return n;
  }

  /* Una foto solo puede ser http, https o una direccion del propio sitio.
     Sin esto, un campo con javascript: se convierte en codigo al pinchar,
     y uno con data: permite incrustar cualquier cosa. */
  function fotoSegura(valor) {
    if (!valor) return '';
    try {
      var u = new URL(String(valor), document.baseURI);
      return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : '';
    } catch (e) {
      return '';
    }
  }

  /* Los numeros del feed llegan como vengan: texto, vacios, o algo raro. */
  function numero(valor) {
    var n = Number(valor);
    return isFinite(n) && n > 0 ? n : 0;
  }

  function ficha(i) {
    var li = nodo('li', 'inm' + (destaca(i) ? ' inm--dest' : ''));

    /* --- la foto --- */
    var foto = fotoSegura(i.foto);
    var caja = nodo('div', 'inm__foto' + (foto ? '' : ' inm__foto--sin'));
    if (foto) {
      var img = document.createElement('img');
      img.src = foto;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      /* Una foto caida en Mobilia dejaria el icono de imagen rota en la
         ficha. Mejor caer al mismo hueco de "sin foto" que ya existe. */
      img.addEventListener('error', function () {
        caja.className = 'inm__foto inm__foto--sin';
        caja.textContent = '';
        caja.appendChild(nodo('span', 'mono', T('Sin foto todavía')));
        if (destaca(i)) caja.appendChild(nodo('span', 'inm__flag mono', T('Destacado')));
      });
      caja.appendChild(img);
    } else {
      caja.appendChild(nodo('span', 'mono', T('Sin foto todavía')));
    }
    if (destaca(i)) caja.appendChild(nodo('span', 'inm__flag mono', T('Destacado')));
    li.appendChild(caja);

    /* --- el cuerpo --- */
    var cuerpo = nodo('div', 'inm__cuerpo');

    var sitio = String(i.poblacio || '') + (i.zona ? ' · ' + i.zona : '');
    cuerpo.appendChild(nodo('p', 'inm__sitio mono', sitio));

    cuerpo.appendChild(nodo('h3', 'inm__t', tituloDe(i) || T('Inmueble')));

    var datos = [];
    if (i.seccion === 'marine') {
      /* Un barco no tiene metros ni habitaciones: sus datos son los que
         la agencia escribe al principio de la descripcion (eslora, ano,
         motor...). En la tarjeta caben los tres primeros. */
      (i.barco || []).slice(0, 3).forEach(function (par) {
        if (par && par[1]) datos.push(String(par[1]));
      });
    } else {
      var m2 = numero(i.m2), hab = numero(i.hab), banys = numero(i.banys);
      if (m2)    datos.push(m2 + ' m²');
      if (hab)   datos.push(hab + (hab === 1 ? T(' habitación') : T(' habitaciones')));
      if (banys) datos.push(banys + (banys === 1 ? T(' baño') : T(' baños')));
    }
    if (datos.length) cuerpo.appendChild(nodo('p', 'inm__datos', datos.join(' · ')));

    /* En la tarjeta caben pocas y ordenadas: el puente las manda ya
       priorizadas, asi que las cinco primeras son las que mas venden. Con
       ocho, la lista ocupaba cuatro lineas y hundia el precio, que es lo
       que la gente busca con la mirada. Las demas viajan igualmente en los
       datos, para la ficha del inmueble. */
    var extras = (i.extras || []).filter(Boolean).slice(0, 5);
    if (extras.length) {
      var ul = nodo('ul', 'inm__tags');
      extras.forEach(function (e) {
        /* Si no es una clave conocida, se ensena tal cual: hay CRM que
           mandan la lista de extras en texto y esos no se pierden. */
        ul.appendChild(nodo('li', '', NOM_EXTRA[e] || String(e)));
      });
      cuerpo.appendChild(ul);
    }

    /* La calificacion energetica es obligatoria en la publicidad de un
       inmueble. Va despues de las caracteristicas y en tono menor: es un
       dato legal, no un argumento de venta. */
    var energia = i.seccion === 'marine' ? '' : texto(i, 'energia');
    if (energia) {
      cuerpo.appendChild(nodo('p', 'inm__energia mono', T('Energía') + ': ' + energia));
    }

    var pPrecio = nodo('p', 'inm__precio');
    var precio = numero(i.precio);
    if (precio) {
      pPrecio.appendChild(document.createTextNode(eur(precio) + ' €'));
      if (OPER === 'alquiler') pPrecio.appendChild(nodo('span', 'inm__mes', T('/mes')));
    } else {
      pPrecio.textContent = T('A consultar');
    }
    cuerpo.appendChild(pPrecio);

    /* Cada inmueble tiene su propia pagina. Antes este boton llevaba al
       formulario de la portada, que es el mismo sitio para los treinta y
       cuatro: quien lo pulsaba perdia de vista el piso que le interesaba y
       tenia que describirlo de memoria. La ruta va entera (/es/inmueble/REF):
       relativa, en una direccion que no existe y donde el servidor ensena
       la portada, el boton llevaria a otra direccion inexistente. */
    var TRAMO = i.seccion === 'marine'
      ? ({ ca: '/vaixell/', es: '/es/barco/', en: '/en/boat/' }[IDIOMA] || '/es/barco/')
      : ({ ca: '/immoble/', es: '/es/inmueble/', en: '/en/property/' }[IDIOMA] || '/es/inmueble/');
    var cta = nodo('a', 'btn btn--ghost inm__cta', T('Quiero verlo'));
    cta.href = TRAMO + encodeURIComponent(i.ref);
    if (i.ref) cta.appendChild(nodo('span', 'sr-only', T(' (referencia ') + i.ref + ')'));
    cuerpo.appendChild(cta);

    li.appendChild(cuerpo);
    return li;
  }

  /* La referencia se compara sin acentos, sin mayusculas y sin guiones ni
     espacios, y basta con que sea un trozo: quien la apunta a mano casi
     siempre se queda con el numero, y "101" tiene que encontrar "THR-101".
     No se intenta adivinar mas alla de eso. Una busqueda lista de mas que
     empareja referencias parecidas ensena el piso equivocado, y aqui eso
     acaba en una visita a la direccion que no era. */
  function llana(v) {
    var t = String(v == null ? '' : v).toLowerCase();
    if (t.normalize) t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return t.replace(/[^a-z0-9]/g, '');
  }

  function valor(mando) { return mando ? mando.value : ''; }

/* EL BUSCADOR POR TEXTO. Se escribe "piso en Arenys con terraza" y saca los
   criterios de ahi. Todo pasa en el navegador: lo escrito no se manda a
   ningun sitio (salvo que el visitante pulse el enlace de WhatsApp). */
function searchHouse(){
 /* Mobilia manda tipos que cartera.php no agrupa ('chaletsindependientes',
    'localescomerciales', 'edificiossingulares'). Sin esto, "casa" dejaba
    fuera los chalets y "local" no encontraba ninguno. */
 const families=[[/^(casa|chalet|torre|villa|adosad|paread|unifamiliar|masia|finca)/,'casa'],[/^local/,'local'],[/^edifici/,'edificio'],[/^(piso|apartament|duplex|estudio|loft)/,'piso'],[/^atico/,'atico'],[/^(bajo|plantabaja)/,'bajo'],[/^(terreno|solar|parcela)/,'terreno'],[/^(garaje|parking|plaza)/,'garaje'],[/^trastero/,'trastero']]
 const family=t=>(families.find(f=>f[0].test(String(t||'')))||[0,t])[1]
 /* Los criterios se ensenan en el idioma de la pagina, no con la clave. */
 const names={
  ca:{piso:'pis',atico:'àtic',terreno:'terreny',garaje:'aparcament',bajo:'planta baixa',edificio:'edifici',trastero:'traster',venta:'venda',alquiler:'lloguer',banys:'banys',parquing:'pàrquing',jardi:'jardí',calefaccio:'calefacció',aire:'aire condicionat','primera linia':'primera línia','segona linia':'segona línia'},
  es:{atico:'ático',bajo:'planta baja',garaje:'aparcamiento',banys:'baños',terrassa:'terraza',parquing:'parking',jardi:'jardín',pati:'patio',traster:'trastero',moblat:'amueblado',calefaccio:'calefacción',aire:'aire acondicionado','primera linia':'primera línea','segona linia':'segunda línea','cuina equipada':'cocina equipada'},
  en:{piso:'flat',atico:'penthouse',casa:'house',local:'commercial premises',terreno:'land',garaje:'parking space',bajo:'ground floor',edificio:'building',trastero:'storage room',venta:'for sale',alquiler:'to rent',hab:'bed.',banys:'bath.',terrassa:'terrace',ascensor:'lift',parquing:'parking',piscina:'pool',jardi:'garden',pati:'courtyard',traster:'storage room',moblat:'furnished',calefaccio:'heating',aire:'air conditioning','primera linia':'seafront','segona linia':'second line','cuina equipada':'equipped kitchen'}
 }[IDIOMA]||{}
 const name=k=>names[k]||k
 const norm=x=>String(x??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’'–-]/g,' ').replace(/\s+/g,' ').trim()
 const terms={piso:'pis pisos piso pisos apartamento apartament flat apartment flats apartments duplex',casa:'casa cases casas house houses villa villas xalet chalet torre adosada adossada townhouse',atico:'atic atico penthouse atics aticos',local:'local locals locales commercial premises shop restaurant restaurante',terreno:'terreno terreny parcel·la parcel parcela land plot solar',garaje:'garatge garaje garage garages aparcament',bajo:'baix baixos bajo bajos',edificio:'edifici edificio building',trastero:'trastero traster storage'}
 const features={terrassa:'terrassa terraza terrace terraces',ascensor:'ascensor elevator lift',parquing:'parquing parking garatge garaje garage',piscina:'piscina pool',jardi:'jardi jardin garden',pati:'pati patio courtyard',traster:'traster trastero storage',exterior:'exterior',moblat:'moblat amueblado furnished',calefaccio:'calefaccio calefaccion heating',aire:'aire ac', 'primera linia':'primera linia|primera linea|beachfront|seafront|front line', 'segona linia':'segona linia|segunda linea', 'cuina equipada':'cuina equipada|cocina equipada|equipped kitchen'}
 const has=(q,k)=>(' '+q+' ').includes(' '+k+' ')
 const words=s=>s.split(s.includes('|')?'|':' ')
 // Classificador k-NN de trigrames per recuperar variants i errors tipogràfics.
 const grams=x=>{let s=' '+x+' ';return new Set(Array.from({length:s.length-2},(_,i)=>s.slice(i,i+3)))}
 const training=Object.entries(terms).flatMap(([k,v])=>words(v).filter(t=>t.length>=5).map(t=>[k,grams(t)]))
 function infer(q){
  const found=Object.keys(terms).filter(t=>words(terms[t]).some(w=>has(q,w)))
  if(found.length)return found
  let best=.66,category=''
  for(const w of q.split(' '))if(w.length>5)for(const [k,g] of training){
    const t=grams(w),score=2*[...t].filter(v=>g.has(v)).length/(t.size+g.size)
    if(score>best){best=score;category=k}
  }
  return category?[category]:[]
 }
 const municipalities='Alella|Arenys de Mar|Arenys de Munt|Argentona|Cabrera de Mar|Cabrils|Caldes d’Estrac|Calella|Canet de Mar|Dosrius|El Masnou|Malgrat de Mar|Mataró|Montgat|Òrrius|Palafolls|Pineda de Mar|Premià de Dalt|Premià de Mar|Sant Andreu de Llavaneres|Sant Cebrià de Vallalta|Sant Iscle de Vallalta|Sant Pol de Mar|Sant Vicenç de Montalt|Santa Susanna|Teià|Tiana|Tordera|Vilassar de Dalt|Vilassar de Mar|Barcelona|Badalona|Girona'.split('|')
 function parse(raw,list){
  const q=norm(raw).replace(/(\d)[., ](?=\d{3}\b)/g,'$1').replace(/(\d)[., ](?=\d{3}\b)/g,'$1').replace(/(\d),(\d{1,2})(?!\d)/g,'$1.$2').replace(/[;!?€,:]/g,' ').replace(/\s+/g,' ').trim()
  const types=infer(q)
  if(types.length>1||/\b(amb|con|with) (un )?(garatge|garage|garaje|traster|trastero)\b/.test(q))for(const k of ['garaje','trastero']){let i=types.indexOf(k);if(i>=0)types.splice(i,1)}
  const spelled={};[...list.map(i=>i.poblacio),...municipalities].filter(Boolean).forEach(t=>{spelled[norm(t)]=t})
  const towns=Object.keys(spelled).filter(t=>has(q,t))
  for(let [key,t] of Object.entries({canet:'canet de mar',caldetes:'caldes d estrac',llavaneres:'sant andreu de llavaneres','sant pol':'sant pol de mar',arenys:'arenys de mar'}))if(has(q,key)&&!towns.some(v=>v.includes(key)))towns.push(t)
  const ref=q.match(/\b(?:ref\.?|referencia|reference)\s*([a-z0-9]+)/)?.[1]||(/^\d{3,6}$/.test(q)&&list.some(i=>norm(i.ref)===q)?q:'')
  const prices=[...q.replace(/\b\d+\s*(?:m2|m²|metres|metros|sqm|sq ft|hab\w*|dorm\w*|bed\w*)/g,'').matchAll(/\b(\d{1,4}(?:\.\d+)?)\s*(k|mil\b|million|milions?|millones?)\b|\b(\d{3,9})\b/g)].map(m=>m[3]?+m[3]:Math.round(+m[1]*(['mil','k'].includes(m[2])?1000:1e6)))
  const minOnly=/\b(des de|a partir|desde|from|mes de|mas de|over|at least)\b/.test(q)&&prices.length===1&&!/\b(fins|hasta|under|maxim|maximo|up to)\b/.test(q)
  const min=ref?0:minOnly||prices.length>1?Math.min(...prices):0,max=ref||minOnly||!prices.length?0:Math.max(...prices)
  const hab=+(q.match(/(\d{1,2})\s*\+?\s*(?:hab|dor|bed|br|rooms?|quarts)/)?.[1]||0)
  const m2=+(q.match(/(\d+)\s*(?:m²|m2|metres|metros|sqm|sq ft)/)?.[1]||0)
  const banys=+(q.match(/(\d+)\s*(?:bany|bano|bath)/)?.[1]||0)
  const extras=Object.keys(features).filter(k=>words(features[k]).some(w=>has(q,w)&&!['sense ','sin ','without ','no '].some(n=>has(q,n+w)))).filter(k=>!(types.includes('garaje')&&k==='parquing'||types.includes('trastero')&&k==='traster'))
  const area=has(q,'maresme')
  const op=/\b(lloguer|alquiler|llogar|alquilar|rent|rental)\b/.test(q)?'alquiler':/\b(venda|venta|buy|comprar|sale)\b/.test(q)?'venta':''
  const labels=[ref?'Ref. '+ref:'',op?name(op):'',types.map(name).join(' / '),towns.map(t=>spelled[t]||t).join(' / '),area?'Maresme':'',min?'≥ '+eur(min)+' €':'',max?'≤ '+eur(max)+' €':'',hab?hab+'+ '+(names.hab||'hab.'):'',banys?banys+'+ '+name('banys'):'',m2?m2+'+ m²':'',...extras.map(name)].filter(Boolean)
  const match=i=>{
   const e=(i.extras||[]).map(norm)
   return (!ref||norm(i.ref)===ref)&&(!op||i.operacion===op)&&(!types.length||types.includes(family(i.tipo)))&&(!towns.length||towns.includes(norm(i.poblacio)))&&(!area||municipalities.slice(0,30).map(norm).includes(norm(i.poblacio)))&&(!hab||+i.hab>=hab)&&(!banys||+i.banys>=banys)&&(!m2||+i.m2>=m2)&&(!min||+i.precio>=min)&&(!max||(+i.precio>0&&+i.precio<=max))&&extras.every(k=>e.some(x=>x.startsWith(k)||words(features[k]).some(w=>has(x,w))))
  }
  return {labels,match,op}
 }
 return parse
}

  var query = null, field, info, send;
  if (!MARINE && caja) {
    var parseRequest = searchHouse();
    var ui = ({ca:['Què busca?','Pis a Arenys de Mar amb 3 habitacions i terrassa','Cercar','Criteris aplicats','No hem identificat cap criteri. Provi els filtres.','Consultar amb Top House','Busco un immoble de '],
      es:['¿Qué busca?','Piso en Arenys de Mar con 3 habitaciones y terraza','Buscar','Criterios aplicados','No reconocemos ningún criterio. Pruebe los filtros.','Consultar con Top House','Busco un inmueble en '],
      en:['What are you looking for?','Flat in Arenys de Mar with 3 bedrooms and terrace','Search','Applied criteria','No criteria recognised. Try the filters.','Ask Top House','I am looking for a property for ']})[IDIOMA];
    if(ui){
      var form=document.createElement('form');
      form.style.cssText='display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:0 0 24px';
      var title=document.createElement('label');
      title.textContent=ui[0]; title.style.cssText='font-size:1.55rem;font-family:Fraunces,serif;width:100%';
      field=document.createElement('input');field.type='search';field.maxLength=280;field.placeholder=ui[1];field.id='th-busca-'+OPER;title.htmlFor=field.id;
      field.style.cssText='flex:1 1 270px;min-width:0;width:100%;padding:14px 16px;border-radius:8px;font:inherit;background:var(--panel);color:inherit;border:1px solid var(--line-strong)';
      var button=document.createElement('button');button.type='submit';button.className='btn btn--solid';button.textContent=ui[2];
      info=document.createElement('p');info.setAttribute('role','status');info.style.cssText='width:100%;font-size:0.94rem';
      send=document.createElement('a');send.hidden=true;send.target='_blank';send.rel='noopener noreferrer';send.style.textDecoration='underline';send.textContent=ui[5];
      form.append(title,field,button,info,send); caja.before(form);
      form.addEventListener('submit',function(ev){
        ev.preventDefault();var text=field.value.trim();
        query=text?parseRequest(text,TODOS):null;
        /* Pide alquiler en Comprar (o al reves): aqui no hay ninguno por
           definicion, y "no queda nada" seria mentira. Se le lleva. */
        if(query&&query.op&&query.op!==OPER){
          var otra={ca:{venta:['Els immobles en venda són a Comprar','/comprar.html'],alquiler:['Els immobles de lloguer són a Llogar','/llogar.html']},
            es:{venta:['Los inmuebles en venta están en Comprar','/es/comprar.html'],alquiler:['Los inmuebles de alquiler están en Alquilar','/es/alquilar.html']},
            en:{venta:['Properties for sale are under Buy','/en/buy.html'],alquiler:['Properties to rent are under Rent','/en/rent.html']}}[IDIOMA][query.op];
          var va=document.createElement('a');va.href=otra[1];va.textContent=otra[0];va.style.textDecoration='underline';
          info.textContent='';info.appendChild(va);
          query=null;send.hidden=true;pintar();return;
        }
        if(query && query.labels.length) MANDOS.forEach(function(m){m.value=''});
        info.textContent=query?(query.labels.length?ui[3]+' · '+query.labels.join(' · '):ui[4]):'';
        send.hidden=!text;
        if(text)send.href='https://wa.me/34605273150?text='+encodeURIComponent(ui[6]+(OPER==='venta'?['venda','venta','sale']:['lloguer','alquiler','rent'])[['ca','es','en'].indexOf(IDIOMA)]+' · '+text);
        if(query&&!query.labels.length)query=null;
        pintar();
      });
      field.addEventListener('input',function(){if(!field.value){clearSmart();pintar()}});
    }
  }
  function clearSmart(){query=null;if(field){field.value='';info.textContent='';send.hidden=true;send.removeAttribute('href')}}

  function hayFiltro() {
    if(query)return true;
    return MANDOS.some(function (m) { return m.value !== ''; });
  }

  function pintar() {
    var r = llana(valor(fRef));
    var t = valor(fTipo), p = valor(fPob);
    var h = parseInt(valor(fHab), 10);
    var min = parseInt(valor(fMin), 10);
    var max = parseInt(valor(fMax), 10);

    var lista = TODOS.filter(function (i) {
      /* La referencia manda sobre el resto: quien la escribe sabe lo que
         busca, y seria absurdo esconderle su inmueble porque arrastraba
         puesto un filtro de poblacion de antes. */
      if (r) return llana(i.ref).indexOf(r) !== -1;
      if (query && !query.match(i)) return false;
      if (t && i.tipo !== t) return false;
      if (p && i.poblacio !== p) return false;
      if (h && !(i.hab >= h)) return false;
      if (min && i.precio && i.precio < min) return false;
      if (max && i.precio && i.precio > max) return false;
      return true;
    });
    /* EL ORDEN. Primero lo que la agencia ha marcado como destacado en
       Mobilia, que es el unico criterio de "popularidad" que existe: el
       feed no trae visitas ni contactos, asi que quien decide que se
       ensena primero es Top House y no una formula inventada aqui.

       Despues, lo mas reciente. Antes venia el precio de menor a mayor, y
       eso abria la pagina de Comprar con tres plazas de aparcamiento, que
       es lo mas barato de la cartera. Quien entra buscando casa se
       encontraba cuatro fotos de garaje. */
    lista.sort(function (a, b) {
      if (!!b.destacado !== !!a.destacado) return b.destacado ? 1 : -1;
      var fa = numero(a.fecha), fb = numero(b.fecha);
      if (fa !== fb) return fb - fa;
      return (b.precio || 0) - (a.precio || 0);
    });

    /* LA LISTA QUE YA VIENE PUESTA. El servidor (llista.php) manda la pagina
       con las tarjetas pintadas, para que la vean los buscadores que no
       ejecutan javascript, y apunta en data-ssr que inmuebles ha puesto y
       en que orden. Si es justo lo que toca pintar, no se rehace: rehacerla
       seria tirar las fotos que ya estan cargando para volver a pedirlas.
       Solo se les engancha el aviso de foto caida, que el servidor no puede
       poner. En cuanto alguien filtra, la lista ya no coincide y se pinta
       de nuevo como siempre. */
    var puesta = grid.getAttribute('data-ssr');
    if (puesta !== null) grid.removeAttribute('data-ssr');
    if (puesta !== null && puesta === lista.map(function (i) { return String(i.ref); }).join('|')) {
      Array.prototype.forEach.call(grid.querySelectorAll('.inm__foto img'), function (img) {
        var caida = function () {
          var caja = img.parentNode;
          if (!caja) return;
          caja.className = 'inm__foto inm__foto--sin';
          caja.textContent = '';
          caja.appendChild(nodo('span', 'mono', T('Sin foto todavía')));
        };
        if (img.complete && !img.naturalWidth && img.currentSrc) caida();
        else img.addEventListener('error', caida);
      });
    } else {
      grid.innerHTML = '';
      lista.forEach(function (i) { grid.appendChild(ficha(i)); });
    }

    var hayAlguno = lista.length > 0;
    var filtrando = hayFiltro();
    grid.hidden = !hayAlguno;

    /* Tres estados, y no dos. Antes, quedarse sin resultados por culpa de
       un filtro sacaba el aviso de "aqui no hay nada publicado", que era
       mentira: haberlo lo habia, pero no de eso. Decirle a alguien que no
       tienes nada cuando si tienes es la forma mas tonta de perder una
       llamada. */
    if (vacio) vacio.hidden  = !(!hayAlguno && !filtrando);
    if (sinres) sinres.hidden = !(!hayAlguno && filtrando);

    if (cuenta) cuenta.textContent = TODOS.length
      ? lista.length + (MARINE
          ? (lista.length === 1 ? T(' barco') : T(' barcos'))
          : (lista.length === 1 ? T(' inmueble') : T(' inmuebles')))
      : '';

    Array.prototype.forEach.call(limpiar, function (b) { b.hidden = !filtrando; });

    /* Cuantos filtros hay puestos, en el boton de plegar. Con el panel
       cerrado es lo unico que avisa de que la lista esta recortada. */
    if (plegarN) {
      var n = MANDOS.filter(function (m) { return m.value !== ''; }).length;
      plegarN.hidden = !n;
      plegarN.innerHTML = n
        ? '<span aria-hidden="true">' + n + '</span><span class="sr-only">, ' + n
          + (n === 1 ? T(' filtro activo') : T(' filtros activos')) + '</span>'
        : '';
    }

    /* Con la cartera entera vacia no tiene sentido enseñar un buscador que
       no busca nada, asi que se esconde y manda el aviso honesto.

       El buscador nace escondido en el html y lo destapa esta linea. Al
       reves parpadeaba: salia con la pagina, y cuando el javascript veia
       que no habia nada lo volvia a tapar. Un trozo de pagina que aparece
       y desaparece solo parece averiado aunque no lo este. */
    var cajaFiltros = $('.cart__filtros', raiz);
    if (cajaFiltros) cajaFiltros.hidden = !TODOS.length;
  }

  montarFiltros();

  /* Llegar ya filtrado por pueblo. Las direcciones de la web vieja (los QR
     de los carteles, lo que quede en Google) eran /es/<pueblo>/<tipo>/.
     El .htaccess las manda aqui con ?poblacio=<lo que venia en la ruta>,
     y aqui se busca entre los pueblos que hay ahora cualquier trozo que
     coincida: "sant_andreu_de_llavaneres" encuentra "Sant Andreu de
     Llavaneres". Si no coincide ninguno, se ve la lista entera. */
  (function () {
    if (!fPob) return;
    /* Las paginas de un pueblo (/comprar/arenys-de-mar) lo traen escrito
       en la propia seccion: lo pone llista.php. */
    var pedido = raiz.getAttribute('data-poblacio')
      || (window.URLSearchParams ? new URLSearchParams(location.search).get('poblacio') : '');
    if (!pedido) return;
    var trozos = pedido.split('/').map(llana).filter(Boolean);
    Array.prototype.some.call(fPob.options, function (o) {
      if (o.value && trozos.indexOf(llana(o.value)) !== -1) { fPob.value = o.value; return true; }
      return false;
    });
  })();

  MANDOS.forEach(function (m) {
    /* En la referencia se filtra mientras se escribe; en los desplegables,
       al elegir. 'input' vale para los dos, pero 'change' no cubre teclear. */
    if(m===fRef)m.addEventListener('input',function(){if(fRef.value)clearSmart()});
    m.addEventListener('input', pintar);
    m.addEventListener('change', pintar);
  });
  Array.prototype.forEach.call(limpiar, function (b) {
    b.addEventListener('click', function () {
      clearSmart();
      MANDOS.forEach(function (m) { m.value = ''; });
      pintar();
      /* Con los filtros plegados, la referencia esta escondida y no puede
         recibir el foco: se perdia en el vacio, porque el propio boton de
         quitar se acaba de esconder. Va al boton de plegar. */
      if (plegado()) plegar.focus();
      else if (fRef) fRef.focus();
    });
  });
  pintar();
  });
  });
})();

/* =========================================================
   EL TRADUCTOR DEL FEED

   Ya no hace falta aqui. Lo hace /api/cartera.php en el servidor, que es
   donde tiene que estar por tres razones: el navegador no puede leer el
   feed de Mobilia (lo impide CORS), las credenciales no deben viajar al
   visitante, y asi mil visitas no son mil llamadas a Mobilia.

   Esta linea sigue existiendo por si algun dia hace falta retocar los
   datos ya traducidos antes de pintarlos. Si no se define, no se toca nada.
   ========================================================= */
