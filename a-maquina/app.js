(() => {
'use strict';
const L = window.LIVRO, CHAVE_SALVA = 'a-maquina-v1';
const $ = s => document.querySelector(s);
const d6 = () => 1 + Math.floor(Math.random() * 6);
const CARGOS = [[16, 'Inventor-associado', 25], [12, 'Engenheiro', 18], [8, 'Técnico', 12], [-99, 'Aprendiz', 8]];
let E = null, hist = [];

function novo(nome, din, mer, sor) {
  return {nome, dinheiro: din, merito: mer, sorte: sor, sorteMax: sor, carga: 60, dia: 1, despesa: 0, cargo: '—', salario: 0,
          componentes: [], chaves: [], atual: 1, trilha: [1], semDinheiro: false, acertos: [], erros: [], inicio: new Date().toLocaleDateString('pt-BR')};
}
const salvar = () => localStorage.setItem(CHAVE_SALVA, JSON.stringify({E, hist: hist.slice(-40)}));
function carregar() { try { const o = JSON.parse(localStorage.getItem(CHAVE_SALVA)); if (o && o.E) { E = o.E; hist = o.hist || []; return true; } } catch (e) {} return false; }

function toast(txt, cls) {
  const t = document.createElement('div'); t.className = 'toast ' + (cls || ''); t.textContent = txt;
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 2600);
}
function pisca(id, pos) { const el = $(id); if (!el) return; el.classList.add(pos ? 'pisca-pos' : 'pisca-neg'); setTimeout(() => el.classList.remove('pisca-pos', 'pisca-neg'), 900); }

function aplicar(sec) {
  for (const [tipo, a] of sec.ef) {
    if (tipo === 'merito') { E.merito += a; toast(`${a > 0 ? '+' : ''}${a} Mérito`, a > 0 ? 'pos' : 'neg'); pisca('#cxMerito', a > 0); }
    else if (tipo === 'carga') { E.carga = Math.max(0, Math.min(100, E.carga + a)); toast(`${a > 0 ? '+' : ''}${a}% Carga de ÍRIS`, a > 0 ? 'pos' : 'neg'); pisca('#cxCarga', a > 0); }
    else if (tipo === 'dinheiro') { E.dinheiro += a; toast(`${a > 0 ? '+' : '−'}US$ ${Math.abs(a)}`, a > 0 ? 'pos' : 'neg'); pisca('#cxDinheiro', a > 0); }
    else if (tipo === 'chave') { if (!E.chaves.includes(a)) { E.chaves.push(a); toast('Palavra-chave: ' + a, 'pos'); pisca('#cxChaves', true); } }
    else if (tipo === 'despesa') { E.despesa += a; toast(`Despesa diária +US$ ${a}`, 'neg'); }
    else if (tipo === 'componente') { if (!E.componentes.includes(a)) { E.componentes.push(a); toast(`Componente ${a} recuperado!`, 'pos'); pisca('#cxComp', true); } }
    else if (tipo === 'cargo') { const c = CARGOS.find(c => E.merito >= c[0]); E.cargo = c[1]; E.salario = c[2]; toast(`Cargo: ${c[1]} (US$ ${c[2]}/dia)`, 'pos'); }
    else if (tipo === 'fimdia') {
      const saldo = E.salario - E.despesa - a; E.dinheiro += saldo; E.dia += 1;
      toast(`Fim do dia: ${saldo >= 0 ? '+' : '−'}US$ ${Math.abs(saldo)} · Dia ${E.dia}`, saldo >= 0 ? 'pos' : 'neg');
      pisca('#cxDinheiro', saldo >= 0); pisca('#cxDia', true);
      if (E.dinheiro < 0) E.semDinheiro = true;
    }
  }
}

function ir(n, viaEscolha = true) {
  const sec = L.secoes[n]; if (!sec) return;
  if (viaEscolha) { hist.push(JSON.stringify(E)); E.atual = n; E.trilha.push(n);
    E.acertos = E.acertos || []; E.erros = E.erros || [];
    if (sec.acerto && !E.acertos.includes(sec.acerto)) E.acertos.push(sec.acerto);
    aplicar(sec); }
  render(); salvar();
  window.scrollTo({top: 0, behavior: 'smooth'});
  const p = $('#pagina'); p.classList.remove('virar'); void p.offsetWidth; p.classList.add('virar');
}

function render() {
  const sec = L.secoes[E.atual];
  const pag = $('#pagina');
  pag.className = 'pagina esquerda era-' + sec.era;
  $('#cabeca').textContent = sec.cap;
  const c = $('#conteudo');
  c.innerHTML = `<div class="num">${sec.n}</div>` + sec.html;
  $('#rodape').textContent = '';
  // ÍRIS sem bateria
  c.querySelectorAll('button.escolha').forEach(b => {
    const alvo = L.secoes[b.dataset.go];
    if (alvo && alvo.tipo === 'dica' && E.carga < 10) { b.disabled = true; b.title = 'ÍRIS está sem bateria'; b.querySelector('.et').insertAdjacentHTML('beforeend', ' (ÍRIS sem bateria)'); }
  });
  // condições
  c.querySelectorAll('button[data-cond]').forEach(b => {
    const [t, v] = b.dataset.cond.split('|'); let ok = true;
    if (t === 'CHAVE') ok = E.chaves.includes(v);
    else if (t === 'SEM CHAVE') ok = !E.chaves.includes(v);
    else if (t === 'MÉRITO') ok = E.merito >= +v;
    else if (t === 'US$') ok = E.dinheiro >= +v;
    else if (t === 'COMPONENTES') ok = E.componentes.length >= +v;
    else if (t === 'CARGA') ok = E.carga >= +v;
    else if (t === 'DIA') ok = E.dia >= +v;
    if (!ok) { b.disabled = true; b.classList.add('bloq'); }
  });
  // teste de sorte
  const sorteBtns = [...c.querySelectorAll('button[data-sorte]')];
  if (sorteBtns.length) {
    sorteBtns.forEach(b => b.hidden = true);
    const box = document.createElement('div'); box.className = 'dado';
    box.innerHTML = `<div class="face">?</div><button>🎲 Rolar o dado (${E.sorte} ${E.sorte === 1 ? 'uso' : 'usos'} de SORTE)</button>`;
    sorteBtns[0].before(box);
    box.querySelector('button').onclick = ev => {
      ev.target.disabled = true;
      if (E.sorte <= 0) { toast('Sem usos de SORTE!', 'neg'); const b = sorteBtns.find(b => b.dataset.sorte === 'sem'); setTimeout(() => ir(+b.dataset.go), 900); return; }
      E.sorte -= 1; pisca('#cxSorte', false); atualizarFicha();
      const v = d6(), face = box.querySelector('.face'); face.classList.add('rolando');
      let k = 0; const it = setInterval(() => { face.textContent = d6(); if (++k > 8) { clearInterval(it); face.textContent = v;
        const b = sorteBtns.find(b => b.dataset.sorte.split(',').includes(String(v)));
        toast('Você tirou ' + v); setTimeout(() => ir(+b.dataset.go), 1100); } }, 70);
    };
  }
  // desafios
  c.querySelectorAll('.resposta').forEach(r => {
    const inp = r.querySelector('input'), bt = r.querySelector('button');
    const conferir = () => {
      const v = parseFloat(inp.value.replace(',', '.'));
      if (isNaN(v)) { inp.focus(); return; }
      if (v === +r.dataset.acerto) ir(+r.dataset.acerto);
      else { E.erros = E.erros || []; if (!E.erros.includes(r.dataset.nome)) E.erros.push(r.dataset.nome);
        r.classList.remove('errou'); void r.offsetWidth; r.classList.add('errou'); toast('Resposta incorreta…', 'neg'); bt.disabled = true; setTimeout(() => ir(+r.dataset.erro), 1300); }
    };
    bt.onclick = conferir; inp.onkeydown = e => { if (e.key === 'Enter') conferir(); };
  });
  // missão de investigação
  if (sec.missao) {
    const div = document.createElement('div'); div.className = 'missao-in';
    div.innerHTML = '<input inputmode="numeric" placeholder="soma das respostas"/><button>Ir</button>';
    const ult = c.querySelector('p:last-of-type'); ult.after(div);
    const go = () => { const v = parseInt(div.querySelector('input').value, 10);
      if (sec.missao.includes(v)) ir(v); else toast('A soma não confere. Releia o documento e tente de novo.', 'neg'); };
    div.querySelector('button').onclick = go; div.querySelector('input').onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  // links
  c.querySelectorAll('[data-go]').forEach(b => { if (!b.onclick) b.onclick = () => ir(+b.dataset.go); });
  // sem dinheiro
  if (E.semDinheiro && E.atual !== L.semDinheiro) {
    c.querySelectorAll('button.escolha').forEach(b => b.disabled = true);
    const a = document.createElement('div'); a.className = 'aviso';
    a.innerHTML = 'Seu dinheiro acabou! <button class="ref" style="color:#fff">Continuar</button>';
    c.appendChild(a); a.querySelector('button').onclick = () => { E.semDinheiro = false; ir(L.semDinheiro); };
  }
  if (sec.tipo === 'fim' || sec.tipo === 'continua') {
    const b = document.createElement('button'); b.className = 'grande';
    b.textContent = sec.tipo === 'fim' ? 'Recomeçar a viagem' : 'Fim da versão de demonstração: jogar de novo';
    b.onclick = abrirInicio;
    const pb = document.createElement('button'); pb.className = 'grande imprimir'; pb.textContent = '🖨 Imprimir minha ficha';
    pb.onclick = imprimir; c.appendChild(pb); c.appendChild(b);
  }
  atualizarFicha();
}

function atualizarFicha() {
  $('#fNome').textContent = E.nome || 'Viajante';
  $('#fCargo').textContent = E.cargo;
  $('#fDinheiro').textContent = E.dinheiro; $('#fSalario').textContent = E.salario; $('#fDespesa').textContent = E.despesa;
  $('#fMerito').textContent = E.merito; $('#fDia').textContent = E.dia;
  $('#fSorte').innerHTML = Array.from({length: E.sorteMax}, (_, i) => `<span class="${i < E.sorte ? 'cheia' : ''}"></span>`).join('');
  $('#fCarga').style.width = E.carga + '%'; $('#fCargaTxt').textContent = E.carga + '%';
  [...$('#fComp').children].forEach((li, i) => li.classList.toggle('ok', E.componentes.includes(i + 1)));
  $('#fChaves').innerHTML = E.chaves.map(k => `<span>${k}</span>`).join('') || '<span style="opacity:.4">nenhuma</span>';
  $('#fTrilha').textContent = 'Seções: ' + E.trilha.join(' → ');
  $('#fTrilha').scrollTop = 1e6;
  $('#bVoltar').disabled = !hist.length;
}

function esc(t) { return String(t).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch])); }
// avaliação automática (só na ficha impressa da versão online; rubrica do Guia do Professor)
function avaliacao() {
  const nrm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const tr = E.trilha || [], AC = new Set((E.acertos || []).map(nrm)), ER = new Set((E.erros || []).map(nrm));
  const dicaDe = {};
  for (const s of Object.values(L.secoes)) if (s.tipo === 'dica') { const m = s.html.match(/data-go="(\d+)"/); if (m && tr.includes(s.n)) dicaDe[+m[1]] = true; }
  const des = [];
  for (const s of Object.values(L.secoes)) {
    const m = s.html.match(/class="resposta" data-nome="([^"]+)"/); if (!m) continue;
    const k = nrm(m[1]); if (!AC.has(k) && !ER.has(k)) continue;
    des.push({n: s.n, nome: m[1], bonus: s.tipo === 'acerto', ok: AC.has(k) && !ER.has(k), dica: !!dicaDe[s.n], pos: tr.indexOf(s.n)});
  }
  des.sort((a, b) => a.pos - b.pos);
  const mis = Object.values(L.secoes).filter(s => s.missao).sort((a, b) => a.n - b.n)
    .map((s, i) => ({nome: 'Missão ' + (i + 1), apareceu: tr.includes(s.n), cumpriu: s.missao.some(x => tr.includes(x))}))
    .map(m => ({...m, apareceu: m.apareceu || m.cumpriu}));
  const pr = des.filter(d => !d.bonus), a = pr.filter(d => d.ok).length, n = pr.length;
  const mo = mis.filter(m => m.apareceu).length, mc = mis.filter(m => m.cumpriu).length, bon = des.filter(d => d.bonus && d.ok).length;
  const f = x => x.toFixed(2).replace('.', ',');
  if (!n) return '<h2>Avaliação</h2><p>Nenhum desafio resolvido ainda.</p>';
  const D = a / n, M = mo ? mc / mo : D, nd = 7 * D, auto = nd + M;
  const cap = t => t.charAt(0) + t.slice(1).replace(/ (De|Do|Da) /g, m => m.toLowerCase());
  return `<h2>Avaliação</h2>
    <table class="aval"><tr><th>Desafio</th><th>Resultado</th><th>Dica da ÍRIS</th></tr>
    ${des.map(d => `<tr><td>${esc(cap(d.nome))}${d.bonus ? ' (bônus)' : ''}</td><td>${d.ok ? 'acertou' : 'errou'}</td><td>${d.dica ? 'usou' : '—'}</td></tr>`).join('')}</table>
    <p><b>Missões de investigação:</b> ${mo ? mis.filter(m => m.apareceu).map(m => m.nome + (m.cumpriu ? ' cumprida' : ' não cumprida')).join('; ') : 'nenhuma apareceu neste caminho'}.</p>
    <table class="aval">
      <tr><td>Desafios: ${a} acertos em ${n} × 7</td><td>${f(nd)}</td></tr>
      <tr><td>Missões: ${mo ? `${mc} de ${mo} × 1` : 'vale a taxa dos desafios'}</td><td>${f(M)}</td></tr>
      <tr><th>Parte automática</th><th>${f(auto)} de 8</th></tr>
      <tr><td>Reflexão escrita (professor)</td><td>______ de 2</td></tr>
      <tr><td>Bônus: ${bon} × 0,25 (opcional)</td><td>${f(0.25 * bon)}</td></tr>
      <tr><th>Nota final</th><th>______ de 10</th></tr></table>
    <p class="obs">Nota calculada pela rubrica do Guia do Professor. Dicas não tiram ponto. ${n < 7 ? 'Partida incompleta: a nota vale só para os desafios feitos até aqui.' : ''}</p>`;
}
function imprimir() {
  const sec = L.secoes[E.atual];
  const fim = sec.tipo === 'fim' ? 'Fim de jogo na seção ' + sec.n : sec.tipo === 'continua' ? 'Chegou ao fim da seção ' + sec.n : 'Em andamento, seção ' + sec.n;
  const comp = ['Regulador de Corrente', 'Bobina de Sincronia', 'Matriz de Indicadores', 'Célula de Carga', 'Fusível Temporal'];
  $('#impressao').innerHTML = `
    <h1>A MÁQUINA · Ficha de Viajante</h1>
    <p class="data">Correntes do Tempo · jogada iniciada em ${esc(E.inicio || '')} · impressa em ${new Date().toLocaleString('pt-BR')}</p>
    <table>
      <tr><th>Viajante</th><td>${esc(E.nome)}</td><th>Situação</th><td>${esc(fim)}</td></tr>
      <tr><th>Cargo</th><td>${esc(E.cargo)} (US$ ${E.salario}/dia)</td><th>Dia</th><td>${E.dia}</td></tr>
      <tr><th>Dinheiro</th><td>US$ ${E.dinheiro}</td><th>Mérito</th><td>${E.merito}</td></tr>
      <tr><th>Sorte restante</th><td>${E.sorte} de ${E.sorteMax}</td><th>Carga de ÍRIS</th><td>${E.carga}%</td></tr>
    </table>
    <h2>Componentes da Máquina</h2>
    <ul class="comp">${comp.map((n, i) => `<li>${E.componentes.includes(i + 1) ? '☑' : '☐'} ${i + 1}. ${n}</li>`).join('')}</ul>
    <h2>Desafios ⚡</h2>
    <p><b>Acertados:</b> ${(E.acertos || []).map(esc).join(', ') || 'nenhum'}</p>
    <p><b>Com erro:</b> ${(E.erros || []).map(esc).join(', ') || 'nenhum'}</p>
    ${avaliacao()}
    <h2>Palavras-chave</h2><p>${E.chaves.map(esc).join(', ') || 'nenhuma'}</p>
    <h2>Caminho percorrido (${E.trilha.length} seções)</h2><p class="trilha-imp">${E.trilha.join(' → ')}</p>
    <p class="ass">Turma: ______________________  Professor(a): ______________________</p>`;
  try { window.print(); } catch (e) {}
  setTimeout(() => toast('Se a janela de impressão não abrir, use Ctrl+P (ou Cmd+P).'), 400);
}

