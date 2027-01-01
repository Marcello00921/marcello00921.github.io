/* O campo: 1.000 partes, cada uma com 0,1% do território. As quantidades vêm dos dados; as posições são sorteadas
   uma vez por município (sempre iguais para o mesmo código), só para dar vida ao desenho.
   Não é um mapa: a água sai em gotas soltas para ninguém ler um rio onde não há. */
(function () {
  'use strict';
  const PARTES = 1000, SOLO = 0, VELHA = 1, NOVA = 2, TOCO = 3, CIDADE = 4, AGUA = 5;
  const COR = {
    velha: ['#0e6b47', '#0a5638', '#2f8a63'], nova: ['#1fb39a', '#148c78', '#6fd8c4'],
    solo: '#f2d9bd', caiu: '#e07a1f', cidade: '#8d97a0', agua: '#7fb4dc'
  };

  /* Sorteio com semente: o mesmo município sai sempre igual. */
  function sorteio(s) {
    return () => {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* Estado de cada parte em cada ano, de `de` a 2025. */
  function simula(d, de, semente, cols) {
    const lin = PARTES / cols, r = sorteio(semente), q = v => Math.round(v / d.a * PARTES);
    const ondas = Array.from({ length: 5 }, () => [r() * .5 + .12, r() * .5 + .12, r() * 6.3, r() * .6 + .4]);
    const col = i => i % cols, li = i => Math.floor(i / cols);
    const indices = Array.from({ length: PARTES }, (_, i) => i);
    const relevo = indices.map(i => ondas.reduce((s, o) => s + Math.sin(col(i) * o[0] + o[2]) * Math.cos(li(i) * o[1] + o[2] * 2) * o[3], 0) + r() * .7);
    const broto = relevo.map(v => v * .35 + r() * 1.6);
    const cx = cols * (.3 + r() * .4), cy = lin * (.3 + r() * .4), gotas = indices.map(() => r());
    const centro = i => Math.hypot(col(i) - cx, li(i) - cy) + relevo[i] * .25;
    const ordena = (k, s) => indices.slice().sort((a, b) => s * (k(a) - k(b)));

    const e = new Uint8Array(PARTES);
    const oAgua = ordena(i => gotas[i], 1), oCidade = ordena(centro, 1), oVelha = ordena(i => relevo[i], -1), oNova = ordena(i => broto[i], -1);

    const b = Math.max(de, 1986);
    const quanto = y => {
      const jovem = y >= b ? d.j[b - 1986][y - b] : 0;      // voltou de b em diante e está de pé no ano y
      return { agua: q(d.w[y - 1985]), cidade: q(d.u[y - 1985]), nova: q(jovem), velha: q(Math.max(0, d.n[y - 1985] - jovem)) };
    };
    const conta = k => { let n = 0; for (const x of e) if (x === k) n++; return n; };
    const ajusta = (k, alvo, ordem, vira) => {
      let dif = alvo - conta(k);
      for (const i of ordem) { if (dif <= 0) break; if (e[i] === SOLO || e[i] === TOCO) { e[i] = k; dif--; } }
      for (let t = ordem.length - 1; t >= 0 && dif < 0; t--) if (e[ordem[t]] === k) { e[ordem[t]] = vira; dif++; }
    };

    const anos = [];
    for (let y = de; y <= 2025; y++) {
      const c = quanto(y);
      if (y > de) {                                          // primeiro cai, depois ocupa
        ajusta(VELHA, Math.min(c.velha, conta(VELHA)), oVelha, TOCO);
        ajusta(NOVA, Math.min(c.nova, conta(NOVA)), oNova, TOCO);
      }
      ajusta(AGUA, c.agua, oAgua, SOLO);
      ajusta(CIDADE, c.cidade, oCidade, SOLO);
      ajusta(VELHA, c.velha, oVelha, TOCO);
      ajusta(NOVA, c.nova, oNova, TOCO);
      anos.push(e.slice());
    }
    return anos;
  }

  /* Copas vistas de cima, desenhadas uma vez em seis formas. */
  function copas(t, cor, r) {
    return Array.from({ length: 6 }, () => {
      const c = document.createElement('canvas');
      c.width = c.height = Math.ceil(t * 1.5);
      const x = c.getContext('2d'), m = c.width / 2, R = t * .46;
      const bola = (px, py, raio, f) => { x.fillStyle = f; x.beginPath(); x.arc(px, py, raio, 0, 7); x.fill(); };
      const n = 7 + Math.floor(r() * 3);
      const galhos = Array.from({ length: n }, (_, i) => {
        const a = i / n * 6.283 + r() * .5, k = R * (.5 + r() * .16);
        return [m + Math.cos(a) * k, m + Math.sin(a) * k, R * (.4 + r() * .14)];
      });
      galhos.forEach(b => bola(b[0] + t * .05, b[1] + t * .07, b[2], 'rgba(70,40,15,.28)'));
      galhos.forEach(b => bola(b[0], b[1], b[2], cor[1]));
      bola(m, m, R * .62, cor[0]);
      galhos.forEach(b => bola(b[0] - t * .03, b[1] - t * .03, b[2] * .72, cor[0]));
      for (let i = 0; i < 4; i++) bola(m - R * .2 + (r() - .5) * R * .9, m - R * .25 + (r() - .5) * R * .8, R * (.1 + r() * .1), cor[2]);
      return c;
    });
  }

  function Campo(tela) {
    const x = tela.getContext('2d'), parado = matchMedia('(prefers-reduced-motion:reduce)');
    let anos = [], de = 1985, ano = 1985, cols = 25, t = 14, tx = 14, ty = 14, folga = 0, velhas = [], novas = [];
    let quando = null, antes = null, quadro = 0, dados = null, semente = 1;

    function mede() {
      const b = tela.getBoundingClientRect(), p = Math.min(devicePixelRatio || 1, 2);
      if (!b.width) return false;
      tela.width = Math.round(b.width * p); tela.height = Math.round(b.height * p);
      folga = 7 * p;
      const torto = c => { const l = (tela.width - 2 * folga) / c, a = (tela.height - 2 * folga) / (PARTES / c); return Math.max(l / a, a / l); };
      const novo = [20, 25, 40].reduce((m, c) => torto(c) < torto(m) ? c : m, 25), mudou = novo !== cols;
      cols = novo; tx = (tela.width - 2 * folga) / cols; ty = (tela.height - 2 * folga) / (PARTES / cols); t = Math.sqrt(tx * ty);
      const r = sorteio(7); velhas = copas(t, COR.velha, r); novas = copas(t, COR.nova, r);
      return mudou;
    }

    /* lugar de cada parte: linhas alternadas e um pequeno desvio fixo, como copas numa foto aérea */
    const desvio = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) - .5; };
    function parte(c, i, k, esc, ox, oy, ax, ay) {
      const l = Math.floor(i / cols), tt = Math.sqrt(ax * ay), bx = ox + (i % cols + .5) * ax, by = oy + (l + .5) * ay;
      const px = bx + (l % 2 ? .2 : -.2) * ax + desvio(i, 1) * ax * .34, py = by + desvio(i, 2) * ay * .34;
      if (k === VELHA || k === NOVA) {
        const s = tt * (1.56 + desvio(i, 3) * .34) * esc;
        c.drawImage((k === VELHA ? velhas : novas)[(i * 7 + l * 3) % 6], px - s / 2, py - s / 2, s, s);
      } else if (k === TOCO) {
        c.strokeStyle = COR.caiu; c.fillStyle = '#fbe6cf'; c.lineWidth = tt * .15;
        c.beginPath(); c.arc(px, py, tt * .24 * esc, 0, 7); c.fill(); c.stroke();
      } else if (k === CIDADE) {
        const s = tt * .76 * esc;
        c.fillStyle = COR.cidade; c.fillRect(bx - s / 2, by - s / 2, s, s);
        c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(bx - s / 2, by - s / 2, s, s / 2);
      } else if (k === AGUA) {
        const s = tt * .34 * esc;
        c.fillStyle = COR.agua; c.strokeStyle = COR.solo; c.lineWidth = tt * .14;
        c.beginPath(); c.moveTo(px, py - s * 1.45); c.bezierCurveTo(px + s * .5, py - s * .7, px + s, py - s * .25, px + s, py + s * .3);
        c.arc(px, py + s * .3, s, 0, Math.PI); c.bezierCurveTo(px - s, py - s * .25, px - s * .5, py - s * .7, px, py - s * 1.45); c.closePath(); c.stroke(); c.fill();
      }
    }

    const nivel = k => k === AGUA ? 2 : k === VELHA || k === NOVA ? 1 : 0;      // chão, copas, gotas

    function pinta(agora) {
      quadro = 0;
      const e = anos[ano - de]; if (!e) return;
      let vivo = false;
      x.fillStyle = COR.solo; x.fillRect(0, 0, tela.width, tela.height);
      for (let camada = 0; camada < 3; camada++) for (let i = 0; i < PARTES; i++) {
        const k = e[i]; if (nivel(k) !== camada) continue;
        const p = quando ? Math.min(1, Math.max(0, (agora - quando[i]) / 420)) : 1;
        if (p < 1) {
          vivo = true;
          if (antes[i] === VELHA || antes[i] === NOVA) parte(x, i, antes[i], 1 - p, folga, folga, tx, ty);
        }
        parte(x, i, k, p < 1 ? Math.max(0, 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2) : 1, folga, folga, tx, ty);
      }
      if (vivo) quadro = requestAnimationFrame(pinta);
    }
    const pede = () => { if (!quadro) quadro = requestAnimationFrame(pinta); };

    const api = {
      carrega(d, nasc, s) {
        dados = d; de = nasc; semente = s; mede(); anos = simula(d, de, s, cols); ano = de; quando = antes = null; pede();
      },
      vai(y, suave) {
        y = Math.max(de, Math.min(2025, y));
        const a = anos[ano - de], b = anos[y - de]; if (!b) return;
        if (suave && !parado.matches) {
          const t0 = performance.now();
          quando = quando || new Float64Array(PARTES).fill(-1e9); antes = antes || a.slice();
          for (let i = 0; i < PARTES; i++) if (a[i] !== b[i]) { antes[i] = a[i]; quando[i] = t0 + (i * 37 % 120); }
        } else quando = antes = null;
        ano = y; pede();
      },
      /* quantas partes de cada tipo há no ano: [solo, velha, nova, toco, cidade, água] */
      conta(y) { const n = [0, 0, 0, 0, 0, 0]; for (const k of anos[y - de]) n[k]++; return n; },
      /* o mesmo desenho, em 2025, em outra tela: serve à imagem de compartilhar */
      copia(c, X, Y, L, A, larga) {
        const guarda = cols; if (larga && cols !== 40) { cols = 40; anos = simula(dados, de, semente, 40); }
        const ax = L / cols, ay = A / (PARTES / cols), e = anos[anos.length - 1];
        for (let f = 0; f < 3; f++) for (let i = 0; i < PARTES; i++) if (nivel(e[i]) === f) parte(c, i, e[i], 1, X, Y, ax, ay);
        if (cols !== guarda) { cols = guarda; anos = simula(dados, de, semente, cols); }
      },
      refaz() { if (!dados) return; if (mede()) anos = simula(dados, de, semente, cols); quando = antes = null; pede(); }
    };
    let espera;
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(api.refaz, 80); }).observe(tela);
    return api;
  }
  window.Campo = Campo;
})();
