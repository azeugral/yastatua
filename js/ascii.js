/* Hero yastatua: a tattoo nasce de caracteres ASCII (# + - .), vira pixel e depois pele.
   Ciclo por peça: forma 1,25 s · fica 2,7 s · volta a caractere 0,6 s · troca 0,55 s. */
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
  var INTRO = .45, RES = 1.25, HOLD = 2.7, BACK = .6, MORPH = .55, C = RES + HOLD + BACK + MORPH;
  window.__CICLO = C; window.__N = PECAS.length;

  function legenda(i) { if (cap) cap.textContent = '✶ ' + PECAS[i][1] + ' ✶'; }

  /* celular: MP4 gravado do mesmo shader */
  if (cel && !REC && vid) {
    vid.src = 'img/hero/ascii.mp4'; vid.hidden = false;
    var p = vid.play();
    var tick = function () { if (!vid.paused) legenda(Math.floor(vid.currentTime / C) % PECAS.length); requestAnimationFrame(tick); };
    if (p && p.then) p.then(function () { cv.hidden = true; est.classList.add('fora'); tick(); }).catch(function () { vid.hidden = true; gl0(); });
    else { cv.hidden = true; tick(); }
    return;
  }
  gl0();

  function gl0() {
    var gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: REC });
    if (!gl) { legenda(0); return; }
    var VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}';
    var FS = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;' +
      'uniform sampler2D A,B,G;uniform vec2 grid;uniform float r,m,scr,intro,t,lod;' +
      'const vec3 BG=vec3(.114,.071,.149),CR=vec3(.937,.902,.827),RS=vec3(.949,.702,.776);' +
      'float h(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}' +
      'float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}' +
      'void main(){vec2 g=v*grid;vec2 cell=floor(g);vec2 cu=fract(g);vec2 ce=(cell+.5)/grid;' +
      'float hh=h(cell);' +
      'float mc=smoothstep(hh*.7,hh*.7+.3,m);' +
      'float c0=lum(textureLod(A,ce,lod).rgb),b0=lum(textureLod(A,ce,lod+1.6).rgb);' +
      'float c1=lum(textureLod(B,ce,lod).rgb),b1=lum(textureLod(B,ce,lod+1.6).rgb);' +
      'float d0=clamp(smoothstep(.1,.8,c0)-clamp((b0-c0)*5.,0.,1.)*.7,0.,1.);' +
      'float d1=clamp(smoothstep(.1,.8,c1)-clamp((b1-c1)*5.,0.,1.)*.7,0.,1.);' +
      'float dn=mix(d0,d1,mc);' +
      'float gi=floor(dn*6.99);' +
      'float sw=step(h(cell+floor(t*16.)),scr);gi=mix(gi,floor(h(cell*1.7+floor(t*16.))*7.),sw);' +
      'float gl=texture(G,vec2((gi+clamp(cu.x,.02,.98))/8.,clamp(cu.y,.02,.98))).r;' +
      'float on=smoothstep(hh*.8,hh*.8+.2,intro);' +
      'vec3 ink=mix(CR,RS,step(.86,h(cell+3.1))*.85);' +
      'vec3 asc=mix(BG,ink,gl*on*(.5+.5*max(dn,sw)));' +
      'float dc=length(ce-.5)/.71;float ord=.62*hh+.38*dc;' +
      'float pc=clamp((r*1.55-ord)/.55,0.,1.);' +
      'vec3 mos=textureLod(A,ce,lod-.3).rgb;vec3 sh=texture(A,v).rgb;' +
      'vec3 col=pc<.5?mix(asc,mos,smoothstep(0.,.5,pc)):mix(mos,sh,smoothstep(.5,1.,pc));' +
      'o=vec4(col,1);}';
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['A', 'B', 'G', 'grid', 'r', 'm', 'scr', 'intro', 't', 'lod'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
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
    /* atlas de glifos no tamanho exato da célula (nítido, sem mipmap) */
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
    var texs = [], prontas = 0, tG;
    function dpr() { return Math.min(devicePixelRatio || 1, 2); }
    function tam() {
      var w = cv.clientWidth, h = cv.clientHeight, k = dpr();
      cv.width = Math.round(w * k); cv.height = Math.round(h * k); gl.viewport(0, 0, cv.width, cv.height);
      var cols = w < 420 ? 24 : 30; gl.uniform2f(U.grid, cols, Math.round(cols * h / w)); gl.uniform1f(U.lod, Math.log2(1080 / cols)); tG = atlas(cv.width / cols);
    }
    addEventListener('resize', tam);

    function estado(t) {
      var s = { i0: 0, i1: 1, r: 0, m: 0, scr: 0, intro: 1 };
      if (t < INTRO) { s.intro = t / INTRO; s.scr = 1 - t / INTRO; return s; }
      var t0 = t - INTRO, k = Math.floor(t0 / C), u = t0 - k * C, N = PECAS.length;
      s.i0 = k % N; s.i1 = (k + 1) % N;
      var e = function (x) { x = Math.min(1, Math.max(0, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
      if (u < RES) s.r = e(u / RES);
      else if (u < RES + HOLD) s.r = 1;
      else if (u < RES + HOLD + BACK) s.r = 1 - e((u - RES - HOLD) / BACK);
      else { var q = e((u - RES - HOLD - BACK) / MORPH); s.m = q; s.scr = Math.sin(Math.PI * q) * .45; }
      return s;
    }
    var ult = -1;
    function desenha(t) {
      var s = estado(t);
      if (!texs[s.i0] || !texs[s.i1]) { s = { i0: 0, i1: 0, r: Math.min(1, Math.max(0, (t - INTRO) / RES)), m: 0, scr: 0, intro: Math.min(1, t / INTRO) }; }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texs[s.i0]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texs[s.i1]);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tG);
      gl.uniform1f(U.r, s.r); gl.uniform1f(U.m, s.m); gl.uniform1f(U.scr, s.scr); gl.uniform1f(U.intro, s.intro); gl.uniform1f(U.t, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      var li = s.m > .5 ? s.i1 : s.i0; if (li !== ult) { ult = li; legenda(li); }
    }
    window.__quadro = function (t) { desenha(t); };

    function carrega(i, cb) { var im = new Image(); im.decoding = 'async'; im.onload = function () { texs[i] = tex(im); prontas++; cb && cb(); }; im.src = PECAS[i][0]; }
    var fonte = Promise.resolve();
    fonte.catch(function () {}).then(function () {
      tam();
      carrega(0, function () {
        for (var i = 1; i < PECAS.length; i++) carrega(i);
        est.classList.add('fora');
        if (REC) { window.__pronto = true; return; }
        if (reduz) { desenha(INTRO + RES + .1); return; }
        var t0 = performance.now(), vis = true;
        new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(folha);
        (function loop(n) { if (vis && !d.hidden) desenha((n - t0) / 1000); requestAnimationFrame(loop); })(t0);
      });
    });
  }
})();
