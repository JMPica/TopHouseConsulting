/* =========================================================
   Top House Marine: el formulario de la pagina nautica
   =========================================================

   El mismo camino que el de la portada y el de las fichas: una copia
   por correo a la oficina (assets/aviso.js) y WhatsApp con el mensaje ya
   escrito. Lo unico propio son los datos del barco, que viajan juntos
   en 'extra' para que el correo los ensene en una sola linea.
   ========================================================= */
(function () {
  'use strict';

  var form = document.querySelector('#form');
  if (!form) return;
  var $ = function (s) { return document.querySelector(s); };
  var err = $('#form-err');

  /* QUIEN COMPRA NO TIENE BARCO QUE VALORAR. El formulario nace para el que
     vende; si en "Que necesita" se elige Comprar, cambian el titulo, las
     pistas y el boton. Los textos de vender son los que trae el html. */
  var que = $('#f-que');
  var PIEZAS = [
    ['#mar-close-k', 'textContent', T('Para comprar')],
    ['#mar-close-h', 'textContent', T('¿Qué barco busca?')],
    ['#mar-close-l', 'textContent', T('Díganos qué busca y le llamamos hoy para concretarlo. Sin coste y sin compromiso.')],
    ['label[for="f-tipo"]', 'textContent', T('Qué busca')],
    ['#f-puerto', 'placeholder', T('Dónde lo quiere, si ya lo sabe')],
    ['#f-msg', 'placeholder', T('Presupuesto, año, para qué lo quiere')],
    ['.form__go', 'textContent', T('Pedir que me lo busquen')]
  ].map(function (p) {
    var n = $(p[0]);
    return n ? { n: n, k: p[1], vender: n[p[1]], comprar: p[2] } : null;
  }).filter(Boolean);

  /* Se mira data-modo y no el value: el generador traduce los value y en
     ingles 'Comprar' es 'Buy'. */
  function esComprar(n) { return !!n && n.getAttribute('data-modo') === 'comprar'; }

  function ajustar() {
    var modo = esComprar(que.options[que.selectedIndex]) ? 'comprar' : 'vender';
    PIEZAS.forEach(function (p) { if (p.n[p.k] !== p[modo]) p.n[p.k] = p[modo]; });
  }
  if (que) {
    que.addEventListener('change', ajustar);
    /* Los botones de la pagina que ya dicen lo que quiere el visitante. */
    Array.prototype.forEach.call(document.querySelectorAll('[href="#contacto"]'), function (a) {
      a.addEventListener('click', function () {
        var quiere = esComprar(a);
        if (quiere === esComprar(que.options[que.selectedIndex])) return;
        Array.prototype.some.call(que.options, function (o, i) {
          if (esComprar(o) !== quiere) return false;
          que.selectedIndex = i;
          return true;
        });
        ajustar();
      });
    });
    /* El navegador puede recordar la eleccion al volver atras. */
    ajustar();
    window.addEventListener('pageshow', ajustar);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var val = function (k) { return String(d.get(k) || '').trim(); };
    var nombre = val('nombre'), tel = val('telefono');

    if (!nombre || !tel) {
      err.textContent = T('Nos faltan su nombre y un teléfono para poder llamarle.');
      err.hidden = false;
      (nombre ? $('#f-tel') : $('#f-nombre')).focus();
      return;
    }
    var casilla = $('#f-ok');
    if (casilla && !casilla.checked) {
      err.textContent = T('Necesitamos que acepte la política de privacidad antes de enviarnos sus datos.');
      err.hidden = false;
      casilla.focus();
      return;
    }
    err.hidden = true;

    var tipo = val('tipo'), eslora = val('eslora'), puerto = val('puerto');
    var necesita = val('necesita') || 'Vender';
    var msg = val('mensaje');

    /* En el correo, una sola linea con todo el barco. */
    var barco = [tipo, eslora ? 'eslora ' + eslora : ''].filter(Boolean).join(', ');

    var lineas = [
      T('Hola, soy ') + nombre + '.',
      T('Teléfono: ') + tel,
      T('Qué necesito: ') + T(necesita),
      T('Embarcación: ') + T(tipo) + (eslora ? ', ' + eslora : '')
    ];
    if (puerto) lineas.push(T('Puerto: ') + puerto);
    if (msg) lineas.push('', msg);

    window.enviarSolicitud({
      form: form,
      error: err,
      whatsapp: lineas.join('\n'),
      datos: {
        origen: 'nautica',
        nombre: nombre,
        telefono: tel,
        zona: puerto,
        necesita: necesita,
        extra: barco,
        mensaje: msg,
        consentimiento: true,
        empresa: val('empresa')
      }
    });
  });
})();
