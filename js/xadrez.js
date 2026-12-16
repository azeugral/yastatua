/* Moldura xadrez sempre com quadrados inteiros: nº ímpar de casas por lado,
   os 4 cantos na mesma cor (creme). Usada no hero, no Tattoo em Dobro e no portfólio. */
(function () {
  var d = document;
  function impar(x, f) { var n = f(x); if (n % 2 === 0) n += (f === Math.ceil ? 1 : -1); return Math.max(3, n); }
  function perto(x) { var n = Math.round(x); return n % 2 ? n : (x > n ? n + 1 : n - 1); }

  /* hero: cabe na caixa que o CSS dá, proporção ~4:5 */
  function hero() {
    var el = d.getElementById('folha'); if (!el) return;
    el.style.width = el.style.height = ''; el.classList.remove('xd-ok');
    var r = el.getBoundingClientRect(), q = innerWidth <= 760 ? 12 : 18;
    var n = impar(r.width / q, Math.floor), m = perto(n * 1.25);
    if (m * q > r.height + .5 && innerWidth > 760) { m = impar(r.height / q, Math.floor); n = perto(m * .8); }
    el.style.setProperty('--q', q + 'px');
    el.style.width = n * q + 'px'; el.style.height = m * q + 'px'; el.classList.add('xd-ok');
  }
  /* bloco de altura livre (Tattoo em Dobro) */
  function bloco(el) {
    el.style.width = el.style.height = '';
    var q = innerWidth <= 760 ? 14 : 22;
    el.style.setProperty('--q', q + 'px');
    var n = impar(el.getBoundingClientRect().width / q, Math.floor);
    el.style.width = n * q + 'px';
    var m = impar(el.getBoundingClientRect().height / q, Math.ceil);
    el.style.height = m * q + 'px';
  }
  /* portfólio: casas fracionárias para fechar exato na largura da célula */
  function grade() {
    var g = d.getElementById('grade'); if (!g) return;
    var w = g.clientWidth, cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
    var gap = parseFloat(getComputedStyle(g).columnGap) || 0, cw = (w - gap * (cols - 1)) / cols;
    var alvo = innerWidth <= 760 ? 4.5 : 6, n = perto(cw / alvo), q = cw / n, m = perto(cw * 1.25 / q);
    g.style.setProperty('--q', q + 'px'); g.style.setProperty('--ih', m * q + 'px');
  }
  function tudo() { hero(); d.querySelectorAll('.dobro').forEach(bloco); grade(); }
  window.__xadrez = tudo;
  tudo();
  var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { tudo(); dispatchEvent(new Event('xadrez')); }, 60); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { tudo(); dispatchEvent(new Event('xadrez')); });
})();
