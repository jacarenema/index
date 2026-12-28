/*
  PUBLICAÇÕES DO GRUPO JACARENEMA
  ================================
  Para incluir um trabalho novo, copie um bloco { ... } e preencha os campos.

  id:       código único da obra (minúsculas, números e hífens), usado no contador de acessos. Não mude depois.
  tipo:     "periodico"   artigo em revista
            "anais"       trabalho em anais de evento
            "capitulo"    capítulo de livro
            "academico"   tese, dissertação ou outro trabalho acadêmico
            "manuscrito"  artigo ainda não publicado (preprint / manuscrito)
            "material"    material didático / produto educacional (aparece em "Materiais desenvolvidos")
  capa:     (material) imagem da capa; arquivos: lista de ["Rótulo", "caminho"] para downloads; rotuloLink: texto do botão do link.
  autores:  "Sobrenome, Iniciais" — na ordem do artigo. Use "et al." no fim se a lista for incompleta.
  titulo:   pode usar <sub> e <sup> para fórmulas químicas.
  doi:      só o código, sem "https://doi.org/".
  pdf:      caminho do arquivo dentro da pasta artigos/ (ex.: "artigos/meu-artigo.pdf"). Deixe "" se não houver.
  link:     endereço alternativo (arXiv, Zenodo, repositório) quando não houver DOI.
  temas:    palavras-chave curtas, usadas como marcadores.
  resumo:   opcional; aparece no botão "Resumo".
*/
window.PUBLICACOES = [
  {
    id: "a-ultima-casa-acesa",
    tipo: "material",
    ano: 2026,
    autores: ["Bolzan, M. S."],
    titulo: "A Última Casa Acesa. Um livro-jogo sobre o que o mundo esqueceu",
    veiculo: "Livro-jogo de Física e Química para o Ensino Médio (e-book, em breve na Amazon)",
    editora: "Grupo Jacarenema/Ifes",
    doi: "",
    capa: "a-ultima-casa-acesa/capa.jpg",
    link: "a-ultima-casa-acesa/",
    rotuloLink: "Adquirir livro",
    arquivos: [["Jogar o começo", "a-ultima-casa-acesa/jogar/index.html"], ["Ficha de jogo", "a-ultima-casa-acesa/ficha/index.html"]],
    temas: ["Ensino de Física", "Ensino de Química", "Gamificação", "Livro-jogo"],
    resumo: "Faz quarenta e três anos que o mundo se apagou, e quase ninguém sabe ler. Quem joga aprendeu as letras em segredo e foge com um pedaço de livro, enquanto alguém de capa cinza segue os seus passos. Para devolver a luz às vilas, precisa reunir cinco cadernos e resolver problemas de energia, indução eletromagnética, transmissão elétrica, refrigeração e equilíbrio químico. São 408 seções, 20 desafios, 6 missões, combates com dados e 6 finais."
  },
  {
    id: "the-last-lit-house",
    tipo: "material",
    ano: 2026,
    autores: ["Bolzan, M. S."],
    titulo: "The Last Lit House. A gamebook about what the world forgot",
    veiculo: "Edição em inglês de A Última Casa Acesa (e-book, em breve na Amazon)",
    editora: "Grupo Jacarenema/Ifes",
    doi: "",
    capa: "the-last-lit-house/capa.jpg",
    link: "the-last-lit-house/",
    rotuloLink: "Get the book",
    arquivos: [["Play the beginning", "the-last-lit-house/play/index.html"], ["Game sheet", "the-last-lit-house/sheet/index.html"]],
    temas: ["Ensino de Física", "Ensino de Química", "Gamificação", "Livro-jogo", "Inglês"],
    resumo: "Forty-three years ago, the world went dark, and almost no one can read. You learned to read in secret, and now you’re on the run with a piece of a book. To bring back the light, you must gather five notebooks and solve problems on energy, electromagnetic induction, power transmission, refrigeration, and chemical equilibrium. 408 sections, 20 challenges, and 6 endings."
  },
  {
    id: "cronicas-do-largo",
    tipo: "material",
    ano: 2026,
    autores: ["Bolzan, M. S."],
    titulo: "Crônicas do Largo. A Profecia Rasgada",
    veiculo: "Romance de fantasia (e-book, em breve na Amazon)",
    editora: "Grupo Jacarenema/Ifes",
    doi: "",
    capa: "cronicas-do-largo/capa.jpg",
    link: "cronicas-do-largo/",
    rotuloLink: "Adquirir livro",
    arquivos: [],
    temas: ["Literatura", "Fantasia", "Romance"],
    resumo: "Dália tinha nove anos quando um homem saiu do poço da vila e pediu, com toda a educação, que ninguém se mexesse. O nome dele é Orvane, e faz trezentos anos que ele não morre. Trinta e um anos depois, o filho de Dália foge de noite com uma cabra, uma profecia bordada num pano rasgado e nenhum talento para lutar. Ivo tropeça nas próprias botas. Só sabe ouvir. Romance de fantasia, com mapa, árvores genealógicas e 50 ilustrações. Para jovens a partir de 13 anos e para adultos."
  },
  {
    id: "chronicles-of-the-wide",
    tipo: "material",
    ano: 2026,
    autores: ["Bolzan, M. S."],
    titulo: "Chronicles of the Wide. The Torn Prophecy",
    veiculo: "Edição em inglês do romance Crônicas do Largo (e-book, em breve na Amazon)",
    editora: "Grupo Jacarenema/Ifes",
    doi: "",
    capa: "chronicles-of-the-wide/capa.jpg",
    link: "chronicles-of-the-wide/",
    rotuloLink: "Get the book",
    arquivos: [],
    temas: ["Literatura", "Fantasia", "Romance", "Inglês"],
    resumo: "Dália was nine years old when a man came up out of the village well and asked, with perfect courtesy, that nobody move. His name is Orvane, and for three hundred years he hasn’t died. Thirty-one years later, Dália’s son runs away in the night with a goat, a prophecy embroidered on a torn cloth, and no talent for fighting. Ivo trips over his own boots. All he knows how to do is listen. A fantasy novel with a map, family trees, and 50 illustrations. For readers 13 and up."
  },
  {
    id: "a-profecia-rasgada",
    tipo: "material",
    ano: 2026,
    autores: ["Bolzan, M. S."],
    titulo: "A Profecia Rasgada. O livro-jogo de Crônicas do Largo",
    veiculo: "Livro-jogo de fantasia (e-book, em breve na Amazon)",
    editora: "Grupo Jacarenema/Ifes",
    doi: "",
    capa: "a-profecia-rasgada/capa.jpg",
    link: "a-profecia-rasgada/",
    rotuloLink: "Adquirir livro",
    arquivos: [["Ficha de jogo", "a-profecia-rasgada/ficha/index.html"]],
    temas: ["Literatura", "Fantasia", "Livro-jogo"],
    resumo: "Desta vez, quem vai é você. Você é Ivo, tem treze anos e vai contra um homem que não morre há trezentos. Escolha o caminho, role os dados, reúna amigos e junte os pedaços dos nomes que Orvane escondeu. Todo feitiço tem um preço, e ele fica menor quando há mais mãos para dividir. 368 seções e 30 finais. Para jogar, você precisa de dois dados e da ficha, que também faz as contas no celular. Para jovens a partir de 13 anos."
  },
  {
    id: "the-torn-prophecy",
    tipo: "material",
    ano: 2026,
    autores: ["Bolzan, M. S."],
    titulo: "The Torn Prophecy. The Chronicles of the Wide gamebook",
    veiculo: "Edição em inglês do livro-jogo A Profecia Rasgada (e-book, em breve na Amazon)",
    editora: "Grupo Jacarenema/Ifes",
    doi: "",
    capa: "the-torn-prophecy/capa.jpg",
    link: "the-torn-prophecy/",
    rotuloLink: "Get the book",
    arquivos: [["Game sheet", "the-torn-prophecy/sheet/index.html"]],
    temas: ["Literatura", "Fantasia", "Livro-jogo", "Inglês"],
    resumo: "This time, the one who goes is you. You are Ivo, you’re thirteen, and you’re up against a man who hasn’t died in three hundred years. Choose your path, roll the dice, gather friends, and put together the pieces of the names Orvane has hidden. Every spell has a price, and the price gets smaller when there are more hands to share it. 368 sections and 30 endings. To play, you need two dice and the adventure sheet, which also does the math on your phone. For readers 13 and up."
  },
  {
    id: "a-maquina",
    tipo: "material",
    ano: 2026,
    autores: ["Paganini, É. R.", "Bolzan, M. S."],
    titulo: "A Máquina: Correntes do Tempo. Um livro-jogo de eletricidade",
    veiculo: "Livro-jogo para o Ensino Médio (versões web, impressa e e-book)",
    editora: "Grupo Jacarenema/Ifes",
    doi: "",
    capa: "a-maquina/capa.jpg",
    link: "a-maquina/",
    rotuloLink: "Jogar online",
    arquivos: [["Livro (PDF)", "a-maquina/baixar/A-Maquina-Correntes-do-Tempo.pdf"],
               ["E-book (EPUB)", "a-maquina/baixar/A-Maquina-Correntes-do-Tempo.epub"],
               ["Guia do professor", "a-maquina/baixar/A-Maquina-Guia-do-Professor.pdf"],
               ["Calculadora de notas (professor)", "a-maquina/calculadora.html"]],
    temas: ["Ensino de Física", "Gamificação", "Eletrodinâmica", "Livro-jogo"],
    resumo: "Um cientista de 2189 cai em Nova York, em 1890, no meio da Guerra das Correntes entre Edison e Westinghouse. Para voltar para casa, o estudante precisa consertar cinco componentes da máquina do tempo resolvendo problemas de Lei de Ohm, resistividade, associação de resistores, potência, energia e segurança elétrica. São 183 seções, 14 desafios, 3 missões de investigação individuais e 4 finais. A versão online preenche a ficha do jogador automaticamente e permite imprimi-la no fim."
  },
  {
    id: "ensinando-fisica-gamificacao-2016",
    tipo: "anais",
    ano: 2016,
    autores: ["Paganini, É. R.", "Bolzan, M. S."],
    titulo: "Ensinando Física através da gamificação",
    veiculo: "Blucher Physics Proceedings",
    volume: "3", numero: "1", paginas: "16-20",
    editora: "Editora Blucher",
    doi: "10.5151/phypro-vii-efa-004",
    temas: ["Ensino de Física", "Gamificação"]
  },
  {
    id: "susceptibilidade-juncoes-2016",
    tipo: "anais",
    ano: 2016,
    autores: ["Bolzan, M. S."],
    titulo: "Susceptibilidade magnética e a distribuição de tamanhos das junções intergranulares em supercondutores policristalinos Hg,Re-1223",
    veiculo: "Blucher Physics Proceedings",
    volume: "3", numero: "1", paginas: "69-72",
    editora: "Editora Blucher",
    doi: "10.5151/phypro-vii-efa-018",
    temas: ["Supercondutividade", "Junções intergranulares"]
  },
  {
    id: "smbacuo-fault-current-limiter-2015",
    tipo: "periodico",
    ano: 2015,
    autores: ["Passos, C. A. C.", "Bolzan, M. S.", "Orlando, M. T. D.", "Capucho, I. M.", "Abilio, V. T.", "Machado, L. C.", "Passamai Jr., J. L."],
    titulo: "Performance of a polycrystalline SmBaCuO superconducting fault current limiter",
    veiculo: "Journal of Superconductivity and Novel Magnetism",
    volume: "28", numero: "10", paginas: "2945-2952",
    editora: "Springer",
    doi: "10.1007/s10948-015-3141-3",
    temas: ["Supercondutividade", "Limitador de corrente"]
  },
  {
    id: "critical-current-model-2015",
    tipo: "periodico",
    ano: 2015,
    autores: ["Bolzan, M. S.", "Orlando, M. T. D.", "Passos, C. A. C."],
    titulo: "Critical current model for polycrystalline compounds with an intrinsic solid solution of two mixed superconductor phases",
    veiculo: "Journal of Superconductivity and Novel Magnetism",
    volume: "28", numero: "7", paginas: "1875-1880",
    editora: "Springer",
    doi: "10.1007/s10948-015-3042-5",
    temas: ["Supercondutividade", "Corrente crítica", "Modelagem"]
  },
  {
    id: "oxygen-doping-hgre-2014",
    tipo: "periodico",
    ano: 2014,
    autores: ["Passos, C. A. C.", "Rocha, J. R.", "Bolzan, M. S."],
    titulo: "Effects of oxygen doping on the transport properties of Hg<sub>0.82</sub>Re<sub>0.18</sub>Ba<sub>2</sub>Ca<sub>2</sub>Cu<sub>3</sub>O<sub>8+δ</sub> superconducting polycrystals",
    veiculo: "Advanced Materials Research",
    volume: "975", numero: "", paginas: "95-100",
    editora: "Trans Tech Publications",
    doi: "10.4028/www.scientific.net/AMR.975.95",
    temas: ["Supercondutividade", "Propriedades de transporte"]
  },
  {
    id: "transport-critical-current-2012",
    tipo: "capitulo",
    ano: 2012,
    autores: ["Passos, C. A. C.", "Bolzan, M. S.", "Orlando, M. T. D.", "Belich Jr., H.", "Passamai Jr., J. L.", "et al."],
    titulo: "A description of the transport critical current behavior of polycrystalline superconductors under the applied magnetic field",
    veiculo: "Superconductors – Materials, Properties and Applications",
    volume: "", numero: "", paginas: "",
    editora: "InTech",
    doi: "10.5772/50429",
    temas: ["Supercondutividade", "Corrente crítica"]
  },
  {
    id: "modelagem-corrente-critica-2010",
    tipo: "academico",
    ano: 2010,
    autores: ["Bolzan, M. S."],
    titulo: "Modelagem computacional da corrente crítica em supercondutores policristalinos do tipo HgRe-1223",
    veiculo: "",
    volume: "", numero: "", paginas: "",
    editora: "",
    doi: "",
    temas: ["Supercondutividade", "Modelagem computacional"]
  }

  /* Exemplo de manuscrito não publicado (apague as barras e asteriscos para usar):
  ,{
    id: "titulo-do-manuscrito-2026",
    tipo: "manuscrito",
    ano: 2026,
    autores: ["Bolzan, M. S."],
    titulo: "Título do manuscrito",
    veiculo: "Manuscrito não revisado por pares",
    doi: "",
    pdf: "artigos/titulo-do-manuscrito.pdf",
    link: "",
    temas: ["IA para ciência"],
    resumo: "Resumo do trabalho."
  }
  */
];
