/**
 * Reserva de salas – Ifes Campus Vila Velha
 * Script ligado à planilha de reservas (Extensões > Apps Script).
 *
 * Abas criadas pela função configurar():
 *   Reservas – uma linha por reserva (não apague linhas; para cancelar, use o link do e-mail
 *              ou mude a coluna "status" para "cancelada").
 *   Config   – parâmetros editáveis (coluna B).
 */

var TZ = 'America/Sao_Paulo';
var ABA_RESERVAS = 'Reservas';
var ABA_CONFIG = 'Config';
var CABECALHO = ['id', 'criada_em', 'data', 'dia_semana', 'horario', 'sala_nome', 'nome', 'email',
  'finalidade', 'status', 'cancelada_em', 'inicio', 'fim', 'sala_cod', 'token'];
var COL = {};
CABECALHO.forEach(function (c, i) { COL[c] = i; });

var CONFIG_PADRAO = [
  ['url_ocupacao', 'https://jacarenema.github.io/index/horarios/2027-1/ocupacao.json', 'Arquivo com as aulas fixas do semestre (muda a cada semestre).'],
  ['inicio_semestre', '', 'Opcional. Vazio = usa o início do semestre que vem no arquivo url_ocupacao. Preencha (AAAA-MM-DD) só para mudar.'],
  ['fim_semestre', '', 'Opcional. Vazio = usa o fim do semestre que vem no arquivo url_ocupacao. Preencha (AAAA-MM-DD) só para mudar.'],
  ['dominio_email', 'ifes.edu.br', 'Só aceita e-mails deste domínio. Vazio = aceita qualquer e-mail.'],
  ['antecedencia_max_dias', '90', 'Quantos dias à frente se pode reservar.'],
  ['duracao_max_min', '300', 'Duração máxima de uma reserva, em minutos.'],
  ['max_reservas_ativas', '10', 'Máximo de reservas futuras ativas por e-mail.'],
  ['email_copia', '', 'E-mail que recebe cópia de cada reserva e cancelamento (opcional).'],
  ['reservas_abertas', 'sim', 'Escreva "não" para suspender novas reservas.']
];

var DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

/* ------------------------------------------------------------------ */
/* Configuração inicial: rode uma vez pelo editor (botão Executar).    */
/* ------------------------------------------------------------------ */
function configurar() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var r = ss.getSheetByName(ABA_RESERVAS) || ss.insertSheet(ABA_RESERVAS);
  if (r.getLastRow() === 0) {
    r.appendRow(CABECALHO);
    r.setFrozenRows(1);
    r.getRange(1, 1, 1, CABECALHO.length).setFontWeight('bold');
  }
  var c = ss.getSheetByName(ABA_CONFIG) || ss.insertSheet(ABA_CONFIG);
  if (c.getLastRow() === 0) {
    c.appendRow(['parametro', 'valor', 'explicacao']);
    CONFIG_PADRAO.forEach(function (l) { c.appendRow(l); });
    c.setFrozenRows(1);
    c.getRange(1, 1, 1, 3).setFontWeight('bold');
    c.getRange(2, 2, CONFIG_PADRAO.length, 1).setNumberFormat('@');
  }
  ss.setSpreadsheetTimeZone(TZ);
  var padrao = ss.getSheetByName('Página1') || ss.getSheetByName('Sheet1');
  if (padrao && padrao.getLastRow() === 0 && ss.getSheets().length > 2) ss.deleteSheet(padrao);
  return 'Planilha configurada.';
}

/* ------------------------------------------------------------------ */
/* Web app                                                            */
/* ------------------------------------------------------------------ */
function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.acao === 'cancelar') return paginaCancelamento_(cancelar_(p.id, p.token));
    if (p.acao === 'reservas') return json_(listarReservas_(p.data));
    return json_({ ok: true, servico: 'reservas-ifes-vv' });
  } catch (err) {
    if (p.acao === 'cancelar') return paginaCancelamento_({ ok: false, msg: err.message });
    return json_({ ok: false, erro: err.message });
  }
}

