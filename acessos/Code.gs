/**
 * Contador de acessos das publicações – Grupo JACARENEMA
 * Os números ficam numa planilha Google (ver LEIAME.md).
 *
 * Guarda só a soma por dia: data, publicação, tipo de ação e quantidade.
 * Nenhum dado de quem acessou (IP, nome, e-mail) é registrado.
 */

// Código da planilha (trecho do endereço entre /d/ e /edit).
// Pode ficar vazio se o script foi criado pelo menu Extensões da própria planilha.
var PLANILHA_ID = '';

var TZ = 'America/Sao_Paulo';
var ABA = 'Acessos';
var CABECALHO = ['data', 'publicacao', 'acao', 'quantidade'];
var ACOES = ['acesso', 'download', 'citacao'];
var MAX_LINHAS_POR_DIA = 300; // proteção contra envio de códigos inventados

function planilha_() {
  return PLANILHA_ID ? SpreadsheetApp.openById(PLANILHA_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

/* Rode uma vez pelo editor (botão Executar). */
function configurar() {
  var ss = planilha_();
  var aba = ss.getSheetByName(ABA) || ss.insertSheet(ABA);
  if (aba.getLastRow() === 0) {
    aba.getRange('A:C').setNumberFormat('@');
    aba.appendRow(CABECALHO);
    aba.setFrozenRows(1);
    aba.getRange(1, 1, 1, CABECALHO.length).setFontWeight('bold');
  }
  ss.setSpreadsheetTimeZone(TZ);
  return 'Planilha configurada.';
}

function doGet() {
  try {
    var cache = CacheService.getScriptCache();
    var texto = cache.get('totais');
    if (!texto) {
      texto = JSON.stringify(totais_());
      cache.put('totais', texto, 60);
    }
    return saida_(texto);
  } catch (err) {
    return saida_(JSON.stringify({ ok: false, erro: err.message }));
  }
}

function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var id = String(d.id || '');
    var acao = String(d.acao || '');
    if (!/^[a-z0-9-]{3,60}$/.test(id) || ACOES.indexOf(acao) < 0) throw new Error('Pedido inválido.');
    somar_(id, acao);
    return saida_('{"ok":true}');
  } catch (err) {
    return saida_(JSON.stringify({ ok: false, erro: err.message }));
  }
}

function saida_(texto) {
  return ContentService.createTextOutput(texto).setMimeType(ContentService.MimeType.JSON);
}

function data_(v) {
  return v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v);
}

function aba_() {
  var aba = planilha_().getSheetByName(ABA);
  if (!aba) throw new Error('Rode a função configurar() primeiro.');
  return aba;
}

/* Soma 1 na linha de hoje daquela publicação e ação, ou cria a linha. */
function somar_(id, acao) {
  var trava = LockService.getScriptLock();
  trava.waitLock(10000);
  try {
    var aba = aba_();
    var hoje = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
    var ultima = aba.getLastRow();
    var n = Math.min(ultima - 1, MAX_LINHAS_POR_DIA);
    var doDia = 0;
    if (n > 0) {
      var inicio = ultima - n + 1;
      var linhas = aba.getRange(inicio, 1, n, 4).getValues();
      for (var i = n - 1; i >= 0; i--) {
        if (data_(linhas[i][0]) !== hoje) continue;
        doDia++;
        if (linhas[i][1] === id && linhas[i][2] === acao) {
          aba.getRange(inicio + i, 4).setValue(Number(linhas[i][3]) + 1);
          return;
        }
      }
    }
    if (doDia >= MAX_LINHAS_POR_DIA) throw new Error('Limite diário atingido.');
    aba.appendRow([hoje, id, acao, 1]);
  } finally {
    SpreadsheetApp.flush();
    trava.releaseLock();
  }
}

/* { ok, desde, itens: { id: {acesso, download, citacao} }, meses: { 'AAAA-MM': { id: n } } }
   Em "meses" entram acessos e downloads; citações copiadas ficam só em "itens". */
function totais_() {
  var aba = aba_();
  var r = { ok: true, desde: null, itens: {}, meses: {} };
  if (aba.getLastRow() < 2) return r;
  aba.getRange(2, 1, aba.getLastRow() - 1, 4).getValues().forEach(function (l) {
    var data = data_(l[0]), id = String(l[1]), acao = String(l[2]), n = Number(l[3]) || 0;
    if (!id || ACOES.indexOf(acao) < 0) return;
    if (!r.desde || data < r.desde) r.desde = data;
    var item = r.itens[id] || (r.itens[id] = { acesso: 0, download: 0, citacao: 0 });
    item[acao] += n;
    if (acao === 'citacao') return;
    var mes = data.slice(0, 7);
    var m = r.meses[mes] || (r.meses[mes] = {});
    m[id] = (m[id] || 0) + n;
  });
  return r;
}
