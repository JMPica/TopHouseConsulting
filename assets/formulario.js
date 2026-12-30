/* =========================================================
   El formulario de las paginas de servicio
   =========================================================

   Vender, valoracion, gestion de alquileres y contacto llevan el mismo
   formulario que la portada, pero sin el motor de la portada (site.js),
   que arrastra el video. Aqui va solo lo del formulario, con los mismos
   mensajes y el mismo envio: assets/aviso.js manda la solicitud, espera
   a que el servidor confirme y lleva a la pagina de gracias.

   Cada pagina dice en el propio <form> de donde viene la solicitud
   (data-origen) para que en el correo y en las cifras se sepa si es un
   propietario que vende, uno que alquila o alguien que pregunta.
   ========================================================= */
(function () {
  'use strict';

  var form = document.querySelector('#form[data-origen]');
  if (!form) return;
  var err = document.querySelector('#form-err');
  var T = window.T || function (s) { return s; };

  // Campanyes de l'estudi social. La resta de visites manté el formulari original.
  // Només a les pàgines en català: els textos i els valors del desplegable hi són.
  var qp = new URLSearchParams(location.search);
  var code = qp.get('utm_campaign') || '';
  var kind = qp.get('th');
  var capture = document.documentElement.lang === 'ca' && /^TH-[A-Z0-9]{5,12}$/.test(code) && ((kind === 'comprar' && form.dataset.origen === 'contacto') || (kind === 'vendre' && form.dataset.origen === 'valoracion'));
  var campaignMessage = function () { return ''; };
  if (capture) {
    var purpose = form.querySelector('#f-que');
    var place = form.querySelector('#f-zona');
    var target = form.querySelector('#f-msg').parentNode;
    var contact = kind === 'comprar' ? 'Comprar' : 'Vendre';
    var extra = [];
    purpose.value = contact;
    // Tracte de tu a les entrades des de l’estudi social.
    var section = form.closest('.close') || form;
    function writeText(selector, text) {
      var element = section.querySelector(selector);
      if (element) element.textContent = text;
    }
    var buyer = kind === 'comprar';
    writeText('.close__body .kicker', buyer ? 'Escriu-nos' : 'Valoració gratuïta');
    writeText('#close-h', buyer ? 'On t’imagines vivint?' : 'Quant val casa teva?');
    writeText('.close__body .lede', buyer ? 'Explica’ns què busques i deixa’ns el teu telèfon. Et trucarem per parlar-ne amb calma.' : 'Deixa’ns les teves dades i et trucarem per acordar una visita. Et direm quin preu et proposem i per què, sense compromís.');
    writeText('.close__body .beat--accent', 'Si ja tens una valoració, podem comparar-la amb les vendes de la teva zona.');
    writeText('label[for="f-que"]', 'Què necessites?');
    writeText('.form__note', 'Rebrem la teva consulta per correu. Si vols, després també ens pots escriure per WhatsApp.');
    form.querySelector('#f-nombre').placeholder = 'El teu nom';
    form.querySelector('#f-tel').placeholder = 'On et podem trucar?';
    form.querySelector('#f-msg').placeholder = 'Què més ens vols explicar?';
    if (!place.value) place.value = (qp.get('zona') || '').replace(/[^a-zA-ZÀ-ÿ· '’-]/g, '').slice(0, 55);
    var placeLabel = form.querySelector('label[for="f-zona"]');
    var previous = placeLabel.textContent;
    var add = function (label, type, placeholder, max) {
      var box = document.createElement('div'), txt = document.createElement('label');
      var field = document.createElement('input');
      box.className = 'field';
      field.type = type; field.id = 'th-camp-' + extra.length;
      field.placeholder = placeholder;
      if (type === 'number') { field.min = '0'; field.max = String(max); field.step = '1'; }
      else field.maxLength = 70;
      txt.htmlFor = field.id; txt.textContent = label;
      box.appendChild(txt); box.appendChild(field); target.parentNode.insertBefore(box, target);
      extra.push({box:box, label:label, field:field});
    };
    add('Tipus d’immoble', 'text', 'Pis, casa, àtic…');
    if (kind === 'vendre') add('Superfície (m²)', 'number', 'Metres aproximats', 1000000);
    add(kind === 'comprar' ? 'Habitacions mínimes' : 'Habitacions', 'number','Nombre', 100);
    add(kind === 'comprar' ? 'Pressupost màxim (€)' : 'Preu orientatiu (€)', 'number','Si ja el saps',1000000000);
    add('Termini previst','text','Per exemple, en tres mesos');
    function adjust() {
      placeLabel.textContent = purpose.value === 'Comprar' ? 'On vols comprar?' : previous;
      extra.forEach(function (item) { item.box.hidden = purpose.value !== contact; item.box.style.display = item.box.hidden ? 'none' : ''; });
    }
    adjust(); purpose.addEventListener('change',adjust);
    campaignMessage = function () {
      var lines = ['Campanya ' + code], source = qp.get('utm_source');
      if (['instagram','facebook','tiktok','linkedin','youtube'].indexOf(source) >= 0) lines.push('Canal · ' + source);
      if (purpose.value === contact) extra.forEach(function (item) {
        if (item.field.value.trim() && item.field.validity.valid) lines.push(item.label + ' · ' + item.field.value.trim());
      });
      return lines.join('\n');
    };
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var nombre = String(d.get('nombre') || '').trim();
    var tel = String(d.get('telefono') || '').trim();

    if (!nombre || !tel) {
      err.textContent = capture ? 'Ens calen el teu nom i un telèfon per trucar-te.' : T('Nos faltan su nombre y un teléfono para poder llamarle.');
      err.hidden = false;
      document.querySelector(nombre ? '#f-tel' : '#f-nombre').focus();
      return;
    }
    var ok = document.querySelector('#f-ok');
    if (ok && !ok.checked) {
      err.textContent = capture ? 'Abans d’enviar-nos les teves dades, cal que acceptis la política de privacitat.' : T('Necesitamos que acepte la política de privacidad antes de enviarnos sus datos.');
      err.hidden = false;
      ok.focus();
      return;
    }
    err.hidden = true;

    var necesita = String(d.get('necesita') || '').trim();
    var zona = String(d.get('zona') || '').trim();
    var msg = String(d.get('mensaje') || '').trim();
    if (capture) {
      if (purpose.value === contact && extra.some(function (item) {return !item.field.reportValidity();})) return;
      msg = campaignMessage() + (msg ? '\n' + msg : '');
    }
    var lineas = [T('Hola, soy ') + nombre + '.', T('Teléfono: ') + tel];
    if (necesita) lineas.push(T('Qué necesito: ') + necesita);
    if (zona) lineas.push(T('Tramo: ') + zona);
    if (msg) lineas.push('', msg);

    window.enviarSolicitud({
      form: form,
      error: err,
      whatsapp: lineas.join('\n'),
      datos: {
        origen: form.getAttribute('data-origen'),
        nombre: nombre,
        telefono: tel,
        zona: zona,
        necesita: necesita,
        mensaje: msg,
        consentimiento: true,
        empresa: String(d.get('empresa') || '')
      }
    });
  });
})();