function doPost(e) {
  var dados;
  try { dados = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return json_({ ok: false, erro: 'Pedido inválido.' }); }
  try {
    if (dados.acao === 'reservar') return json_(reservar_(dados));
    return json_({ ok: false, erro: 'Ação desconhecida.' });
  } catch (err) {
    return json_({ ok: false, erro: err.message });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------------ */
/* Leitura                                                            */
/* ------------------------------------------------------------------ */
function config_() {
  var out = {};
  CONFIG_PADRAO.forEach(function (l) { out[l[0]] = l[1]; });
  var c = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_CONFIG);
  if (c && c.getLastRow() > 1) {
    c.getRange(2, 1, c.getLastRow() - 1, 2).getValues().forEach(function (l) {
      if (l[0]) out[String(l[0]).trim()] = textoData_(l[1]);
    });
  }
  return out;
}

// Células de data viram texto AAAA-MM-DD; o resto vira texto aparado.
function textoData_(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  return String(v === null || v === undefined ? '' : v).trim();
}

function linhas_() {
  var r = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA_RESERVAS);
  if (!r) throw new Error('Rode a função configurar() primeiro.');
  var n = r.getLastRow() - 1;
  if (n <= 0) return { aba: r, linhas: [] };
  var v = r.getRange(2, 1, n, CABECALHO.length).getValues();
  v.forEach(function (l) { l[COL.data] = textoData_(l[COL.data]); });
  return { aba: r, linhas: v };
}

function listarReservas_(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data || ''))) return { ok: false, erro: 'Data inválida.' };
  var lista = linhas_().linhas
    .filter(function (l) { return l[COL.data] === data && l[COL.status] === 'ativa'; })
    .map(function (l) {
      return { sala: l[COL.sala_cod], inicio: Number(l[COL.inicio]), fim: Number(l[COL.fim]),
        nome: l[COL.nome], finalidade: l[COL.finalidade] };
    });
  return { ok: true, data: data, reservas: lista };
}

function ocupacao_(url) {
  var cache = CacheService.getScriptCache();
  var chave = 'ocup_' + Utilities.base64EncodeWebSafe(url).slice(0, 200);
  var txt = cache.get(chave);
  if (!txt) {
    var resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (resp.getResponseCode() !== 200) throw new Error('Não consegui ler o arquivo de aulas fixas (' + resp.getResponseCode() + ').');
    txt = resp.getContentText();
    try { cache.put(chave, txt, 21600); } catch (e) { /* arquivo grande demais para o cache: segue sem cache */ }
  }
  return JSON.parse(txt);
}

/* ------------------------------------------------------------------ */
/* Reserva                                                            */
/* ------------------------------------------------------------------ */
function hojeSP_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }

function diaDaSemana_(data) { // 0 = domingo
  var p = data.split('-').map(Number);
  return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay();
}

function somaDias_(data, n) {
  var p = data.split('-').map(Number);
  var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n));
  return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2);
}

function hm_(m) { return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); }

function dataBR_(d) { var p = d.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }

function limpa_(s, max) { return String(s === null || s === undefined ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max); }

function validar_(d, cfg) {
  if (String(cfg.reservas_abertas).toLowerCase().replace('ã', 'a') === 'nao') return 'As reservas estão suspensas no momento.';
  if (!d.nome || d.nome.length < 3) return 'Informe seu nome.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'Informe um e-mail válido.';
  var dom = String(cfg.dominio_email || '').toLowerCase().replace(/^@/, '');
  if (dom && d.email.split('@')[1] !== dom) return 'Use seu e-mail @' + dom + '.';
  if (!d.finalidade || d.finalidade.length < 3) return 'Informe a finalidade da reserva.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.data) || somaDias_(d.data, 0) !== d.data) return 'Data inválida.';
  var hoje = hojeSP_();
  if (d.data < hoje) return 'Não é possível reservar uma data que já passou.';
  var max = parseInt(cfg.antecedencia_max_dias, 10) || 90;
  if (d.data > somaDias_(hoje, max)) return 'Só é possível reservar com até ' + max + ' dias de antecedência.';
  if (!cfg.inicio_semestre || !cfg.fim_semestre) return 'Período do semestre não definido. Avise o responsável pelas reservas.';
  if (d.data < cfg.inicio_semestre || d.data > cfg.fim_semestre)
    return 'Reservas só para o semestre ' + (cfg.semestre || '') + ', de ' + dataBR_(cfg.inicio_semestre) + ' a ' + dataBR_(cfg.fim_semestre) + '.';
  if (diaDaSemana_(d.data) === 0) return 'Não há reservas aos domingos.';
  if (!(d.inicio >= 420 && d.fim <= 1320 && d.inicio < d.fim)) return 'Horário inválido (das 7:00 às 22:00).';
  if (d.inicio % 5 || d.fim % 5) return 'Horário inválido.';
  var dur = parseInt(cfg.duracao_max_min, 10) || 300;
  if (d.fim - d.inicio > dur) return 'A reserva pode ter no máximo ' + hm_(dur) + ' h.';
  return null;
}

