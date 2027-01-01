(function () {
  'use strict';
  const $ = id => document.getElementById(id), N = 512, FIM = 2025, CAMPO_FUT = .714;
  /* último ano em que derrubada e volta têm todos os anos seguintes que a regra pede (documento de método, 2.2.6) */
  const CONFIRMADO = 2023, provV = y => y === 1986 || y > CONFIRMADO, provL = y => y === FIM;
  const PREC = { 'Amazônia': ['na Amazônia', '85,0%'], 'Caatinga': ['na Caatinga', '72,8%'], 'Cerrado': ['no Cerrado', '76,3%'], 'Mata Atlântica': ['na Mata Atlântica', '76,7%'], 'Pampa': ['no Pampa', '49,5%'], 'Pantanal': ['no Pantanal', '95,2%'] };
  const campo = Campo($('campo')); let lista = null, br = null, sel = null, at = null, relogio = 0, ano = 1985, visto = 1985;

  /* ---------- números em português ---------- */
  const f0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }), f1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  function ha(v, so) {
    let t, um = false, de = '';
    if (v >= 1e6) { const m = Math.round(v / 1e5) / 10; t = f1.format(m) + (m < 2 ? ' milhão' : ' milhões'); de = ' de'; }
    else if (v >= 1e4) t = f0.format(Math.round(v / 1e3)) === '1.000' ? '1 milhão' : f0.format(Math.round(v / 1e3)) + ' mil';
    else if (v >= 100) t = f0.format(Math.round(v / 10) * 10);
    else if (v >= 10) t = f0.format(v);
    else { t = f1.format(v); um = Math.round(v * 10) / 10 < 2; }
    return so ? t : t + de + (um ? ' hectare' : ' hectares');
  }
  const soma = (a, i) => a.slice(Math.max(0, i)).reduce((s, v) => s + v, 0);
  const caiu = (d, b) => soma(d.l, b - 1987), voltou = (d, b) => soma(d.c, b - 1986);
  const periodo = b => b >= FIM ? 'em ' + FIM : 'de ' + b + ' a ' + FIM;
  /* para quem nasceu antes de 1986: o ano da mata mais velha que o mapa data naquele município */
  const primeira = d => 1986 + Math.max(0, d.c.findIndex(v => v >= .05));
  const um = v => Math.round(v * 10) / 10 < 2;
  const cem = x => x < .005 ? 'menos de 1' : f0.format(Math.round(x * 100));
  const razao = (L, V) => L < 1 || V < .05 ? '' : 'Para cada 100 hectares derrubados, há ' + cem(V / L) + ' de mata nova, nem sempre no mesmo lugar.';
  const parte = (d, y) => { const v = 100 * d.n[y - 1985] / d.a; return (v > 0 && v < 1 ? f1.format(Math.max(.1, v)) : f0.format(v)) + '%'; };
  const anos = n => n + (n === 1 ? ' ano' : ' anos');
  const RIO = 3304557, noLugar = () => !at.g ? 'No Brasil' : at.g === RIO ? 'No Rio de Janeiro' : 'Em ' + sel.nome, doLugar = () => at.g === RIO ? 'do Rio de Janeiro' : 'de ' + sel.nome;
  const limpa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  /* ---------- dados ---------- */
  const pega = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
  const comLista = () => lista ? Promise.resolve(lista) : pega('lista.json').then(l => (lista = l.map(x => ({ g: x[0], nome: x[1], uf: x[2], bio: x[3], k: limpa(x[1]) }))));

  /* ---------- desenho do período ---------- */
  /* sozinho, o destaque do gráfico para no último ano confirmado; quem arrasta a régua ou toca nas barras vê qualquer ano */
  function mostraAno(y, suave, sozinho) {
    ano = y; campo.vai(y, suave); $('regua').value = y; $('anoAgora').textContent = y;
    const id = y - at.nasc; $('idadeAgora').textContent = at.g ? (id < 0 ? '' : id === 0 ? 'você nasceu' : 'você com ' + id + (id === 1 ? ' ano' : ' anos')) : '';
    marca(sozinho ? Math.min(y, Math.max(CONFIRMADO, at.de)) : y);
  }
  function para() { clearInterval(relogio); relogio = 0; $('playIcone').setAttribute('d', 'M7 4v16l13-8z'); $('play').setAttribute('aria-label', 'Repetir a animação'); }
  function toca() {
    para(); espera = false;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { mostraAno(FIM, false, true); return; }
    if (at.de === FIM) { mostraAno(FIM, false, true); return; }
    mostraAno(at.de, false, true); const passo = Math.max(150, Math.min(420, 7000 / (FIM - at.de)));
    $('playIcone').setAttribute('d', 'M6 4h4v16H6zM14 4h4v16h-4z'); $('play').setAttribute('aria-label', 'Parar');
    relogio = setInterval(() => { mostraAno(ano + 1, true, true); if (ano >= FIM) para(); }, passo);
  }

  function escreve() {
    const { d, nasc, de, g } = at, L = caiu(d, nasc), V = voltou(d, nasc), lugar = g ? sel.nome : 'Brasil', em = noLugar();
    const cedo = nasc < 1985, bL = Math.max(1987, nasc), bV = Math.max(1986, nasc);
    $('lugar').textContent = g ? lugar + ', ' + sel.uf : 'Brasil';
    $('tConta').textContent = em + ', ' + periodo(de); $('cedo').hidden = !(cedo && g);
    $('nCaiu').textContent = L < .05 ? 'Nada' : ha(L);
    $('xCaiu').textContent = L < .05 ? 'O satélite não registrou mata derrubada aqui ' + periodo(bL) + '.' : 'de mata ' + (um(L) ? 'derrubado ' : 'derrubados ') + periodo(bL) + '. É a área de ' + ha(L / CAMPO_FUT, true) + (L / CAMPO_FUT >= 1e6 ? ' de' : '') + (um(L / CAMPO_FUT) ? ' campo' : ' campos') + ' de futebol.';
    $('soma').hidden = L < .05; $('revL').hidden = L < .05; $('revV').hidden = V < .05; $('revV').textContent = nasc === FIM ? 'Inclui ano ainda em revisão (2025).' : 'Inclui anos ainda em revisão (2024 e 2025).';
    [['peIni', de], ['peFim', FIM]].forEach(([id, y]) => { const li = $(id); li.hidden = id === 'peIni' && de === FIM; li.children[0].textContent = y; li.querySelector('u').style.width = Math.min(100, 100 * d.n[y - 1985] / d.a) + '%'; li.children[2].textContent = parte(d, y); });
    const so = de === FIM; $('parIni').textContent = parte(d, de); $('parFim').textContent = parte(d, FIM); $('parIni').hidden = $('parSeta').hidden = parte(d, de) === parte(d, FIM); $('par').classList.toggle('sobe', d.n[40] > d.n[de - 1985]); $('xPar').textContent = 'do território com mata, em ' + (so ? '' : de + ' e em ') + FIM; $('porque').hidden = so || L < .05;
    $('nVoltou').textContent = V < .05 ? 'Nada' : ha(V);
    $('xVoltou').textContent = V < .05 ? 'O satélite não registrou mata nova de pé aqui.' : (um(V) ? 'voltou ' : 'voltaram ') + periodo(bV) + (um(V) ? ' e estava de pé em 2025.' : ' e estavam de pé em 2025.') + (!g || cedo ? '' : nasc < 1986 ? ' É mata mais nova que você.' : ' É mata da sua idade ou mais nova.');
    const rb = br ? voltou(br, nasc) / caiu(br, nasc) : 0, rz = razao(L, V);
    $('razao').textContent = rz && g && rb ? rz + ' No Brasil, no mesmo período, ' + cem(rb) + '.' : rz;
    const e = g && nasc < 1986 ? primeira(d) : Math.max(nasc, 1986), I = d.c[e - 1986];
    $('nIdade').textContent = I < .05 ? 'Nenhum hectare' : ha(I);
    /* sem mata do ano exato: diz qual é a mais próxima, entre as que voltaram depois */
    const px = I < .05 ? d.c.findIndex((v, i) => i > e - 1986 && v >= .05) : -1;
    $('xIdade').textContent = g && nasc < 1986
      ? (I < .05 ? 'de mata daqui voltou desde 1986 e segue de pé. ' : (um(I) ? 'voltou em ' : 'voltaram em ') + e + ', quando você tinha ' + anos(e - nasc) + ', e ' + (um(I) ? 'segue' : 'seguem') + ' de pé. É a mata mais velha daqui que o mapa consegue datar. ') + 'Em 1985, o primeiro ano mapeado, ' + parte(d, 1985) + ' ' + doLugar() + ' era mata; em 2025, ' + parte(d, FIM) + '.'
      : nasc >= 1986
      ? (I < .05 ? 'de mata daqui voltou em ' + nasc + ' e continua de pé.' + (px < 0 ? '' : ' A mata nova mais próxima da sua idade voltou em ' + (1986 + px) + ', quando você tinha ' + anos(1986 + px - nasc) + ': ' + ha(d.c[px]) + '.') : (um(I) ? 'voltou em ' : 'voltaram em ') + nasc + (nasc === FIM ? '. ' : um(I) ? ' e nunca mais foi derrubado. ' : ' e nunca mais foram derrubados. ') + 'É a mata da sua idade.' + (nasc > CONFIRMADO ? ' O MapBiomas ainda pode rever esse número.' : ''))
      : (I < .05 ? 'de mata daqui voltou em 1986 e continua de pé. Antes disso não há mapa para dar a idade.' : 'voltaram em 1986 e nunca mais foram derrubados. É a mata mais velha que o satélite consegue datar.');
    $('lgVelha').textContent = g && !cedo ? 'Mata mais velha que você' : 'Mata que já existia'; $('lgNova').textContent = !g || cedo ? 'Mata que voltou' : nasc < 1986 ? 'Mata mais nova que você' : 'Mata da sua idade ou mais nova';
    $('escala').textContent = 'Cada parte vale 0,1% do território: ' + ha(d.a / 1000) + '. Mata, cidade e água seguem os dados; o agrupamento é escolha de desenho. Os anéis não somam os hectares derrubados, que contam repetições.' + (V > .05 && campo.conta(FIM)[2] === 0 ? ' A mata que voltou é pouca demais para aparecer.' : '');
    const p = g && PREC[sel.bio]; $('erroBioma').textContent = p ? ', e ' + p[1] + ' ' + p[0] + ', bioma ' + doLugar() : '';
    document.querySelectorAll('#acertos tbody tr').forEach(tr => tr.classList.toggle('seu', !!g && tr.dataset.bio === sel.bio));
    $('campo').setAttribute('aria-label', 'Desenho do território em 1.000 partes. ' + em + ', ' + periodo(de) + ': ' + ha(L) + ' derrubados e ' + ha(V) + ' que voltaram.');
    $('tAnos').textContent = lugar + ', ano a ano'; const sB = soma(d.r, de - 1986), bar = V >= .05 && sB > V && ha(sB) !== ha(V); $('somaBarras').hidden = !bar; $('somaBarras').textContent = bar ? 'As barras de cima somam ' + ha(sB) + ', e ' + ha(V, true) + (um(V) ? ' estava' : ' estavam') + ' de pé em 2025. ' + (d.s ? 'Da diferença, ' + ha(d.s, true) + ' aparecem como derrubados de novo; o restante saiu do mapa sem entrar nessa conta.' : 'A diferença foi derrubada de novo ou saiu do mapa sem essa marca.') : ''; $('provisorio').textContent = 'Barras listradas: falta ano para confirmar. Na mata que voltou, 2024 e 2025 ainda não têm três anos seguidos de mata; na derrubada, falta a 2025 o ano seguinte. O MapBiomas pode rever esses anos.' + (de <= 1986 ? ' A de 1986 abre a série: só 1985 vem antes dela.' : ''); $('regua').min = de; grafico(); tabela();
  }

  /* ---------- gráfico ano a ano ---------- */
  let barras = null;
  const val = y => ({ l: y >= 1987 ? at.d.l[y - 1987] : 0, r: y >= 1986 ? at.d.r[y - 1986] : 0 });
  /* valor redondo (1, 2 ou 5 vezes uma potência de dez) que cabe na barra mais alta */
  const redondo = m => { const k = Math.pow(10, Math.floor(Math.log10(m))); return (m >= 5 * k ? 5 : m >= 2 * k ? 2 : 1) * k; };
  const curto = v => v >= 1e6 ? f1.format(v / 1e6) + (v < 2e6 ? ' milhão' : ' milhões') : v >= 1e4 ? f0.format(v / 1e3) + ' mil' : new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 1 }).format(v);
  function grafico() {
    const de = Math.max(1986, at.de), n = FIM - de + 1; let mL = 0, mR = 0; for (let y = de; y <= FIM; y++) { const v = val(y); mL = Math.max(mL, v.l); mR = Math.max(mR, v.r); }
    const larga = $('grafico').clientWidth > 700, pe = at.g ? 16 : 0, W = larga ? 1120 : 360, H = (larga ? 354 : 324) + pe, e = 6, G = Math.max(mL, mR) >= 1e6 ? 74 : 54, D = W - e - G, pa = (D - e) / n, w = Math.max(3, Math.min(26, pa - 2));
    const T = 28, B = 52 + pe, esc = (H - T - B) / ((mL + mR) || 1), z = T + mR * esc; let s = '';
    const barra = (x, y, h, cor, cima) => { if (h < .4) return ''; const r = Math.min(4, w / 2, h); return '<path fill="' + cor + '" d="' + (cima ? `M${x} ${y + h}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z` : `M${x} ${y}v${h - r}q0 ${r} ${r} ${r}h${w - 2 * r}q${r} 0 ${r} ${-r}v${-(h - r)}z`) + '"/>'; };
    for (let y = de; y <= FIM; y++) { const v = val(y), x = e + (y - de) * pa + (pa - w) / 2; s += '<g data-y="' + y + '">' + barra(x, z - 1 - v.r * esc, v.r * esc, provV(y) ? 'url(#lisV)' : '#1fb39a', true) + barra(x, z + 1, v.l * esc, provL(y) ? 'url(#lisL)' : '#e07a1f', false) + '</g>'; }
    /* uma linha de referência de cada lado, com o valor na margem direita */
    const yR = mR >= .1 ? z - 1 - redondo(mR) * esc : null, yL = mL >= .1 ? z + 1 + redondo(mL) * esc : null, junto = yR !== null && yL !== null && yL - yR < 15 ? (15 - yL + yR) / 2 : 0;
    const ref = (y, v, id, dy) => y === null ? '' : `<line class="ref" id="${id}" data-v="${v}" x1="${e}" x2="${D + 4}" y1="${y}" y2="${y}"/><text class="forte" x="${D + 8}" y="${y + 4.5 + dy}">${curto(v)}</text>`;
    const refs = ref(yR, redondo(mR || 1), 'refR', -junto) + ref(yL, redondo(mL || 1), 'refL', junto);
    const passos = n > 24 ? 10 : n > 10 ? 5 : n > 4 ? 2 : 1; let eixo = '';
    for (let y = de; y <= FIM; y++) if (y === FIM || (y % passos === 0 && FIM - y >= passos * .9)) { const x = Math.max(20, e + (y - de + .5) * pa), id = y - at.nasc; eixo += `<text x="${x}" y="${H - 8 - pe}" text-anchor="middle">${y}</text>` + (at.g ? `<text x="${x}" y="${H - 8}" text-anchor="middle">${id} ${id === 1 ? 'ano' : 'anos'}</text>` : ''); }
    $('grafico').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Barras por ano, em hectares: para cima, a mata que começou a voltar; para baixo, a derrubada. Listradas: 1986, 2024 e 2025 na mata que voltou, 2025 na derrubada"><defs>${[['lisV', '#1fb39a'], ['lisL', '#e07a1f']].map(([i, c]) => `<pattern id="${i}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><rect width="2.6" height="5" fill="${c}"/></pattern>`).join('')}</defs><rect id="faixa" y="${T}" height="${H - T - B}" width="${pa}" rx="3" fill="#dcebe3"/>${s}<line x1="${e}" x2="${D}" y1="${z}" y2="${z}" stroke="#0b3325"/>${refs}<text class="forte" x="${e}" y="15">Começou a voltar, em hectares por ano</text><text class="forte" x="${e}" y="${H - B + 19}">Derrubada, em hectares por ano</text>${eixo}</svg>`;
    barras = { de, pa, e, W }; marca(visto);
  }
  function marca(y) {
    visto = y; if (!barras) return; const yy = Math.max(barras.de, y), v = val(yy), fx = $('faixa'); if (fx) fx.setAttribute('x', barras.e + (yy - barras.de) * barras.pa);
    const id = yy - at.nasc; $('leitura').textContent = yy + (at.g ? (id === 0 ? ', o ano em que você nasceu' : ', você com ' + id + (id === 1 ? ' ano' : ' anos')) : '') + ': ' + (yy < 1987 ? 'a derrubada só é medida a partir de 1987' : v.l < .05 ? 'nenhuma derrubada registrada' : ha(v.l) + ' de mata derrubada') + ', ' + (v.r < .05 ? 'nada começou a voltar' : ha(v.r) + (um(v.r) ? ' começou a voltar' : ' começaram a voltar')) + '.' + (yy === FIM ? ' Os dois ainda podem ser revistos.' : yy > CONFIRMADO ? ' O que voltou ainda pode ser revisto.' : '');
  }
  function tabela() {
    let s = '<table><thead><tr><th scope="col">Ano</th><th scope="col">Derrubada (ha)</th><th scope="col">Começou a voltar (ha)</th><th scope="col">Mata de pé (ha)</th></tr></thead><tbody>';
    for (let y = Math.max(1986, at.de); y <= FIM; y++) { const v = val(y); s += '<tr><td>' + y + '</td><td>' + (y < 1987 ? 'sem medida' : f0.format(v.l) + (provL(y) ? '*' : '')) + '</td><td>' + f0.format(v.r) + (provV(y) ? '*' : '') + '</td><td>' + f0.format(at.d.n[y - 1985]) + '</td></tr>'; }
    $('tabela').innerHTML = s + '</tbody></table><p>* Falta ano antes ou depois para confirmar.</p>';
  }
  $('grafico').addEventListener('pointermove', toque); $('grafico').addEventListener('pointerdown', toque);
  function toque(ev) { if (!barras) return; const b = $('grafico').querySelector('svg').getBoundingClientRect(), y = barras.de + Math.floor(((ev.clientX - b.left) / b.width * barras.W - barras.e) / barras.pa); if (y >= barras.de && y <= FIM) { para(); if (y !== ano || y !== visto) mostraAno(y); } }

  /* ---------- busca do município ---------- */
  const cx = $('mun'), ul = $('sug'); let ops = [], foco = -1;
  function fecha() { ul.hidden = true; cx.setAttribute('aria-expanded', 'false'); cx.removeAttribute('aria-activedescendant'); foco = -1; }
  function acha(t) {
    const p = t.split(','), q = limpa(p[0]), uf = limpa(p[1] || ''); if (!q) return [];
    return lista.map(m => [m.k === q ? 0 : m.k.startsWith(q) ? 1 : (' ' + m.k).includes(' ' + q) ? 2 : limpa(m.nome + ' ' + m.uf).startsWith(q) ? 1 : 9, m]).filter(x => x[0] < 9 && (!uf || limpa(x[1].uf).startsWith(uf))).sort((a, b) => a[0] - b[0] || a[1].k.length - b[1].k.length || a[1].k.localeCompare(b[1].k)).slice(0, 8).map(x => x[1]);
  }
  function sugere() {
    sel = at && at.g ? sel : null; cx.dataset.g = ''; comLista().then(() => {
      if (document.activeElement !== cx) return; ops = acha(cx.value); foco = -1; if (!ops.length) return fecha();
      ul.innerHTML = ''; ops.forEach((m, i) => { const li = document.createElement('li'); li.id = 'op' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false'); const b = document.createElement('b'); b.textContent = m.nome; li.append(b, ', ' + m.uf); li.addEventListener('pointerdown', ev => { ev.preventDefault(); escolhe(m); }); ul.append(li); });
      ul.hidden = false; cx.setAttribute('aria-expanded', 'true');
    }).catch(falha);
  }
  function escolhe(m) { cx.value = m.nome + ', ' + m.uf; cx.dataset.g = m.g; fecha(); if (!$('ano').value) $('ano').focus(); }
  cx.addEventListener('focus', () => { comLista().catch(falha); cx.select(); }); cx.addEventListener('input', sugere); cx.addEventListener('blur', fecha);
  cx.addEventListener('keydown', ev => {
    if (ul.hidden) return;
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); foco = (foco + (ev.key === 'ArrowDown' ? 1 : -1) + ops.length) % ops.length;[...ul.children].forEach((l, i) => l.setAttribute('aria-selected', i === foco)); cx.setAttribute('aria-activedescendant', 'op' + foco); ul.children[foco].scrollIntoView({ block: 'nearest' }); }
    else if (ev.key === 'Enter') { ev.preventDefault(); escolhe(ops[Math.max(0, foco)]); } else if (ev.key === 'Escape') fecha();
  });
  const falha = () => { $('erro').textContent = 'Não deu para carregar os dados. Confira a internet e tente de novo.'; };

  $('form').addEventListener('submit', ev => {
    ev.preventDefault(); $('erro').textContent = ''; const a = parseInt($('ano').value, 10);
    comLista().then(() => {
      let m = lista.find(x => x.g === +cx.dataset.g); if (!m) { const c = acha(cx.value), ex = c.filter(x => x.k === limpa(cx.value.split(',')[0])); m = ex.length === 1 ? ex[0] : c.length === 1 ? c[0] : null; }
      if (!m) { $('erro').textContent = cx.value ? 'Escolha o município na lista que aparece enquanto você digita.' : 'Digite o município em que você nasceu.'; cx.focus(); return; }
      if (!(a >= 1900 && a <= FIM)) { $('erro').textContent = 'Digite o ano com quatro números, até 2025.'; $('ano').focus(); return; }
      cx.value = m.nome + ', ' + m.uf; cx.dataset.g = m.g; abre(m.g, a, true);
    }).catch(falha);
  });
  document.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => { const [g, a] = b.dataset.ex.split('-').map(Number); abre(g, a, true); }));

  function abre(g, a, rola) {
    return Promise.all([comLista(), pega('d/' + (Math.floor(g / 10) % N) + '.json')]).then(([, pac]) => {
      const m = lista.find(x => x.g === g), d = pac[g]; if (!m || !d) return;
      sel = m; cx.value = m.nome + ', ' + m.uf; cx.dataset.g = g; $('ano').value = a; $('erro').textContent = '';
      history.replaceState(null, '', '#' + g + '-' + a); comeca(d, a, g); document.activeElement && document.activeElement.blur();
      if (rola && innerWidth < 960) document.querySelector('.vista').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }).catch(falha);
  }
  function comeca(d, nasc, g) { at = { d, nasc, g, de: Math.max(1985, nasc) }; campo.carrega(d, at.de, g || 1); ano = visto = at.de; escreve(); para();
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return mostraAno(FIM, false, true);
    mostraAno(at.de, false, true); espera = true; if (visivel) toca(); }

  /* a animação só começa quando metade do desenho está na tela */
  let visivel = false, espera = false;
  new IntersectionObserver(v => { visivel = v[v.length - 1].isIntersecting; if (visivel && espera) toca(); }, { threshold: .5 }).observe($('campo'));

  $('play').addEventListener('click', () => relogio ? para() : toca());
  $('regua').addEventListener('input', ev => { para(); mostraAno(+ev.target.value, true); });
  let lz; addEventListener('resize', () => { clearTimeout(lz); lz = setTimeout(() => at && grafico(), 120); });
  addEventListener('hashchange', doEndereco);
  function doEndereco() { const m = /^#(\d{7})-(\d{4})$/.exec(location.hash); if (m && +m[2] >= 1900 && +m[2] <= FIM) { abre(+m[1], +m[2]); return true; } return false; }

  /* ---------- imagem e compartilhar ---------- */
  function imagem() {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d'), { d, nasc, de, g } = at, L = caiu(d, nasc), V = voltou(d, nasc), F = 'Bricolage, sans-serif', escuro = '#0b3325', c2 = '#3d5f51';
    const t = (s, X, Y, tam, peso, cor, larg) => { x.fillStyle = cor || escuro; let k = tam; do { x.font = peso + ' ' + k + 'px ' + F; k -= 2; } while (x.measureText(s).width > (larg || 1020 - X) && k > 20); x.fillText(s, X, Y); };
    x.fillStyle = '#dcebe3'; x.fillRect(0, 0, 1080, 1350);
    t(g ? sel.nome + ', ' + sel.uf : 'Brasil', 60, 116, 84, 800);
    t(!g ? 'desde 1985, o primeiro ano mapeado' : nasc < 1985 ? 'desde 1985, quando eu tinha ' + anos(1985 - nasc) : 'desde que nasci, em ' + nasc, 60, 178, 48, 500);
    /* a mudança, no maior tamanho que couber */
    const p1 = parte(d, de), p2 = parte(d, FIM), so = de === FIM || p1 === p2, larg = s => x.measureText(s).width; let k = 190;
    do { k -= 4; x.font = '800 ' + k + 'px ' + F; } while ((so ? 0 : larg(p1) + k * .95) + larg(p2) > 960);
    x.fillStyle = escuro; let X = 60;
    if (!so) {
      x.fillText(p1, X, 348); X += larg(p1) + k * .17; const m = 348 - k * .34, w = k * .6, h = k * .2;
      x.strokeStyle = d.n[40] > d.n[de - 1985] ? '#148c78' : '#e07a1f'; x.lineWidth = k * .095; x.lineCap = x.lineJoin = 'round';
      x.beginPath(); x.moveTo(X, m); x.lineTo(X + w, m); x.moveTo(X + w - h, m - h); x.lineTo(X + w, m); x.lineTo(X + w - h, m + h); x.stroke(); X += k * .78;
    }
    x.fillText(p2, X, 348); t('do território com mata, em ' + (de === FIM ? '' : de + ' e em ') + FIM, 60, 404, 42, 600); t('Mata = toda vegetação nativa, inclusive campo e cerrado', 60, 446, 31, 500, c2);
    x.fillStyle = '#f2d9bd'; x.fillRect(0, 470, 1080, 428); campo.copia(x, 22, 480, 1036, 408, true);
    /* legenda das cores do desenho, em duas linhas */
    const sinal = {
      velha: (X, Y) => { x.fillStyle = '#0e6b47'; x.beginPath(); x.arc(X, Y, 12, 0, 7); x.fill(); }, nova: (X, Y) => { x.fillStyle = '#1fb39a'; x.beginPath(); x.arc(X, Y, 12, 0, 7); x.fill(); },
      anel: (X, Y) => { x.fillStyle = '#fbe6cf'; x.strokeStyle = '#e07a1f'; x.lineWidth = 5; x.beginPath(); x.arc(X, Y, 9, 0, 7); x.fill(); x.stroke(); },
      casa: (X, Y) => { x.fillStyle = '#8d97a0'; x.fillRect(X - 10, Y - 10, 20, 20); },
      agua: (X, Y) => { x.fillStyle = '#7fb4dc'; x.beginPath(); x.moveTo(X, Y - 14); x.quadraticCurveTo(X + 10, Y - 2, X + 9, Y + 4); x.arc(X, Y + 4, 9, 0, Math.PI); x.quadraticCurveTo(X - 10, Y - 2, X, Y - 14); x.fill(); }
    };
    const minha = g && nasc >= 1985;
    [[932, ['velha', minha ? 'mata mais velha que eu' : 'mata que já existia'], ['nova', !minha ? 'mata que voltou' : nasc < 1986 ? 'mais nova que eu' : 'da minha idade ou mais nova']],
      [972, ['anel', 'era mata (anéis: aproximado)'], ['casa', 'cidade'], ['agua', 'água']]].forEach(([Y, ...itens]) => { let P = 72; itens.forEach(([k, s]) => { sinal[k](P, Y); t(s, P + 24, Y + 10, 29, 500, escuro); P += 24 + larg(s) + 46; }); });
    t('Isto não é um mapa: o lugar de cada uma das mil partes é sorteado.', 60, 1026, 29, 500, c2);
    const antes86 = nasc < 1986, e1 = antes86 ? primeira(d) : nasc, I = antes86 && !g ? 0 : d.c[e1 - 1986], cols = [['#6b5a4d', L, um(L) ? 'derrubado,' : 'derrubados,', 'na soma dos anos'], ['#1fb39a', V, 'de mata nova,', 'de pé em 2025']];
    if (I >= .05) cols.push(antes86 ? ['#8a3a6b', I, 'de pé desde ' + e1 + ',', 'eu tinha ' + anos(e1 - nasc)] : ['#8a3a6b', I, 'da minha idade,', (um(I) ? 'voltou em ' : 'voltaram em ') + nasc]);
    /* número e legenda no mesmo tamanho nas colunas; se «milhões de hectares» não cabe, a unidade vira «ha» */
    const tres = cols.length > 2, W = tres ? 278 : 430, cabe = (m, peso, ss) => { let n = m; do { n -= 1; x.font = peso + ' ' + n + 'px ' + F; } while (ss.some(s => larg(s) > W) && n > 20); return n; };
    let ns = cols.map(c => c[1] < .05 ? 'Nada' : ha(c[1])), ls = cols.map(c => c[2]), kn = cabe(43, 800, ns);
    if (kn < 34) { ns = ns.map(n => n.replace(/hectares?$/, 'ha')); kn = cabe(43, 800, ns); }
    const kl = cabe(33, 500, ls.concat(cols.map(c => c[3])));
    cols.forEach((c, i) => { const C = 60 + i * (tres ? 328 : 490); x.fillStyle = c[0]; x.fillRect(C, 1062, 10, 122); t(ns[i], C + 26, 1098, kn, 800); t(ls[i], C + 26, 1138, kl, 500); t(c[3], C + 26, 1176, kl, 500); });
    x.fillStyle = escuro; x.fillRect(0, 1214, 1080, 136); t('A mata da sua idade', 60, 1270, 46, 800, '#fff'); t('marcellozamproni.com/pt/mata-da-sua-idade', 60, 1322, 40, 600, '#fff');
    x.textAlign = 'right'; x.font = '500 26px ' + F; x.fillText('Dados: MapBiomas, Coleção 11', 1020, 1268);
    return new Promise(r => c.toBlob(r, 'image/png'));
  }
  const nomeArq = () => 'mata-da-sua-idade-' + (at.g ? limpa(sel.nome).replace(/ /g, '-') : 'brasil') + '.png';
  const avisa = s => { $('aviso').textContent = s; setTimeout(() => { $('aviso').textContent = ''; }, 4000); };
  function baixa(b) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nomeArq(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  $('baixar').addEventListener('click', () => imagem().then(b => { baixa(b); avisa('Imagem baixada'); }));
  $('enviar').addEventListener('click', () => imagem().then(b => {
    const url = location.href, arq = new File([b], nomeArq(), { type: 'image/png' }), texto = noLugar() + (at.de === FIM ? ', em ' + FIM + ', a mata cobre ' + parte(at.d, FIM) + ' do território.' : ', a mata cobria ' + parte(at.d, at.de) + ' do território em ' + at.de + (!at.g ? '' : at.nasc < 1985 ? ', quando eu tinha ' + anos(1985 - at.nasc) : ', quando eu nasci') + '. Em ' + FIM + ', ' + parte(at.d, FIM) + '.') + ' E onde você nasceu?';
    if (navigator.canShare && navigator.canShare({ files: [arq] })) return navigator.share({ files: [arq], text: texto + ' ' + url }).catch(() => {});
    if (navigator.share) return navigator.share({ text: texto, url }).catch(() => {});
    return navigator.clipboard.writeText(texto + ' ' + url).then(() => avisa('Texto e link copiados'), () => avisa('Copie o endereço da barra do navegador'));
  }));

  /* ---------- começo ---------- */
  pega('d/br.json').then(d => { br = d; if (!doEndereco()) comeca(d, 1985, 0); }).catch(falha);
  if (location.hostname === 'marcellozamproni.com') { const s = document.createElement('script'); s.src = '/count.js'; s.defer = true; document.head.append(s); }
})();
