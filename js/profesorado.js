(function () {
  'use strict';
  var L = window.Lab, $ = function (id) { return document.getElementById(id); };
  if (!L.configurado) return L.sinConfig();
  if (L.local) $('aviso-local').hidden = false;
  L.problemas.forEach(function (p) { $('problemas').append(L.el('p', { class: 'aviso', textContent: p })); });

  L.visorLocal();

  // 1. Estado de la colección
  L.especimenes.forEach(function (e) {
    var faltan = [['nombreComun', 'nombre común'], ['nombreCientifico', 'nombre científico'], ['procedencia', 'procedencia'], ['autoria', 'autoría'], ['institucion', 'institución'], ['licencia', 'licencia'], ['repositorio', 'repositorio'], ['pregunta', 'pregunta']]
      .filter(function (c) { return !e[c[0]]; }).map(function (c) { return c[1]; });
    var glb = L.el('td', { textContent: 'Comprobando…' }), usdz = L.el('td', { textContent: 'Comprobando…' });
    $('estado-filas').append(L.el('tr', {}, [
      L.el('td', {}, L.el('a', { href: 'especimen.html?id=' + e.id, innerHTML: L.rico(e.nombreComun || e.id) })), glb, usdz,
      L.el('td', { textContent: faltan.length ? 'Falta: ' + faltan.join(', ') : 'Completos', class: faltan.length ? 'pendiente' : '' }),
      L.el('td', { textContent: e.datosRevisados === true ? 'Sí' : 'No', class: e.datosRevisados === true ? '' : 'pendiente' })]));
    L.existe(e.modelo).then(function (m) {
      glb.className = m ? '' : 'pendiente';
      glb.textContent = m ? 'Instalado' + (m.bytes ? ' (' + L.megas(m.bytes) + ')' : '') + (m.bytes > 15e6 ? '. Pesado para móviles' : '') : 'Falta ' + (e.modelo || 'indicar el archivo');
    });
    L.existe(e.modeloIOS).then(function (m) { usdz.textContent = m ? 'Instalado' + (m.bytes ? ' (' + L.megas(m.bytes) + ')' : '') : 'Se genera en el dispositivo'; });
  });

  // 2. Códigos QR
  if (L.base()) L.especimenes.forEach(function (e) {
    var c = L.el('div'); c.innerHTML = L.qrSvg(L.url(e));
    $('lista-qr').append(L.el('figure', {}, [c, L.el('figcaption', {}, [L.el('strong', { innerHTML: L.rico(e.nombreComun || e.id) }), L.el('span', { class: 'cientifico', textContent: e.nombreCientifico || '' })]),
      L.el('p', { class: 'no-imprimir', style: 'margin:10px 0 0' }, L.el('button', { class: 'boton claro', type: 'button', textContent: 'Descargar PNG', ariaLabel: 'Descargar PNG del QR de ' + L.plano(e.nombreComun), onclick: function () { L.qrDescargarPng(e); } }))]));
  }); else { $('qr-no').hidden = false; $('imprimir').disabled = true; }
  $('imprimir').onclick = function () { document.body.classList.add('solo-qr'); window.print(); document.body.classList.remove('solo-qr'); };

  // 3. Preparar un modelo (todo ocurre en este navegador, nada se envía)
  var T = window.GLTFTools, original = null, resultado = null, giro = [0, 0, 0, 1], visor = $('taller-visor');
  L.especimenes.forEach(function (e) { $('destino').append(L.el('option', { value: e.id, textContent: L.plano(e.nombreComun || e.id) })); });
  function di(t, mal) { $('taller-estado').textContent = t; $('taller-estado').className = mal ? 'pendiente' : ''; }
  function mult(a, b) { return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1], a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0], a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3], a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]; }
  function triangulos(doc) { var n = 0; doc.getRoot().listMeshes().forEach(function (m) { m.listPrimitives().forEach(function (p) { if (p.getMode() === 4) n += (p.getIndices() || p.getAttribute('POSITION')).getCount() / 3; }); }); return Math.round(n); }
  var io = null;
  async function lector() {
    if (io) return io;
    await new Promise(function (ok, no) { document.head.append(L.el('script', { src: 'js/vendor/draco/draco_wasm_wrapper.js', onload: ok, onerror: no })); });
    var bin = await (await fetch('js/vendor/draco/draco_decoder.wasm')).arrayBuffer();
    // El módulo de Draco se envuelve en un objeto porque no se puede devolver directamente en una promesa
    var draco = await new Promise(function (ok) { window.DracoDecoderModule({ wasmBinary: bin, onModuleLoaded: function (m) { ok({ m: m }); } }); });
    await T.MeshoptDecoder.ready; await T.MeshoptSimplifier.ready;
    return io = new T.WebIO().registerExtensions(T.ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': draco.m, 'meshopt.decoder': T.MeshoptDecoder });
  }
  var pausa = function () { return new Promise(function (r) { setTimeout(r, 40); }); };

  $('archivo').onchange = async function () {
    var f = this.files[0]; if (!f) return;
    original = resultado = null; giro = [0, 0, 0, 1]; botones(false);
    var datos = new Uint8Array(await f.arrayBuffer());
    if (String.fromCharCode.apply(null, datos.slice(0, 4)) !== 'glTF') return di('Este archivo no es un GLB. En la página del repositorio elige el formato GLB.', true);
    original = datos; await procesar();
  };
  document.querySelectorAll('[data-giro]').forEach(function (b) { b.onclick = function () {
    if (!original) return di('Elige primero un archivo GLB.', true);
    var r = Math.SQRT1_2, q = { x: [r, 0, 0, r], y: [0, r, 0, r], z: [0, 0, r, r] }[b.dataset.giro];
    giro = mult(q, giro); procesar();
  }; });
  $('taller-form').onsubmit = function (ev) { ev.preventDefault(); if (original) procesar(); else di('Elige primero un archivo GLB.', true); };
  function botones(si) { ['bajar-glb', 'bajar-usdz', 'bajar-img'].forEach(function (i) { $(i).disabled = !si; }); }

  var ocupado = false;
  async function procesar() {
    if (ocupado) return; ocupado = true; botones(false); di('Preparando el modelo. Los archivos grandes pueden tardar un minuto…');
    await pausa();
    try {
      var lec = await lector(), doc = await lec.readBinary(original), raiz = doc.getRoot(), antes = triangulos(doc);
      // El resultado se guarda sin compresión especial, para la máxima compatibilidad en RA
      raiz.listExtensionsUsed().forEach(function (x) { if (/draco|meshopt/i.test(x.extensionName)) x.dispose(); });
      if (raiz.listExtensionsUsed().some(function (x) { return /SpecularGlossiness/i.test(x.extensionName); })) await doc.transform(T.metalRough());
      // Algunos archivos de Sketchfab traen un color de vértices totalmente negro que taparía el modelo
      var conColor = false;
      raiz.listMeshes().forEach(function (m) { m.listPrimitives().forEach(function (p) {
        var c = p.getAttribute('COLOR_0'); if (!c) return;
        if (Math.max.apply(null, c.getMaxNormalized([]).slice(0, 3)) <= 0) p.setAttribute('COLOR_0', null); else conColor = true;
      }); });
      var meta = +$('triangulos').value;
      if (meta && antes > meta) await doc.transform(T.weld(), T.simplify({ simplifier: T.MeshoptSimplifier, ratio: meta / antes, error: 0.01 }));
      var opaco = raiz.listMaterials().every(function (m) { return m.getAlphaMode() === 'OPAQUE'; });
      if (raiz.listTextures().length) await doc.transform(T.textureCompress(Object.assign({ resize: [2048, 2048], quality: 0.85 }, opaco ? { targetFormat: 'jpeg' } : {})));
      await doc.transform(T.prune({ keepAttributes: false }), T.dedup());
      // Orientación, tamaño real y apoyo sobre el suelo
      var escena = raiz.getDefaultScene() || raiz.listScenes()[0], gira = doc.createNode('orientacion').setRotation(giro), ajusta = doc.createNode('tamano-real');
      escena.listChildren().forEach(function (n) { gira.addChild(n); });
      ajusta.addChild(gira); escena.addChild(ajusta);
      var c = T.getBounds(escena), t = [0, 1, 2].map(function (i) { return c.max[i] - c.min[i]; }), mayor = Math.max.apply(null, t);
      if (!(mayor > 0) || !isFinite(mayor)) throw new Error('El archivo no contiene geometría visible.');
      var cm = parseFloat($('longitud').value.replace(',', '.')), k = cm > 0 ? cm / 100 / mayor : 1;
      ajusta.setScale([k, k, k]).setTranslation([-k * (c.min[0] + c.max[0]) / 2, -k * c.min[1], -k * (c.min[2] + c.max[2]) / 2]);
      resultado = await lec.writeBinary(doc);
      if (visor.src) URL.revokeObjectURL(visor.src);
      await new Promise(function (ok, no) {
        visor.addEventListener('load', ok, { once: true });
        visor.addEventListener('error', function () { no(new Error('El visor no ha podido abrir el resultado.')); }, { once: true });
        visor.src = URL.createObjectURL(new Blob([resultado], { type: 'model/gltf-binary' }));
      });
      var n = function (x) { return x.toLocaleString('es-ES', { maximumFractionDigits: 1 }); }, despues = triangulos(doc);
      di('Listo. Tamaño en RA: ' + t.map(function (x) { return n(x * k * 100); }).join(' × ') + ' cm (ancho × alto × fondo). ' +
        n(despues) + ' triángulos (antes, ' + n(antes) + '). Archivo: ' + L.megas(resultado.byteLength) + '.' +
        (cm > 0 ? '' : ' No has indicado la longitud real: comprueba que esas medidas sean correctas.') +
        (conColor ? ' El color está guardado en los vértices: en iPhone y iPad el modelo puede verse en RA sin color.' : '') +
        (resultado.byteLength > 25 * 1048576 ? ' Supera los 25 MB que admite la subida web de GitHub: elige menos triángulos.' : ''), resultado.byteLength > 25 * 1048576);
      botones(true);
    } catch (err) { console.error(err); di('No se ha podido preparar este archivo: ' + (err.message || err), true); }
    ocupado = false;
  }
  $('bajar-glb').onclick = function () { L.descargar(new Blob([resultado], { type: 'model/gltf-binary' }), $('destino').value + '.glb'); };
  $('bajar-usdz').onclick = async function () {
    di('Generando el archivo para iPhone y iPad…');
    try { var u = await visor.prepareUSDZ(), b = await (await fetch(u)).blob(); L.descargar(b, $('destino').value + '.usdz'); di('Archivo USDZ descargado (' + L.megas(b.size) + ').'); }
    catch (err) { di('No se ha podido generar el USDZ: ' + err.message, true); }
  };
  $('bajar-img').onclick = async function () { L.descargar(await visor.toBlob({ mimeType: 'image/png', idealAspect: false }).then(fondo), $('destino').value + '.jpg'); };
  async function fondo(b) {
    var i = await createImageBitmap(b), c = L.el('canvas', { width: 900, height: 600 }), x = c.getContext('2d'), k = Math.min(900 / i.width, 600 / i.height);
    x.fillStyle = '#0a6f7c'; x.fillRect(0, 0, 900, 600); x.drawImage(i, (900 - i.width * k) / 2, (600 - i.height * k) / 2, i.width * k, i.height * k);
    return new Promise(function (r) { c.toBlob(r, 'image/jpeg', .88); });
  }

  // 4. Comprobación de RA en este dispositivo
  (async function () {
    function linea(t, ok, d) { $('comprob').append(L.el('li', {}, [L.el('span', { textContent: t }), L.el('strong', { textContent: d || (ok ? 'Sí' : 'No'), class: ok ? '' : 'pendiente' })])); }
    linea('Conexión segura HTTPS', location.protocol === 'https:');
    var xr = false; try { xr = !!(navigator.xr && await navigator.xr.isSessionSupported('immersive-ar')); } catch (x) {}
    linea('RA dentro del navegador (WebXR)', xr);
    linea('Scene Viewer (Android con servicios de Google)', /android/i.test(navigator.userAgent) && !/firefox/i.test(navigator.userAgent), /android/i.test(navigator.userAgent) ? (/firefox/i.test(navigator.userAgent) ? 'No en Firefox: usa Chrome' : 'Posible: confirma con una prueba') : 'No');
    var a = document.createElement('a'); linea('AR Quick Look (iPhone y iPad)', !!(a.relList.supports && a.relList.supports('ar')));
  })();
})();
