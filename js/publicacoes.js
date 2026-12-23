// Página de publicações: lê window.PUBLICACOES (js/publicacoes-dados.js) e monta a lista.
(function () {
  const dados = (window.PUBLICACOES || []).slice();
  const DESTAQUE = 'Bolzan'; // sobrenome destacado na lista de autores

  const TIPOS = {
    periodico:  { rotulo: 'Artigo em periódico', plural: 'Periódicos', bib: 'article' },
    anais:      { rotulo: 'Trabalho em anais',   plural: 'Anais',      bib: 'inproceedings' },
    capitulo:   { rotulo: 'Capítulo de livro',   plural: 'Capítulos',  bib: 'incollection' },
    academico:  { rotulo: 'Trabalho acadêmico',  plural: 'Acadêmicos', bib: 'misc' },
    manuscrito: { rotulo: 'Manuscrito',          plural: 'Manuscritos', bib: 'unpublished' },
    material:   { rotulo: 'Material didático',   plural: 'Materiais',   bib: 'misc' }
  };

  const $ = (id) => document.getElementById(id);
  const textoPuro = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };
  const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  // "Passos, C. A. C." -> { sobrenome: "Passos", iniciais: "C. A. C." }
  const partes = (a) => { const [s, i = ''] = a.split(',').map((x) => x.trim()); return { sobrenome: s, iniciais: i }; };
  const ehEtAl = (a) => /^et al\.?$/i.test(a.trim());

  // ---------- Citação ABNT ----------
  function abnt(p) {
    const lista = p.autores.filter((a) => !ehEtAl(a));
    const incompleta = lista.length !== p.autores.length;
    const fmt = (a) => { const { sobrenome, iniciais } = partes(a); return sobrenome.toUpperCase() + (iniciais ? ', ' + iniciais : ''); };
    const autores = ((lista.length > 3 || incompleta) ? fmt(lista[0]) + ' et al.' : lista.map(fmt).join('; ')).replace(/\.$/, '');
    const titulo = textoPuro(p.titulo);
    const v = [];
    if (p.volume) v.push('v. ' + p.volume);
    if (p.numero) v.push('n. ' + p.numero);
    if (p.paginas) v.push('p. ' + p.paginas.replace('-', '–'));
    let ref;
    if (p.tipo === 'capitulo') {
      ref = `${autores}. ${titulo}. In: ${p.veiculo}. ${p.editora ? p.editora + ', ' : ''}${p.ano}.`;
    } else if (p.tipo === 'manuscrito') {
      ref = `${autores}. ${titulo}. ${p.ano}. Manuscrito não publicado.`;
    } else if (p.tipo === 'material') {
      ref = `${autores}. ${titulo}. ${p.veiculo ? p.veiculo + '. ' : ''}${p.editora ? p.editora + ', ' : ''}${p.ano}.`;
    } else if (p.veiculo) {
      ref = `${autores}. ${titulo}. ${p.veiculo}, ${v.concat(String(p.ano)).join(', ')}.`;
    } else {
      ref = `${autores}. ${titulo}. ${p.ano}.`;
    }
    if (p.doi) ref += ` DOI: https://doi.org/${p.doi}.`;
    else if (p.link) ref += ` Disponível em: ${p.link}.`;
    return ref;
  }

  // ---------- BibTeX ----------
  function bibtex(p) {
    const lista = p.autores.filter((a) => !ehEtAl(a));
    const incompleta = lista.length !== p.autores.length;
    const primeiro = semAcento(partes(lista[0]).sobrenome).replace(/[^a-z]/g, '');
    const palavra = semAcento(textoPuro(p.titulo)).split(/\s+/).find((w) => w.length > 3) || 'trabalho';
    const chave = primeiro + p.ano + palavra.replace(/[^a-z]/g, '');
    const bibAutor = (a) => a.replace(/^(.+?) (Jr\.|Junior|Neto|Filho), /, '$1, $2, ');
    const campos = [['author', lista.map(bibAutor).join(' and ') + (incompleta ? ' and others' : '')], ['title', '{' + textoPuro(p.titulo) + '}'], ['year', String(p.ano)]];
    if (p.tipo === 'periodico') campos.push(['journal', p.veiculo]);
    if (p.tipo === 'anais' || p.tipo === 'capitulo') campos.push(['booktitle', p.veiculo]);
    if (p.volume) campos.push(['volume', p.volume]);
    if (p.numero) campos.push(['number', p.numero]);
    if (p.paginas) campos.push(['pages', p.paginas.replace('-', '--')]);
    if (p.editora) campos.push(['publisher', p.editora]);
    if (p.doi) campos.push(['doi', p.doi]);
    if (!p.doi && p.link) campos.push(['url', p.link]);
    if (p.tipo === 'manuscrito') campos.push(['note', 'Manuscrito não publicado']);
    if (p.tipo === 'material') campos.push(['note', p.veiculo || 'Material didático']);
    const tipo = (TIPOS[p.tipo] || TIPOS.academico).bib;
    return `@${tipo}{${chave},\n` + campos.map(([k, v]) => `  ${k} = {${v}}`).join(',\n') + '\n}';
  }

  // ---------- Copiar ----------
  let tempo;
  function aviso(msg) {
    const t = $('pub-toast');
    t.textContent = msg; t.classList.add('pub-toast--ver');
    clearTimeout(tempo); tempo = setTimeout(() => t.classList.remove('pub-toast--ver'), 2200);
  }
  async function copiar(texto, msg) {
    try { await navigator.clipboard.writeText(texto); }
    catch (e) {
      const a = document.createElement('textarea'); a.value = texto; document.body.appendChild(a);
      a.select(); try { document.execCommand('copy'); } catch (e2) {} a.remove();
    }
    aviso(msg);
  }

  // ---------- Montagem dos cartões ----------
  function el(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function botao(rotulo, acao, classe) {
    const b = el('button', 'pub-acao' + (classe ? ' ' + classe : ''), rotulo);
    b.type = 'button'; b.addEventListener('click', acao); return b;
  }
  function linkAcao(rotulo, href, p, acao) {
    const a = el('a', 'pub-acao', rotulo); a.href = href; a.target = '_blank'; a.rel = 'noopener';
    contarClique(a, p, acao || 'acesso'); return a;
  }

  // ---------- Contador de acessos ----------
  let totais = null; // { id: { acesso, download, citacao } }
  function pintarContador(e, p) {
    const t = (totais && totais[p.id]) || {};
    const parte = (n, um, varios) => n ? `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}` : '';
    e.textContent = [parte(t.acesso, 'acesso', 'acessos'), parte(t.download, 'download', 'downloads')].filter(Boolean).join(' · ');
  }
  function contar(p, acao) {
    if (!Acessos.registrar(p.id, acao) || !totais) return;
    const t = totais[p.id] || (totais[p.id] = {});
    t[acao] = (t[acao] || 0) + 1;
    document.querySelectorAll('.pub__acessos').forEach((e) => { if (e.dataset.id === p.id) pintarContador(e, p); });
  }
  function contarClique(a, p, acao) {
    a.addEventListener('click', () => contar(p, acao));
    a.addEventListener('auxclick', (ev) => { if (ev.button === 1) contar(p, acao); }); // botão do meio
  }

  function cartao(p) {
    const art = el('article', 'pub pub--' + p.tipo);
    if (p.capa) {
      const fig = document.createElement('a'); fig.className = 'pub__capa'; fig.href = p.link || p.capa;
      fig.target = '_blank'; fig.rel = 'noopener';
      const im = document.createElement('img'); im.src = p.capa; im.alt = 'Capa: ' + textoPuro(p.titulo); im.loading = 'lazy';
      contarClique(fig, p, 'acesso');
      fig.appendChild(im); art.appendChild(fig); art.classList.add('pub--com-capa');
    }
    const cab = el('div', 'pub__cab');
    cab.appendChild(el('span', 'pub__tipo', (TIPOS[p.tipo] || TIPOS.academico).rotulo));
    const dir = el('span', 'pub__dir');
    const ac = el('span', 'pub__acessos'); ac.dataset.id = p.id || ''; pintarContador(ac, p);
    dir.appendChild(ac);
    dir.appendChild(el('span', 'pub__ano', String(p.ano)));
    cab.appendChild(dir);
    art.appendChild(cab);

    const h = el('h3', 'pub__titulo');
    const destino = p.doi ? 'https://doi.org/' + p.doi : (p.link || p.pdf || '');
    if (destino) { const a = document.createElement('a'); a.href = destino; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = p.titulo; contarClique(a, p, !p.doi && !p.link ? 'download' : 'acesso'); h.appendChild(a); }
    else h.innerHTML = p.titulo;
    art.appendChild(h);

    const aut = el('p', 'pub__autores');
    p.autores.forEach((a, i) => {
      if (i) aut.appendChild(document.createTextNode(ehEtAl(a) ? ' ' : ', '));
      if (ehEtAl(a)) { aut.appendChild(el('span', null, 'et al.')); return; }
      const { sobrenome, iniciais } = partes(a);
      const nome = (iniciais ? iniciais + ' ' : '') + sobrenome;
      aut.appendChild(sobrenome.includes(DESTAQUE) ? el('strong', null, nome) : document.createTextNode(nome));
    });
    art.appendChild(aut);

    const v = [];
    if (p.volume) v.push('v. ' + p.volume);
    if (p.numero) v.push('n. ' + p.numero);
    if (p.paginas) v.push('p. ' + p.paginas.replace('-', '–'));
    if (p.veiculo || v.length) {
      const ve = el('p', 'pub__veiculo');
      if (p.veiculo) ve.appendChild(el('em', null, p.veiculo));
      if (v.length) ve.appendChild(document.createTextNode((p.veiculo ? ', ' : '') + v.join(', ')));
      if (p.editora && p.tipo === 'capitulo') ve.appendChild(document.createTextNode(' · ' + p.editora));
      art.appendChild(ve);
    }

    if (p.temas && p.temas.length) {
      const t = el('ul', 'pub__temas');
      p.temas.forEach((x) => t.appendChild(el('li', null, x)));
      art.appendChild(t);
    }

    const acoes = el('div', 'pub__acoes');
    if (p.doi) acoes.appendChild(linkAcao('DOI', 'https://doi.org/' + p.doi, p));
    if (p.pdf) acoes.appendChild(linkAcao('PDF', p.pdf, p, 'download'));
    if (p.link) acoes.appendChild(linkAcao(p.rotuloLink || 'Acessar', p.link, p));
    (p.arquivos || []).forEach(([rotulo, href]) => acoes.appendChild(linkAcao(rotulo, href, p, /\.html?$/i.test(href) ? 'acesso' : 'download')));
    acoes.appendChild(botao('Citar (ABNT)', () => { copiar(abnt(p), 'Citação ABNT copiada'); contar(p, 'citacao'); }));
    acoes.appendChild(botao('BibTeX', () => { copiar(bibtex(p), 'BibTeX copiado'); contar(p, 'citacao'); }));
    let resumo;
    if (p.resumo) {
      resumo = el('p', 'pub__resumo', p.resumo); resumo.hidden = true;
      const b = botao('Resumo', () => { resumo.hidden = !resumo.hidden; b.setAttribute('aria-expanded', String(!resumo.hidden)); });
      b.setAttribute('aria-expanded', 'false'); acoes.appendChild(b);
    }
    if (p.doi) acoes.appendChild(el('span', 'pub__doi', 'doi:' + p.doi));
    art.appendChild(acoes);
    if (resumo) art.appendChild(resumo);
    return art;
  }

  // ---------- Filtros, busca e números ----------
  const publicados = dados.filter((p) => p.tipo !== 'manuscrito' && p.tipo !== 'material').sort((a, b) => b.ano - a.ano);
  const materiais = dados.filter((p) => p.tipo === 'material').sort((a, b) => b.ano - a.ano);
  const manuscritos = dados.filter((p) => p.tipo === 'manuscrito').sort((a, b) => b.ano - a.ano);
  let filtro = 'todos';

  const indice = (p) => semAcento([textoPuro(p.titulo), p.autores.join(' '), p.veiculo || '', (p.temas || []).join(' '), String(p.ano), p.doi || ''].join(' '));

  function numeros() {
    const ul = $('pub-numeros');
    const conta = (t) => publicados.filter((p) => p.tipo === t).length;
    const anos = publicados.map((p) => p.ano);
    const itens = [
      [publicados.length, 'trabalhos publicados'],
      [conta('periodico'), 'artigos em periódicos'],
      [conta('anais') + conta('capitulo'), 'em anais e livros'],
      [manuscritos.length, 'manuscritos']
    ];
    if (materiais.length) itens.push([materiais.length, materiais.length > 1 ? 'materiais didáticos' : 'material didático']);
    if (anos.length) itens.push([Math.min(...anos) + '–' + Math.max(...anos), 'período']);
    itens.forEach(([n, r]) => { const li = el('li'); li.appendChild(el('strong', null, String(n))); li.appendChild(el('span', null, r)); ul.appendChild(li); });
  }

  function botoesFiltro() {
    const caixa = $('pub-filtros');
    const opcoes = [['todos', 'Todos', publicados.length]].concat(
      ['periodico', 'anais', 'capitulo', 'academico']
        .map((t) => [t, TIPOS[t].plural, publicados.filter((p) => p.tipo === t).length])
        .filter((o) => o[2] > 0)
    );
    opcoes.forEach(([valor, rotulo, n]) => {
      const b = el('button', 'pub-filtro', `${rotulo} (${n})`);
      b.type = 'button'; b.setAttribute('aria-pressed', String(valor === filtro));
      b.addEventListener('click', () => {
        filtro = valor;
        caixa.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        desenhar();
      });
      caixa.appendChild(b);
    });
  }

  function desenhar() {
    const termo = semAcento($('pub-busca').value.trim());
    const passa = (p) => !termo || termo.split(/\s+/).every((w) => indice(p).includes(w));

    const lista = $('pub-lista'); lista.innerHTML = '';
    const visiveis = publicados.filter((p) => (filtro === 'todos' || p.tipo === filtro) && passa(p));
    let anoAtual = null, grupo;
    visiveis.forEach((p) => {
      if (p.ano !== anoAtual) {
        anoAtual = p.ano;
        const bloco = el('section', 'pub-ano');
        bloco.appendChild(el('h2', 'pub-ano__titulo', String(p.ano)));
        grupo = el('div', 'pub-ano__itens'); bloco.appendChild(grupo); lista.appendChild(bloco);
      }
      grupo.appendChild(cartao(p));
    });
    if (!visiveis.length) lista.appendChild(el('p', 'pub-vazio', 'Nenhuma publicação encontrada para essa busca.'));
    $('pub-contagem').textContent = `${visiveis.length} de ${publicados.length} publicações`;

    const mt = $('pub-materiais-lista');
    if (mt) {
      mt.innerHTML = '';
      const vis = materiais.filter(passa);
      vis.forEach((p) => mt.appendChild(cartao(p)));
      $('materiais').hidden = !materiais.length;
      if (materiais.length && !vis.length) mt.appendChild(el('p', 'pub-vazio', 'Nenhum material encontrado para essa busca.'));
    }

    const ms = $('pub-manuscritos-lista'); ms.innerHTML = '';
    const mVis = manuscritos.filter(passa);
    mVis.forEach((p) => ms.appendChild(cartao(p)));
    if (!mVis.length) ms.appendChild(el('p', 'pub-vazio', manuscritos.length ? 'Nenhum manuscrito encontrado para essa busca.' : 'Em breve, manuscritos e preprints do grupo estarão disponíveis aqui.'));
  }

  numeros();
  botoesFiltro();
  desenhar();
  $('pub-busca').addEventListener('input', desenhar);

  if (Acessos.ativo) {
    $('pub-estatisticas').hidden = false;
    // Se a planilha não responder, a página segue normal, só sem os números.
    Acessos.carregar().then((j) => {
      totais = j.itens;
      const porId = Object.fromEntries(dados.map((p) => [p.id, p]));
      document.querySelectorAll('.pub__acessos').forEach((e) => { if (porId[e.dataset.id]) pintarContador(e, porId[e.dataset.id]); });
    }).catch(() => {});
  }
})();
