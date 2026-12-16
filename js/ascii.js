/* Hero yastatua: a tattoo se materializa a partir de caracteres ASCII (. : - + = #).
   Uma onda suave sai do centro: o caractere dá lugar à foto, que entra em foco sem saltos.
   Ciclo por peça (5,6 s): forma 1,6 · fica 2,4 · volta 1,1 · os caracteres viram a próxima 0,9. */
(function () {
  var d = document, folha = d.getElementById('folha'); if (!folha) return;
  var cv = d.getElementById('fGl'), vid = d.getElementById('fVideo'), est = d.getElementById('fEst'), cap = d.getElementById('fCap');
  var PECAS = [
    ['img/hero/h1.webp', 'peônia em freehand'],
    ['img/hero/h2.webp', 'noiva cadáver'],
    ['img/hero/h3.webp', 'vitral gótico'],
    ['img/hero/h4.webp', 'pinhead'],
    ['img/hero/h5.webp', 'onça com peônias'],
    ['img/hero/h6.webp', 'mei, a gatinha']
  ];
  var REC = /[?&]rec=1/.test(location.search);
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cel = matchMedia('(max-width: 760px)').matches;
  var OFF = .5, ON = .8, C = 5.6, RES = 1.6, HOLD_FIM = 4.0, BACK = 1.1, M0 = 4.7, MD = .9;
  window.__CICLO = C; window.__N = PECAS.length; window.__OFF = OFF;

  var capAt = -1, capT;
  function legenda(i) {
    if (!cap || i === capAt) return;
    var prim = capAt < 0; capAt = i;
    if (prim) { cap.textContent = '✶ ' + PECAS[i][1] + ' ✶'; return; }
    cap.classList.add('troca'); clearTimeout(capT);
    capT = setTimeout(function () { cap.textContent = '✶ ' + PECAS[i][1] + ' ✶'; cap.classList.remove('troca'); }, 280);
  }

  /* celular: MP4 gravado do mesmo shader (começa já em caracteres e fecha o laço sem corte) */
  if (cel && !REC && vid) {
    vid.src = 'img/hero/ascii.mp4'; vid.hidden = false;
    var p = vid.play();
    var tick = function () { if (!vid.paused) legenda(Math.floor((vid.currentTime + .4) / C) % PECAS.length); requestAnimationFrame(tick); };
    if (p && p.then) p.then(function () { cv.hidden = true; est.classList.add('fora'); legenda(0); tick(); }).catch(function () { vid.hidden = true; gl0(); });
    else { cv.hidden = true; tick(); }
    return;
  }
  gl0();

  function gl0() {
    var gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: REC });
    if (!gl) { legenda(0); return; }
    var VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}';
    var FS = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;' +
      'uniform sampler2D A,B,G;uniform vec2 grid,cov;uniform float r,m,on,lod;' +
      'const vec3 BG=vec3(.114,.071,.149),CR=vec3(.937,.902,.827),RS=vec3(.949,.702,.776);' +
      'float h(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}' +
      'float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}' +
      'float dens(sampler2D S,vec2 u){float c=lum(textureLod(S,u,lod).rgb),b=lum(textureLod(S,u,lod+1.6).rgb);' +
      'return clamp(smoothstep(.1,.8,c)-clamp((b-c)*5.,0.,1.)*.7,0.,1.);}' +
      'float onda(float o,float x){return smoothstep(o*.58,o*.58+.42,x);}' +
      'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' +
      'void main(){vec2 u=(v-.5)*cov+.5;vec2 g=v*grid;vec2 cell=floor(g);vec2 cu=fract(g);' +
      'vec2 ce=((cell+.5)/grid-.5)*cov+.5;' +
      'vec2 q=(cell+.5)/grid-.5;float ord=clamp(length(q*vec2(1.,1.25))/.72,0.,1.)*.82+h(cell)*.18;' +
      'float dn=mix(dens(A,ce),dens(B,ce),onda(ord,m));' +
      'float gi=floor(dn*6.99);' +
      'float gl=texture(G,vec2((gi+clamp(cu.x,.02,.98))/8.,clamp(cu.y,.02,.98))).r;' +
      'vec3 ink=mix(RS*.9,CR,smoothstep(.25,.85,dn));' +
      'vec3 asc=mix(BG,ink,gl*onda(ord,on)*(.38+.62*dn));' +
      'float op=clamp(length((v-.5)*vec2(1.,1.25))/.72,0.,1.)*.8+vn(v*grid/3.5)*.2;float pc=onda(op,r);' +
      'vec3 ph=textureLod(A,u,(1.-pc)*(lod+.5)).rgb;' +
      'o=vec4(mix(asc,ph,pc*pc*(3.-2.*pc)),1);}';
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['A', 'B', 'G', 'grid', 'cov', 'r', 'm', 'on', 'lod'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.G, 2);

    function tex(src) {
      var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return x;
    }
    var tG = null;
    /* glifos em bitmap 5x7 próprios, no tamanho exato da célula (nítidos em qualquer aparelho) */
    function atlas(S) {
      S = Math.max(8, Math.round(S));
      var c = d.createElement('canvas'); c.width = S * 8; c.height = S; var x = c.getContext('2d');
      x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff';
      var B = {' ': [], '.': ['', '', '', '', '', '..#..', ''], ':': ['', '..#..', '', '', '', '..#..', ''],
        '-': ['', '', '', '.###.', '', '', ''], '+': ['', '..#..', '..#..', '#####', '..#..', '..#..', ''],
        '=': ['', '', '#####', '', '#####', '', ''], '#': ['.#.#.', '#####', '.#.#.', '.#.#.', '#####', '.#.#.', ''],
        '*': ['', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '']};
      var u = Math.max(1, Math.floor(S / 8)), ox = Math.floor((S - 5 * u) / 2), oy = Math.floor((S - 7 * u) / 2);
      [' ', '.', ':', '-', '+', '=', '#', '*'].forEach(function (ch, i) {
        B[ch].forEach(function (row, y) { for (var k = 0; k < row.length; k++) if (row[k] === '#') x.fillRect(i * S + ox + k * u, oy + y * u, u, u); });
      });
      if (tG) gl.deleteTexture(tG);
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    var texs = [];
    function tam() {
      var w = cv.clientWidth, h = cv.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
      if (!w || !h) return;
      cv.width = Math.round(w * k); cv.height = Math.round(h * k); gl.viewport(0, 0, cv.width, cv.height);
      var cols = w < 420 ? 24 : 30, a = w / h, ta = .8;
      gl.uniform2f(U.grid, cols, cols * h / w);
      gl.uniform2f(U.cov, a > ta ? 1 : a / ta, a > ta ? ta / a : 1);
      gl.uniform1f(U.lod, Math.log2(1080 / cols));
      tG = atlas(cv.width / cols);
    }
    addEventListener('resize', tam); addEventListener('xadrez', tam);

    function e(x) { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (6 * x - 15) + 10); }
    function estado(t) {
      var s = { i0: 0, i1: 1, r: 0, m: 0, on: e(t / ON) }, t0 = t - OFF, N = PECAS.length;
      if (t0 < 0) return s;
      var k = Math.floor(t0 / C), u = t0 - k * C;
      s.i0 = k % N; s.i1 = (k + 1) % N;
      s.r = u < RES ? e(u / RES) : (u < HOLD_FIM ? 1 : 1 - e((u - HOLD_FIM) / BACK));
      s.m = e((u - M0) / MD);
      return s;
    }
    function desenha(t) {
      var s = estado(t);
      if (!texs[s.i0] || !texs[s.i1]) { s.i0 = s.i1 = 0; s.m = 0; if (t - OFF > RES) s.r = 1; }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texs[s.i0]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texs[s.i1]);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tG);
      gl.uniform1f(U.r, s.r); gl.uniform1f(U.m, s.m); gl.uniform1f(U.on, s.on);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      legenda(s.m > .5 ? s.i1 : s.i0);
    }
    window.__quadro = function (t) { desenha(t); };

    function carrega(i, cb) { var im = new Image(); im.decoding = 'async'; im.onload = function () { texs[i] = tex(im); cb && cb(); }; im.src = PECAS[i][0]; }
    tam();
    carrega(0, function () {
      for (var i = 1; i < PECAS.length; i++) carrega(i);
      est.classList.add('fora');
      if (REC) { window.__pronto = true; return; }
      if (reduz) { desenha(OFF + RES + .1); return; }
      var t0 = performance.now(), vis = true;
      new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(folha);
      (function loop(n) { if (vis && !d.hidden) desenha((n - t0) / 1000); requestAnimationFrame(loop); })(t0);
    });
  }
})();
