(function () {
  'use strict';
  var L = window.Lab;
  if (!L.configurado) return L.sinConfig();
  var lista = document.getElementById('fichas'), vacio = document.getElementById('pedestal').innerHTML;
  L.especimenes.forEach(function (e) {
    var vitrina = L.el('div', { class: 'vitrina' });
    vitrina.innerHTML = vacio;
    var nota = L.el('span', { textContent: '' });
    vitrina.append(nota);
    lista.append(L.el('li', {}, L.el('a', { class: 'tarjeta', href: 'especimen.html?id=' + e.id }, [
      vitrina,
      L.el('div', { class: 'texto' }, [
        L.el('h2', { innerHTML: L.rico(e.nombreComun || e.id) }),
        L.el('span', { class: 'cientifico', textContent: e.nombreCientifico || '' }),
        L.el('span', { class: 'pie' }, [
          L.el('span', { textContent: e.tipo === 'fósil' ? 'Fósil' : e.tipo === 'actual' ? 'Especie actual' : '' }),
          L.el('span', { class: 'ir', textContent: 'Examinar' })])])])));
    L.existe(e.modelo).then(function (m) {
      if (!m) { nota.textContent = 'Modelo real pendiente'; return; }
      return L.existe(e.imagen).then(function (i) {
        if (i) vitrina.replaceChildren(L.el('img', { src: e.imagen, alt: '' }));
      });
    });
  });
})();
