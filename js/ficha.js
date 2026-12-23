(function () {
  'use strict';
  var L = window.Lab, $ = function (id) { return document.getElementById(id); };
  if (!L.configurado) return L.sinConfig();
  var id = new URLSearchParams(location.search).get('id');
  var e = L.especimenes.find(function (x) { return x.id === id; });
  if (!e) return L.colapso('Esta ficha no existe', 'No hay ningún espécimen con esa dirección en la colección.');

  document.title = L.plano(e.nombreComun || e.id) + ' · Laboratorio virtual de paleontología – EVOLIT';
  $('nombre').innerHTML = L.rico(e.nombreComun || e.id);
  $('cientifico').textContent = e.nombreCientifico || '';
  $('pregunta').innerHTML = L.rico(e.pregunta || 'Pendiente de completar');

  // Datos del espécimen
  function enlace(url, texto) { return /^https?:\/\//i.test(url || '') ? L.el('a', { href: url, target: '_blank', rel: 'noopener', textContent: texto }) : null; }
  // Cursivas, y enlaces para las direcciones web y los DOI
  function rico(s) {
    return s && L.el('span', { innerHTML: L.rico(s)
      .replace(/https:\/\/[^\s)<]+/g, function (u) { return '<a href="' + u.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener">ver original</a>'; })
      .replace(/doi: (10\.\d{4,}\/[a-z0-9./-]*[a-z0-9])/gi, 'doi: <a href="https://doi.org/$1" target="_blank" rel="noopener">$1</a>') });
  }
  function fila(t, v) { return L.el('div', {}, [L.el('dt', { textContent: t }), L.el('dd', {}, v || L.el('span', { class: 'pendiente', textContent: 'Pendiente de completar' }))]); }
  $('datos').append(
    fila('Nombre común', e.nombreComun && L.el('span', { innerHTML: L.rico(e.nombreComun) })),
    fila('Nombre científico', e.nombreCientifico && L.el('span', { class: 'cientifico', textContent: e.nombreCientifico })),
    fila('Procedencia', rico(e.procedencia)), fila('Autoría del modelo', rico(e.autoria)), fila('Institución', e.institucion),
    fila('Licencia', e.licencia && (enlace(e.licenciaUrl, e.licencia) || e.licencia)),
    fila('Repositorio original', enlace(e.repositorio, 'Ver el modelo en su repositorio')));
  if (e.tamano) $('datos').append(fila('Tamaño en realidad aumentada', e.tamano));
  if (e.modificaciones) $('datos').append(fila('Modificaciones del modelo', e.modificaciones));

  // QR
  var url = L.url(e);
  if (url) {
    $('qr-codigo').innerHTML = L.qrSvg(url); $('qr-url').textContent = url;
    $('qr-png').onclick = function () { L.qrDescargarPng(e); };
    $('qr-svg').onclick = function () { L.qrDescargarSvg(e); };
  } else { $('qr').hidden = true; $('qr-no').hidden = false; }

  L.visorLocal();
  // Visor ---------------------------------------------------------
  var v = $('visor'), escena = $('escena');
  function fallo(t) { $('mensaje-visor').hidden = false; $('mensaje-visor').textContent = t; $('ra-estado').textContent = ''; }
  if (L.local) return fallo('El visor 3D no funciona al abrir el archivo desde el ordenador. Publica la carpeta en una web HTTPS (consulta INSTRUCCIONES.html).');
  if (!window.customElements || !customElements.get('model-viewer')) return fallo('Este navegador no puede mostrar el visor 3D. Actualízalo o utiliza otro.');

  var inicial = e.vistaInicial || '35deg 72deg auto', esDemo = false;
  function mostrar(archivo, usdz) {
    v.alt = esDemo ? 'Pieza de demostración con una base circular, un cubo, una esfera, un cono y la palabra DEMO. No es un espécimen.' : 'Modelo tridimensional: ' + L.plano(e.nombreComun) + ' (' + e.nombreCientifico + ')';
    $('rotulo-demo').hidden = !esDemo;
    $('datos-demo').hidden = !esDemo;
    $('sin-revisar').hidden = esDemo || e.datosRevisados === true;
    v.cameraOrbit = inicial;
    if (usdz) v.iosSrc = usdz; else v.removeAttribute('ios-src');
    v.src = archivo;
  }
  function demo() { esDemo = true; mostrar(L.DEMO, null); }

  v.addEventListener('error', function (ev) {
    if (!ev.detail || ev.detail.type !== 'loadfailure') return;
    if (esDemo) return fallo('No se ha podido cargar el modelo 3D. Comprueba la conexión y recarga la página.');
    $('rotulo-texto').textContent = 'El archivo ' + e.modelo + ' está dañado o no es un GLB válido. ' + $('rotulo-texto').textContent;
    demo();
  });

  Promise.all([L.existe(e.modelo), L.existe(e.modeloIOS)]).then(function (r) {
    if (r[0]) mostrar(e.modelo, r[1] ? e.modeloIOS : null); else demo();
  });

  // Realidad aumentada: solo se ofrece si model-viewer confirma un modo real
  function estadoRA() {
    var si = v.canActivateAR;
    $('boton-ra').hidden = !si;
    $('ra-estado').textContent = si
      ? 'Apunta la cámara a una superficie horizontal, iluminada y con textura, y muévela despacio.'
      : 'Este dispositivo o navegador no ofrece realidad aumentada. Puedes examinar el modelo con el visor 3D' + (url ? ' o escanear el código QR con un móvil compatible.' : '.');
  }
  v.addEventListener('load', function () { v.updateComplete.then(function () { setTimeout(estadoRA, 150); }); });
  $('boton-ra').addEventListener('click', function () {
    $('ra-estado').textContent = 'Abriendo la realidad aumentada…';
    Promise.resolve(v.activateAR()).then(function () { setTimeout(estadoRA, 4000); }, function () { $('ra-estado').textContent = 'No se ha podido abrir la realidad aumentada. Continúa con el visor 3D.'; });
  });
  v.addEventListener('ar-status', function (ev) {
    if (ev.detail.status === 'failed') { $('boton-ra').hidden = !v.canActivateAR; $('ra-estado').textContent = 'No se ha podido iniciar la realidad aumentada. Revisa el permiso de la cámara o continúa con el visor 3D.'; }
    if (ev.detail.status === 'not-presenting') estadoRA();
  });

  // Mandos --------------------------------------------------------
  function camara(orbita, centrar) {
    v.cameraOrbit = v.getCameraOrbit().toString(); // fija el valor actual para que el siguiente siempre se aplique
    if (centrar) { v.cameraTarget = v.getCameraTarget().toString(); v.fieldOfView = v.getFieldOfView() + 'deg'; }
    v.updateComplete.then(function () {
      v.resetTurntableRotation(0); v.cameraOrbit = orbita;
      if (centrar) { v.cameraTarget = 'auto auto auto'; v.fieldOfView = 'auto'; }
    });
  }
  escena.querySelectorAll('[data-vista]').forEach(function (b) { b.onclick = function () { camara(b.dataset.vista, false); }; });
  $('centrar').onclick = function () { camara(inicial, true); };
  $('acercar').onclick = function () { v.zoom(5); };
  $('alejar').onclick = function () { v.zoom(-5); };
  $('girar').onclick = function () { v.autoRotate = !v.autoRotate; this.setAttribute('aria-pressed', v.autoRotate); };

  var b = $('completa');
  function esCompleta() { return document.fullscreenElement === escena || escena.classList.contains('completa'); }
  function pinta() { b.textContent = esCompleta() ? 'Salir de pantalla completa' : 'Pantalla completa'; v.setAttribute('touch-action', esCompleta() ? 'none' : 'pan-y'); document.body.style.overflow = esCompleta() ? 'hidden' : ''; }
  function propia(si) { escena.classList.toggle('completa', si); pinta(); }
  b.onclick = function () {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (escena.classList.contains('completa')) return propia(false);
    if (escena.requestFullscreen) escena.requestFullscreen().catch(function () { propia(true); }); else propia(true); // iPhone
  };
  document.addEventListener('fullscreenchange', pinta);
  document.addEventListener('keydown', function (k) { if (k.key === 'Escape' && escena.classList.contains('completa')) propia(false); });
})();
