/* =========================================================
   Los textos que viven dentro del javascript
   =========================================================

   El html lo traduce el generador (construir.py) antes de publicar, pero
   hay frases que el javascript escribe sobre la marcha: el resultado de
   la calculadora, los avisos del formulario, las fichas de la cartera.
   Esas van aqui.

   LAS CLAVES SON EL TEXTO EN CASTELLANO. Eso tiene dos ventajas: el
   codigo se sigue leyendo sin ir a buscar que significa cada clave, y el
   castellano no necesita tabla, porque la clave ya es la frase.

   PARA ANADIR UNA FRASE NUEVA: envuelvela en T('...') en el codigo y
   anade su traduccion aqui en ca y en en. Si te la dejas, en catalan y en
   ingles saldra en castellano; no se rompe nada, pero se ve.
   ========================================================= */
window.T = (function () {
  'use strict';

  var DIC = {
    ca: {
      /* la calculadora: zonas, comarcas y meses de los datos (poblacions.js) */
      'Primera línea y paseo':'Primera línia i passeig',
      'Centro y la Riera':'Centre i la Riera',
      'Ensanche y estación':'Eixample i estació',
      'Zona alta':'Zona alta',
      'Afueras y Sant Elm':'Afores i Sant Elm',
      'Cala Sant Francesc y Santa Cristina':'Cala Sant Francesc i Santa Cristina',
      'Els Pins y paseo marítimo':'Els Pins i passeig marítim',
      'Centro':'Centre',
      'Canyelles y Montgoda':'Canyelles i Montgoda',
      'Primera línea de mar':'Primera línia de mar',
      'El Molí y El Rieral':'El Molí i El Rieral',
      'Afueras y urbanizaciones':'Afores i urbanitzacions',
      'Tossa, pueblo':'Tossa, vila',
      'Platja Llarga y primera línea':'Platja Llarga i primera línia',
      'Platja d\'Aro, centro':'Platja d\'Aro, centre',
      'Los Pinos y Politur':'Los Pinos i Politur',
      'Castell d\'Aro y urbanizaciones':'Castell d\'Aro i urbanitzacions',
      'Ensanche':'Eixample',
      'Palafrugell, pueblo':'Palafrugell, vila',
      'Pals, pueblo':'Pals, vila',
      'Torroella, pueblo':'Torroella, vila',
      'Canales y puertos (Port Banyuls, Port Alegre, Port Empordà)':'Canals i ports (Port Banyuls, Port Alegre, Port Empordà)',
      'Puigmal y Mas Nou':'Puigmal i Mas Nou',
      'Puerto deportivo, Puig Rom y Canyelles':'Port esportiu, Puig Rom i Canyelles',
      'Norte':'Nord',
      'Otras':'Altres',
      'Otra población de Catalunya':'Una altra població de Catalunya',
      'enero de 2026':'gener de 2026',
      'junio de 2026':'juny de 2026',
      'julio de 2026':'juliol de 2026',
      'septiembre de 2026':'setembre de 2026',
      'octubre de 2026':'octubre de 2026',
      /* tipos de inmueble */
      'Piso':'Pis', 'Ático':'Àtic', 'Planta baja':'Planta baixa',
      'Casa':'Casa', 'Casa o torre':'Casa o torre',
      'Local':'Local', 'Terreno':'Terreny',
      'Plaza de aparcamiento':'Plaça d’aparcament', 'Trastero':'Traster',

      /* caracteristicas de los inmuebles */
      'Primera línea de playa':'Primera línia de platja',
      'Segunda línea de playa':'Segona línia de platja',
      'Vistas':'Vistes', 'Piscina privada':'Piscina privada',
      'Piscina comunitaria':'Piscina comunitària', 'Ascensor':'Ascensor',
      'Terraza':'Terrassa', 'Jardín':'Jardí', 'Patio':'Pati',
      'Parking':'Pàrquing', 'Trastero':'Traster',
      'Calefacción':'Calefacció', 'Aire acondicionado':'Aire condicionat',
      'Chimenea':'Llar de foc', 'Amueblado':'Moblat',
      'Cocina equipada':'Cuina equipada', 'Armarios':'Armaris',
      'Exterior':'Exterior', 'Zonas comunes':'Zones comunes',
      'Zonas verdes':'Zones verdes', 'Barbacoa':'Barbacoa',
      'Solárium':'Solàrium', 'Lavadero':'Safareig', 'Bodega':'Celler',
      'Buhardilla':'Golfes', 'Gimnasio':'Gimnàs',
      'Pista de pádel':'Pista de pàdel', 'Pista de tenis':'Pista de tennis',
      'Conserje':'Consergeria', 'Vigilancia 24 h':'Vigilància 24 h',
      'Alarma':'Alarma', 'Puerta blindada':'Porta blindada',
      'Adaptado':'Adaptat', 'Admite mascotas':'Admet mascotes',
      'Energía':'Energia',

      /* el enlace de un titulo compuesto: 'Pis a Arenys de Mar' */
      ' en ':' a ',

      /* la calculadora */
      'Unos ':'Uns ',
      ' · precios de ':' · preus de ',
      /* En catala "de" es contrau davant de vocal: es "d'Arenys", no "de
         Arenys". Como el nombre de la poblacion lo pone el codigo, la
         contraccion no se puede resolver concatenando. Se esquiva
         poniendo la poblacion delante y dejando el resto detras. */
      'Precio base de ':'',
      ' tomado de datos publicados de mercado.':': preu base pres de dades publicades de mercat.',
      'El precio base de ':'',
      ' es una estimación nuestra, no un dato publicado. Llámenos y se lo afinamos.':
        ': el preu base és una estimació nostra, no una dada publicada. Truqui’ns i l’hi afinem.',

      /* el menu de la barra en movil (lo lee el lector de pantalla) */
      'Abrir el menú':'Obre el menú', 'Cerrar el menú':'Tanca el menú',
      ' filtro activo':' filtre actiu', ' filtros activos':' filtres actius',

      /* el formulario */
      'Nos faltan su nombre y un teléfono para poder llamarle.':
        'Ens falta el seu nom i un telèfon per poder trucar-li.',
      'Necesitamos que acepte la política de privacidad antes de enviarnos sus datos.':
        'Necessitem que accepti la política de privacitat abans d’enviar-nos les seves dades.',
      'Hola, soy ':'Hola, sóc ',
      ' barco':' vaixell', ' barcos':' vaixells',
      'Enviando…':'Enviant…', 'Escribir por WhatsApp':'Escriure per WhatsApp',
      'No hemos podido enviar su solicitud. Llámenos al 605 27 31 50 o escríbanos por WhatsApp, y la atendemos igual.':
        'No hem pogut enviar la seva sol·licitud. Truqui’ns al 605 27 31 50 o escrigui’ns per WhatsApp, i l’atendrem igualment.',
      'Embarcación: ':'Embarcació: ', 'Puerto: ':'Port: ',
      'Barco a motor':'Vaixell a motor', 'Velero':'Veler', 'Semirrígida':'Semirígida',
      'Amarre':'Amarrador', 'Otro':'Altre',
      'Para comprar':'Per comprar', '¿Qué barco busca?':'Quin vaixell busca?',
      'Díganos qué busca y le llamamos hoy para concretarlo. Sin coste y sin compromiso.':'Digui’ns què busca i li truquem avui per concretar-ho. Sense cost i sense compromís.',
      'Qué busca':'Què busca', 'Dónde lo quiere, si ya lo sabe':'On el vol, si ja ho sap',
      'Presupuesto, año, para qué lo quiere':'Pressupost, any, per a què el vol',
      'Pedir que me lo busquen':'Demanar que me’l busquin',
      'Vender':'Vendre', 'Comprar':'Comprar', 'Alquilar':'Llogar',
      'Solo saber lo que vale':'Només saber què val',
      'Quiero ver este inmueble: ':'Vull veure aquest immoble: ',
      'referencia ':'referència ',
      'Teléfono: ':'Telèfon: ',
      'Qué necesito: ':'Què necessito: ',
      'Tramo: ':'Tram: ',
      'Inmueble: ':'Immoble: ',
      'Horquilla que me ha salido en la web: ':'Forquilla que m’ha sortit al web: ',

      /* la cartera */
      'Hasta ':'Fins a ', 'Desde ':'Des de ', ' o más':' o més',
      ' al mes':' al mes',
      'Sin foto todavía':'Encara sense foto',
      'Destacado':'Destacat',
      'Inmueble':'Immoble',
      ' habitación':' habitació', ' habitaciones':' habitacions',
      ' baño':' bany',        ' baños':' banys',
      'A consultar':'A consultar',
      'Quiero verlo':'El vull veure',
      ' (referencia ':' (referència ',
      ' inmueble':' immoble', ' inmuebles':' immobles'
    },

    en: {
      /* la calculadora: zonas, comarcas y meses de los datos (poblacions.js) */
      'Primera línea y paseo':'Seafront and promenade',
      'Centro y la Riera':'Centre and La Riera',
      'Ensanche y estación':'Eixample and station',
      'Zona alta':'Upper town',
      'Afueras y Sant Elm':'Outskirts and Sant Elm',
      'Cala Sant Francesc y Santa Cristina':'Cala Sant Francesc and Santa Cristina',
      'Els Pins y paseo marítimo':'Els Pins and seafront promenade',
      'Centro':'Centre',
      'Canyelles y Montgoda':'Canyelles and Montgoda',
      'Primera línea de mar':'Seafront',
      'El Molí y El Rieral':'El Molí and El Rieral',
      'Afueras y urbanizaciones':'Outskirts and residential estates',
      'Tossa, pueblo':'Tossa town',
      'Platja Llarga y primera línea':'Platja Llarga and seafront',
      'Platja d\'Aro, centro':'Platja d\'Aro centre',
      'Los Pinos y Politur':'Los Pinos and Politur',
      'Castell d\'Aro y urbanizaciones':'Castell d\'Aro and residential estates',
      'Ensanche':'Eixample',
      'Palafrugell, pueblo':'Palafrugell town',
      'Pals, pueblo':'Pals village',
      'Torroella, pueblo':'Torroella town',
      'Canales y puertos (Port Banyuls, Port Alegre, Port Empordà)':'Canals and marinas (Port Banyuls, Port Alegre, Port Empordà)',
      'Puigmal y Mas Nou':'Puigmal and Mas Nou',
      'Puerto deportivo, Puig Rom y Canyelles':'Marina, Puig Rom and Canyelles',
      'Norte':'North',
      'Otras':'Other',
      'Otra población de Catalunya':'Another town in Catalonia',
      'enero de 2026':'January 2026',
      'junio de 2026':'June 2026',
      'julio de 2026':'July 2026',
      'septiembre de 2026':'September 2026',
      'octubre de 2026':'October 2026',
      'Abrir el menú':'Open the menu', 'Cerrar el menú':'Close the menu',
      ' filtro activo':' active filter', ' filtros activos':' active filters',
      'Piso':'Flat', 'Ático':'Penthouse', 'Planta baja':'Ground floor',
      'Casa':'House', 'Casa o torre':'House or villa',
      'Local':'Commercial unit', 'Terreno':'Land',
      'Plaza de aparcamiento':'Parking space', 'Trastero':'Storage room',

      /* property features */
      'Primera línea de playa':'Seafront',
      'Segunda línea de playa':'Second line from the sea',
      'Vistas':'Views', 'Piscina privada':'Private pool',
      'Piscina comunitaria':'Communal pool', 'Ascensor':'Lift',
      'Terraza':'Terrace', 'Jardín':'Garden', 'Patio':'Courtyard',
      'Parking':'Parking', 'Trastero':'Storage room',
      'Calefacción':'Heating', 'Aire acondicionado':'Air conditioning',
      'Chimenea':'Fireplace', 'Amueblado':'Furnished',
      'Cocina equipada':'Fitted kitchen', 'Armarios':'Fitted wardrobes',
      'Exterior':'Outward facing', 'Zonas comunes':'Communal areas',
      'Zonas verdes':'Green areas', 'Barbacoa':'Barbecue',
      'Solárium':'Roof terrace', 'Lavadero':'Utility room', 'Bodega':'Cellar',
      'Buhardilla':'Attic', 'Gimnasio':'Gym',
      'Pista de pádel':'Padel court', 'Pista de tenis':'Tennis court',
      'Conserje':'Concierge', 'Vigilancia 24 h':'24-hour security',
      'Alarma':'Alarm', 'Puerta blindada':'Reinforced door',
      'Adaptado':'Step-free access', 'Admite mascotas':'Pets allowed',
      'Energía':'Energy rating',

      ' en ':' in ',

      'Unos ':'About ',
      ' · precios de ':' · prices from ',
      'Precio base de ':'Base price for ',
      ' tomado de datos publicados de mercado.':' taken from published market data.',
      'El precio base de ':'The base price for ',
      ' es una estimación nuestra, no un dato publicado. Llámenos y se lo afinamos.':
        ' is our own estimate, not published data. Call us and we will refine it.',

      'Nos faltan su nombre y un teléfono para poder llamarle.':
        'We need your name and a phone number to call you.',
      'Necesitamos que acepte la política de privacidad antes de enviarnos sus datos.':
        'Please accept the privacy policy before sending us your details.',
      'Hola, soy ':'Hello, I am ',
      ' barco':' boat', ' barcos':' boats',
      'Enviando…':'Sending…', 'Escribir por WhatsApp':'Message us on WhatsApp',
      'No hemos podido enviar su solicitud. Llámenos al 605 27 31 50 o escríbanos por WhatsApp, y la atendemos igual.':
        'We could not send your request. Call us on 605 27 31 50 or message us on WhatsApp, and we will deal with it just the same.',
      'Embarcación: ':'Boat: ', 'Puerto: ':'Marina: ',
      'Barco a motor':'Motor boat', 'Velero':'Sailing boat', 'Semirrígida':'RIB',
      'Amarre':'Berth', 'Otro':'Other',
      'Para comprar':'Buying', '¿Qué barco busca?':'What boat are you looking for?',
      'Díganos qué busca y le llamamos hoy para concretarlo. Sin coste y sin compromiso.':'Tell us what you are after and we will call you today to go over it. No cost, no obligation.',
      'Qué busca':'What you want', 'Dónde lo quiere, si ya lo sabe':'Where you want it, if you know',
      'Presupuesto, año, para qué lo quiere':'Budget, year, what you want it for',
      'Pedir que me lo busquen':'Ask us to look for it',
      'Vender':'Sell', 'Comprar':'Buy', 'Alquilar':'Rent',
      'Solo saber lo que vale':'Just find out what it is worth',
      'Quiero ver este inmueble: ':'I would like to view this property: ',
      'referencia ':'reference ',
      'Teléfono: ':'Phone: ',
      'Qué necesito: ':'What I need: ',
      'Tramo: ':'Area: ',
      'Inmueble: ':'Property: ',
      'Horquilla que me ha salido en la web: ':'Range the website gave me: ',

      'Hasta ':'Up to ', 'Desde ':'From ', ' o más':' or more',
      ' al mes':' per month',
      'Sin foto todavía':'No photo yet',
      'Destacado':'Featured',
      'Inmueble':'Property',
      ' habitación':' bedroom', ' habitaciones':' bedrooms',
      ' baño':' bathroom',  ' baños':' bathrooms',
      'A consultar':'On request',
      'Quiero verlo':'I want to see it',
      ' (referencia ':' (reference ',
      ' inmueble':' property', ' inmuebles':' properties'
    }
  };

  var idioma = (document.documentElement.getAttribute('lang') || 'es').slice(0, 2);
  var tabla  = DIC[idioma] || {};

  /* Si falta una traduccion se devuelve el castellano en vez de una clave
     cruda o un hueco: se ve raro, pero la pagina sigue teniendo sentido. */
  return function (texto) {
    return Object.prototype.hasOwnProperty.call(tabla, texto) ? tabla[texto] : texto;
  };
})();