function abrirInicio() {
  const m = $('#modalInicio'); m.hidden = false;
  $('#bComecar').disabled = true; ['#dDin', '#dMer', '#dSor'].forEach(s => $(s).textContent = '?');
  $('#bRolar').disabled = false;
}
let rolagem = null;
$('#bRolar').onclick = () => {
  $('#bRolar').disabled = true; let k = 0;
  const it = setInterval(() => {
    $('#dDin').textContent = d6() + d6() + 30; $('#dMer').textContent = d6() + 4; $('#dSor').textContent = d6() + 2;
    if (++k > 12) { clearInterval(it);
      rolagem = [+$('#dDin').textContent, +$('#dMer').textContent, +$('#dSor').textContent];
      $('#bComecar').disabled = false; }
  }, 70);
};
$('#bComecar').onclick = () => {
  E = novo($('#iNome').value.trim() || 'Viajante', ...rolagem); hist = [];
  $('#modalInicio').hidden = true; ir(1, false);
};
$('#bNovo').onclick = abrirInicio;
$('#bVoltar').onclick = () => { if (!hist.length) return; E = JSON.parse(hist.pop()); ir(E.atual, false); toast('Escolha desfeita'); };
$('#bRegras').onclick = () => $('#modalRegras').hidden = false;
$('#bFecharRegras').onclick = () => $('#modalRegras').hidden = true;
$('#bImprimir').onclick = imprimir;
$('#bFicha').onclick = () => $('#ficha').classList.toggle('aberta');

if (carregar()) { $('#modalInicio').hidden = true; render(); } else abrirInicio();
})();
