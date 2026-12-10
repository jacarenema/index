# Horários – Ifes Campus Vila Velha

Cada semestre fica numa pasta própria (`2027-1/`, `2027-2/`, ...) com:

- `index.html` – painel (horários de professor, turma e sala; consulta e reserva de salas);
- `ocupacao.json` – aulas fixas de cada sala, usadas pelo script de reservas para impedir reserva em horário de aula.

A lista de semestres fica em `index.html` desta pasta.

## Reservas

As reservas ficam numa planilha Google, com o script `reservas/Code.gs`.
O endereço do script vai em `reservas-config.js` (vale para todos os semestres).

O período em que se pode reservar fica no campo `periodo` do `ocupacao.json` de cada semestre
(e na constante `PERIODO` do `index.html`).

Ao publicar um semestre novo, na aba **Config** da planilha, mude `url_ocupacao` para o
`ocupacao.json` do novo semestre. As células `inicio_semestre` e `fim_semestre` da Config só
precisam ser preenchidas para mudar o período sem mexer no site.
