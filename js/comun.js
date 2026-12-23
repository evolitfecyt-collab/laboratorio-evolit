/* Funciones compartidas. No hace falta editar este archivo. */
(function () {
  'use strict';
  var L = window.Lab = {};
  L.DEMO = 'models/demo.glb';

  L.el = function (etiqueta, props, hijos) {
    var n = document.createElement(etiqueta);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'class') n.className = props[k];
      else if (k in n && k !== 'list') n[k] = props[k];
      else n.setAttribute(k, props[k]);
    });
    [].concat(hijos || []).forEach(function (h) { if (h != null) n.append(h); });
    return n;
  };

  // *texto* se muestra en cursiva (útil para los nombres de género)
  L.plano = function (s) { return String(s || '').replace(/\*/g, ''); };
  L.rico = function (s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  };

  L.colapso = function (titulo, detalle) {
    var main = document.querySelector('main');
    main.replaceChildren(L.el('div', { class: 'ancho documento' }, [
      L.el('h1', { textContent: titulo }), L.el('p', { textContent: detalle }),
      L.el('p', {}, L.el('a', { class: 'boton', href: 'index.html', textContent: 'Volver a la colección' }))
    ]));
  };

  // Configuración ------------------------------------------------
  L.problemas = [];
  L.especimenes = [];
  L.configurado = !!(window.EVOLIT && Array.isArray(window.EVOLIT.especimenes));
  if (L.configurado) {
    var vistos = {};
    window.EVOLIT.especimenes.forEach(function (e, i) {
      if (!e) return;
      var ref = 'Ficha ' + (i + 1) + ' (' + (e.nombreComun || e.id || 'sin nombre') + '): ';
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id || '')) {
        L.problemas.push(ref + 'el id solo puede llevar minúsculas sin tildes, números y guiones. No se muestra.'); return;
      }
      if (vistos[e.id]) { L.problemas.push(ref + 'el id «' + e.id + '» está repetido. No se muestra.'); return; }
      vistos[e.id] = true;
      ['modelo', 'modeloIOS'].forEach(function (c) {
        if (/^https?:/i.test(e[c] || '')) {
          L.problemas.push(ref + 'el campo «' + c + '» debe apuntar a un archivo de la carpeta models, no a un enlace externo. Se ignora.'); e[c] = '';
        }
      });
      L.especimenes.push(e);
    });
  }
  L.sinConfig = function () {
    L.colapso('No se puede leer la colección', 'El archivo config/especimenes.js tiene un error de escritura' +
      (window.__errorConfig ? ' cerca de la línea ' + window.__errorConfig : '') +
      '. Suele ser una coma o unas comillas que faltan. Revisa el último cambio.');
  };

  // Archivos -----------------------------------------------------
  L.local = location.protocol === 'file:';
  L.existe = function (ruta) {
    if (!ruta || L.local) return Promise.resolve(null);
    return fetch(ruta, { method: 'HEAD', cache: 'no-cache' }).then(function (r) {
      if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) return null;
      return { bytes: +r.headers.get('content-length') || 0 };
    }).catch(function () { return null; });
  };
  L.megas = function (b) { return (b / 1048576).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' MB'; };

  // Direcciones permanentes y QR ----------------------------------
  L.base = function () {
    var fija = L.configurado && (window.EVOLIT.urlPublica || '').trim();
    if (fija) return /^https:\/\//i.test(fija) ? fija.replace(/(index\.html)?$/i, '').replace(/\/?$/, '/') : null;
    var pruebas = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[)/.test(location.hostname);
    if (location.protocol !== 'https:' || pruebas) return null;
    return new URL('.', location.href.split(/[?#]/)[0]).href;
  };
  L.url = function (e) { var b = L.base(); return b && b + 'especimen.html?id=' + e.id; };

  function matriz(texto) { var q = qrcode(0, 'Q'); q.addData(texto); q.make(); return q; }
  L.qrSvg = function (texto) {
    var q = matriz(texto), n = q.getModuleCount(), d = '', f, c;
    for (f = 0; f < n; f++) for (c = 0; c < n; c++) if (q.isDark(f, c)) d += 'M' + (c + 4) + ' ' + (f + 4) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" role="img" aria-label="Código QR de la ficha" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h' + (n + 8) + 'v' + (n + 8) + 'H0z"/><path fill="#064a55" d="' + d + '"/></svg>';
  };
  L.descargar = function (blob, nombre) {
    var a = L.el('a', { href: URL.createObjectURL(blob), download: nombre });
    document.body.append(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  };
  L.qrDescargarSvg = function (e) { L.descargar(new Blob([L.qrSvg(L.url(e))], { type: 'image/svg+xml' }), 'QR-' + e.id + '.svg'); };
  L.qrDescargarPng = function (e) {
    Promise.all([document.fonts.load('700 52px Alegreya'), document.fonts.load('italic 500 42px Alegreya')]).catch(function () {}).then(function () {
      var q = matriz(L.url(e)), n = q.getModuleCount(), m = Math.floor(1000 / (n + 8)), lado = m * (n + 8);
      var cv = L.el('canvas', { width: lado, height: lado + 170 }), x = cv.getContext('2d'), f, c;
      x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
      x.fillStyle = '#064a55';
      for (f = 0; f < n; f++) for (c = 0; c < n; c++) if (q.isDark(f, c)) x.fillRect((c + 4) * m, (f + 4) * m, m, m);
      x.textAlign = 'center';
      x.font = '700 52px Alegreya, Georgia, serif'; x.fillText(L.plano(e.nombreComun || e.id), lado / 2, lado + 30, lado - 60);
      x.font = 'italic 500 42px Alegreya, Georgia, serif'; x.fillText(e.nombreCientifico || '', lado / 2, lado + 84, lado - 60);
      x.font = '400 30px "Alegreya Sans", sans-serif'; x.fillText('Laboratorio virtual de paleontología – EVOLIT', lado / 2, lado + 136, lado - 60);
      cv.toBlob(function (b) { L.descargar(b, 'QR-' + e.id + '.png'); }, 'image/png');
    });
  };

  // Rutas locales de los descodificadores: sin peticiones a terceros
  var v = new URL('js/vendor/', document.baseURI).href;
  L.visorLocal = function () {
    var M = customElements.get('model-viewer');
    if (!M) return;
    M.dracoDecoderLocation = v + 'draco/'; M.ktx2TranscoderLocation = v + 'basis/'; M.meshoptDecoderLocation = v + 'meshopt_decoder.js';
  };
})();
