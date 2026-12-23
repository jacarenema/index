# Contador de acessos das publicações

Conta os cliques em cada publicação de `publicacoes.html` e mostra o resumo em `estatisticas.html`.
Os números ficam numa planilha Google, na aba **Acessos**: uma linha por dia, publicação e ação.

## Ativar (uma vez)

1. Crie uma planilha em <https://sheets.new> com o nome "Acessos – Publicações JACARENEMA".
2. Abra **Extensões > Apps Script**, apague o que houver e cole o conteúdo de `Code.gs`. Salve.
3. Escolha a função `configurar`, clique em **Executar** e autorize.
4. Clique em **Implantar > Nova implantação**, tipo **App da Web**:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
5. Copie o endereço que termina em `/exec` e cole em `ACESSOS_API`, no arquivo `js/acessos-config.js`.

Enquanto `ACESSOS_API` estiver vazio, o site não mostra contador nem estatísticas.

## O que é contado

- `acesso`: clique no título, na capa, no DOI ou no link da obra.
- `download`: clique em PDF, EPUB e outros arquivos.
- `citacao`: cópia da citação ABNT ou do BibTeX.

O mesmo navegador conta uma vez por dia para cada publicação e ação. Quem abre a obra por um
endereço direto, sem passar pela página de publicações, não entra na conta.

## Publicação nova

Todo bloco em `js/publicacoes-dados.js` precisa de um `id` próprio (letras minúsculas, números e
hífens). Não mude o `id` depois de publicado: é ele que liga a obra aos seus números.
