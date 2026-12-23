// Contador de acessos: registra cliques e lê os totais da planilha Google.
window.Acessos = (function () {
  const API = window.ACESSOS_API || '';
  const conta = location.hostname === window.ACESSOS_SITE;

  // Cada navegador conta no máximo uma vez por dia para a mesma publicação e ação.
  function jaContou(chave) {
    try {
      const hoje = new Date().toLocaleDateString('sv-SE');
      const g = JSON.parse(localStorage.getItem('acessos') || '{}');
      if (g.dia !== hoje) { g.dia = hoje; g.feitos = []; }
      if (g.feitos.includes(chave)) return true;
      g.feitos.push(chave);
      localStorage.setItem('acessos', JSON.stringify(g));
    } catch (e) { /* sem armazenamento: conta normalmente */ }
    return false;
  }

  // acao: "acesso", "download" ou "citacao". Devolve true se contou.
  function registrar(id, acao) {
    if (!API || !conta || !id || jaContou(id + ':' + acao)) return false;
    const corpo = JSON.stringify({ id, acao });
    if (!(navigator.sendBeacon && navigator.sendBeacon(API, corpo))) {
      fetch(API, { method: 'POST', mode: 'no-cors', keepalive: true, body: corpo }).catch(() => {});
    }
    return true;
  }

  async function carregar() {
    const r = await fetch(API);
    const j = await r.json();
    if (!j.ok) throw new Error(j.erro || 'Falha ao ler os acessos');
    return j;
  }

  return { ativo: !!API, registrar, carregar };
})();