function reservar_(entrada) {
  var d = {
    sala: limpa_(entrada.sala, 10).toUpperCase(),
    data: limpa_(entrada.data, 10),
    inicio: Number(entrada.inicio),
    fim: Number(entrada.fim),
    nome: limpa_(entrada.nome, 80),
    email: limpa_(entrada.email, 120).toLowerCase(),
    finalidade: limpa_(entrada.finalidade, 200)
  };
  var cfg = config_();
  var ocup;
  try { ocup = ocupacao_(cfg.url_ocupacao); }
  catch (e) { return { ok: false, erro: e.message }; }
  var per = ocup.periodo || {};
  cfg.semestre = ocup.semestre || '';
  cfg.inicio_semestre = cfg.inicio_semestre || per.inicio || '';
  cfg.fim_semestre = cfg.fim_semestre || per.fim || '';
  var erro = validar_(d, cfg);
  if (erro) return { ok: false, erro: erro };
  var sala = null;
  for (var i = 0; i < ocup.salas.length; i++) if (ocup.salas[i].cod === d.sala) sala = ocup.salas[i];
  if (!sala) return { ok: false, erro: 'Sala desconhecida.' };

  // aulas fixas: dia da semana no arquivo é 0 = segunda ... 5 = sábado
  var dsem = diaDaSemana_(d.data) - 1;
  for (var k = 0; k < sala.ev.length; k++) {
    var ev = sala.ev[k];
    if (ev[0] === dsem && ev[1] < d.fim && d.inicio < ev[2])
      return { ok: false, erro: 'A ' + sala.nome + ' tem aula das ' + hm_(ev[1]) + ' às ' + hm_(ev[2]) + ' nesse dia.' };
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, erro: 'Sistema ocupado. Tente de novo em instantes.' };
  try {
    var t = linhas_();
    var hoje = hojeSP_(), ativas = 0;
    for (var j = 0; j < t.linhas.length; j++) {
      var l = t.linhas[j];
      if (l[COL.status] !== 'ativa') continue;
      if (l[COL.sala_cod] === d.sala && l[COL.data] === d.data && Number(l[COL.inicio]) < d.fim && d.inicio < Number(l[COL.fim]))
        return { ok: false, conflito: true, erro: 'Essa sala já foi reservada das ' + hm_(Number(l[COL.inicio])) + ' às ' + hm_(Number(l[COL.fim])) + ' por ' + l[COL.nome] + '.' };
      if (String(l[COL.email]).toLowerCase() === d.email && l[COL.data] >= hoje) ativas++;
    }
    var maxAt = parseInt(cfg.max_reservas_ativas, 10) || 10;
    if (ativas >= maxAt) return { ok: false, erro: 'Você já tem ' + ativas + ' reservas futuras ativas (limite ' + maxAt + ').' };

    var id = Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss') + '-' + Math.floor(Math.random() * 9000 + 1000);
    var token = Utilities.getUuid();
    var reg = { id: id, criada_em: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'), data: "'" + d.data,
      dia_semana: DIAS[diaDaSemana_(d.data)], horario: "'" + hm_(d.inicio) + '–' + hm_(d.fim), sala_nome: sala.nome,
      nome: d.nome, email: d.email, finalidade: d.finalidade, status: 'ativa', cancelada_em: '',
      inicio: d.inicio, fim: d.fim, sala_cod: d.sala, token: token };
    t.aba.appendRow(CABECALHO.map(function (c) { return reg[c]; }));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  var link = ScriptApp.getService().getUrl() + '?acao=cancelar&id=' + encodeURIComponent(id) + '&token=' + encodeURIComponent(token);
  var quando = DIAS[diaDaSemana_(d.data)] + ', ' + dataBR_(d.data) + ', das ' + hm_(d.inicio) + ' às ' + hm_(d.fim);
  var corpo = 'Olá, ' + d.nome + '.\n\nSua reserva está confirmada:\n\n' +
    'Sala: ' + sala.nome + '\nQuando: ' + quando + '\nFinalidade: ' + d.finalidade + '\nCódigo: ' + id +
    '\n\nPara cancelar, abra este link:\n' + link +
    '\n\nSe você não fez esta reserva, use o link acima para cancelá-la.\n\nReserva de salas – Ifes Campus Vila Velha';
  var avisoEmail = '';
  try {
    var msg = { to: d.email, subject: 'Reserva confirmada: ' + sala.nome + ' – ' + dataBR_(d.data), body: corpo };
    if (cfg.email_copia) msg.bcc = cfg.email_copia;
    MailApp.sendEmail(msg);
  } catch (e) { avisoEmail = ' Não foi possível enviar o e-mail de confirmação; guarde o código ' + id + '.'; }

  return { ok: true, id: id, sala: sala.nome, quando: quando, aviso: avisoEmail };
}

/* ------------------------------------------------------------------ */
/* Cancelamento                                                       */
/* ------------------------------------------------------------------ */
function cancelar_(id, token) {
  if (!id || !token) return { ok: false, msg: 'Link de cancelamento incompleto.' };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, msg: 'Sistema ocupado. Tente de novo em instantes.' };
  try {
    var t = linhas_();
    for (var i = 0; i < t.linhas.length; i++) {
      var l = t.linhas[i];
      if (String(l[COL.id]) !== String(id)) continue;
      if (String(l[COL.token]) !== String(token)) return { ok: false, msg: 'Link de cancelamento inválido.' };
      if (l[COL.status] !== 'ativa') return { ok: true, msg: 'Esta reserva já estava cancelada.' };
      var linha = i + 2;
      t.aba.getRange(linha, COL.status + 1).setValue('cancelada');
      t.aba.getRange(linha, COL.cancelada_em + 1).setValue(Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'));
      SpreadsheetApp.flush();
      var cfg = config_();
      var desc = l[COL.sala_nome] + ', ' + dataBR_(l[COL.data]) + ', das ' + hm_(Number(l[COL.inicio])) + ' às ' + hm_(Number(l[COL.fim]));
      if (cfg.email_copia) {
        try { MailApp.sendEmail(cfg.email_copia, 'Reserva cancelada: ' + desc, 'Reserva ' + id + ' de ' + l[COL.nome] + ' foi cancelada.\n' + desc); } catch (e) { }
      }
      return { ok: true, msg: 'Reserva cancelada: ' + desc + '.' };
    }
    return { ok: false, msg: 'Reserva não encontrada.' };
  } finally {
    lock.releaseLock();
  }
}

function paginaCancelamento_(r) {
  var cor = r.ok ? '#107c10' : '#d64554';
  var html = '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Reserva de salas</title></head><body style="font-family:system-ui,Arial,sans-serif;max-width:560px;margin:40px auto;padding:0 16px">' +
    '<h2 style="color:' + cor + '">' + (r.ok ? 'Pronto' : 'Não foi possível') + '</h2><p>' +
    String(r.msg).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }) +
    '</p><p><a href="https://jacarenema.github.io/index/horarios/">Voltar aos horários</a></p></body></html>';
  return HtmlService.createHtmlOutput(html).setTitle('Reserva de salas');
}
