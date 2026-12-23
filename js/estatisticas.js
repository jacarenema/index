// Subpágina de estatísticas: totais por publicação e por mês.
(function () {
  const $ = (id) => document.getElementById(id);
  const obras = (window.PUBLICACOES || []).filter((p) => p.id);
  const fmt = (n) => n.toLocaleString('pt-BR');
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  function el(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }

  function mostrar(j) {
    const linhas = obras.map((p) => Object.assign({ p, acesso: 0, download: 0, citacao: 0 }, j.itens[p.id]))
      .sort((a, b) => (b.acesso + b.download) - (a.acesso + a.download) || b.citacao - a.citacao || b.p.ano - a.p.ano);
    const soma = (c) => linhas.reduce((t, l) => t + l[c], 0);

    [['acesso', 'acessos'], ['download', 'downloads'], ['citacao', 'citações copiadas']].forEach(([c, r]) => {
      const li = el('li'); li.append(el('strong', null, fmt(soma(c))), el('span', null, r)); $('est-numeros').appendChild(li);
    });
    if (j.desde) $('est-desde').textContent += ` Contagem iniciada em ${j.desde.split('-').reverse().join('/')}.`;

    const maior = Math.max(1, ...linhas.map((l) => l.acesso));
    linhas.forEach((l) => {
      const tr = el('tr');
      const th = el('th'); th.scope = 'row';
      const t = el('span', 'est-titulo'); t.innerHTML = l.p.titulo; // texto do nosso arquivo de dados (usa <sub>)
      const barra = el('span', 'est-barra'); barra.style.width = (100 * l.acesso / maior) + '%'; barra.setAttribute('aria-hidden', 'true');
      th.append(t, el('span', 'est-ano', String(l.p.ano)), barra);
      tr.appendChild(th);
      ['acesso', 'download', 'citacao'].forEach((c) => tr.appendChild(el('td', l[c] ? '' : 'est-zero', fmt(l[c]))));
      $('est-linhas').appendChild(tr);
    });

    // Últimos 12 meses, sem mostrar meses anteriores ao início da contagem
    const ids = new Set(obras.map((p) => p.id));
    const hoje = new Date(), meses = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      const chave = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      if (j.desde && chave < j.desde.slice(0, 7)) continue;
      const n = Object.entries(j.meses[chave] || {}).reduce((t, [id, v]) => t + (ids.has(id) ? v : 0), 0);
      meses.push([`${MESES[d.getMonth()]} ${d.getFullYear()}`, n]);
    }
    const topo = Math.max(1, ...meses.map((m) => m[1]));
    meses.forEach(([nome, n]) => {
      const li = el('li');
      const trilho = el('span', 'est-trilho'), b = el('span', 'est-barra'); b.style.width = (100 * n / topo) + '%';
      trilho.appendChild(b); trilho.setAttribute('aria-hidden', 'true');
      li.append(el('span', 'est-mes', nome), trilho, el('span', 'est-valor', fmt(n)));
      $('est-meses').appendChild(li);
    });

    $('est-estado').hidden = true;
    $('est-conteudo').hidden = false;
  }

  if (!Acessos.ativo) { $('est-estado').textContent = 'A contagem de acessos ainda não foi ativada.'; return; }
  Acessos.carregar().then((j) => {
    if (!j.desde) { $('est-estado').textContent = 'Ainda não há acessos registrados.'; return; }
    mostrar(j);
  }).catch(() => { $('est-estado').textContent = 'Não foi possível carregar os números agora. Tente de novo em alguns minutos.'; });
})();
