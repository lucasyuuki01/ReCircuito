/* =========================================================
   ReCircuito · interações da página
   1. Menu para celular
   2. Classificador "Isto é lixo eletrônico?"
   3. Lista de verificação com progresso
   4. Perguntas que abrem e fecham (acordeão)
   5. Botão de voltar ao topo
   6. Contadores dos indicadores
   7. Destaque da seção atual no menu
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* ---------- 1. Menu para celular ---------- */
  const menuBotao = document.querySelector(".menu-botao");
  const menu = document.getElementById("menu");

  function fecharMenu() {
    menu.classList.remove("aberto");
    menuBotao.setAttribute("aria-expanded", "false");
    menuBotao.setAttribute("aria-label", "Abrir menu");
  }

  menuBotao.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    menuBotao.setAttribute("aria-expanded", String(aberto));
    menuBotao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  });

  // Ao escolher uma seção, o menu fecha sozinho
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", fecharMenu));

  // A tecla Esc também fecha o menu
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("aberto")) {
      fecharMenu();
      menuBotao.focus();
    }
  });


  /* ---------- 2. Classificador ---------- */
  // Cada objeto tem: se é lixo eletrônico, o veredito e a orientação
  const itens = {
    celular: {
      eletronico: true,
      texto: "Pequeno equipamento de TI e telecomunicações. Antes de entregar, faça backup, saia das contas, restaure de fábrica e tire o chip."
    },
    carregador: {
      eletronico: true,
      texto: "Cabos, carregadores e fontes também contam. Junte todos em uma caixa e leve a um ponto de entrega voluntária."
    },
    pilha: {
      eletronico: true,
      texto: "Pilhas e baterias têm um sistema de coleta próprio. Leve a um coletor de pilhas, que costuma ficar em supermercados e lojas, ou ao ecoponto."
    },
    lampada: {
      eletronico: true,
      texto: "Lâmpadas fluorescentes contêm mercúrio e têm logística reversa própria pela Lei nº 12.305/2010. Não quebre: embale e leve a um ponto de coleta."
    },
    fone: {
      eletronico: true,
      texto: "Fones com ou sem fio são lixo eletrônico. Os sem fio têm bateria interna: nunca jogue no lixo comum."
    },
    secador: {
      eletronico: true,
      texto: "Tudo o que liga na tomada é eletroeletrônico. Secadores entram na categoria de pequenos equipamentos."
    },
    caixa: {
      eletronico: false,
      texto: "A caixa de papelão e os manuais de papel vão na coleta seletiva de recicláveis, não no ponto de lixo eletrônico."
    },
    vape: {
      eletronico: true,
      texto: "O Global E-waste Monitor 2024 inclui cigarros eletrônicos entre os pequenos equipamentos. Eles têm bateria de lítio e não podem ir no lixo comum."
    }
  };

  const botoesObjeto = document.querySelectorAll(".objeto");
  const resposta = document.getElementById("resposta");

  botoesObjeto.forEach((botao) => {
    botao.setAttribute("aria-pressed", "false");

    botao.addEventListener("click", () => {
      const item = itens[botao.dataset.item];

      // Marca só o botão escolhido
      botoesObjeto.forEach((b) => b.setAttribute("aria-pressed", "false"));
      botao.setAttribute("aria-pressed", "true");

      // Monta a resposta com segurança (textContent não interpreta HTML)
      resposta.innerHTML = "";
      const veredito = document.createElement("p");
      veredito.className = "resposta__veredito";
      veredito.textContent = item.eletronico
        ? `Sim, ${botao.textContent.toLowerCase()} é lixo eletrônico.`
        : `Não, ${botao.textContent.toLowerCase()} não é lixo eletrônico.`;
      const orientacao = document.createElement("p");
      orientacao.textContent = item.texto;
      resposta.append(veredito, orientacao);

      // Reinicia a animação de "carimbo"
      resposta.classList.remove("resposta--mostrar");
      void resposta.offsetWidth;
      resposta.classList.add("resposta--mostrar");
    });
  });


  /* ---------- 3. Lista de verificação ---------- */
  const checklist = document.getElementById("checklist");
  const caixas = checklist.querySelectorAll("input[type='checkbox']");
  const barra = document.getElementById("progresso-barra");
  const textoProgresso = document.getElementById("progresso-texto");

  function atualizarProgresso() {
    const total = caixas.length;
    const feitos = [...caixas].filter((c) => c.checked).length;

    caixas.forEach((c) => c.parentElement.classList.toggle("feito", c.checked));
    barra.style.width = `${(feitos / total) * 100}%`;
    checklist.classList.toggle("completo", feitos === total);
    textoProgresso.textContent = feitos === total
      ? "Tudo pronto. Seu aparelho pode ser entregue."
      : `${feitos} de ${total} itens concluídos`;
  }

  caixas.forEach((c) => c.addEventListener("change", atualizarProgresso));


  /* ---------- 4. Acordeão de perguntas ---------- */
  document.querySelectorAll(".pergunta button").forEach((botao) => {
    botao.addEventListener("click", () => {
      const painel = document.getElementById(botao.getAttribute("aria-controls"));
      const aberto = botao.getAttribute("aria-expanded") === "true";
      botao.setAttribute("aria-expanded", String(!aberto));
      painel.hidden = aberto;
    });
  });


  /* ---------- 5. Voltar ao topo ---------- */
  const voltarTopo = document.querySelector(".voltar-topo");

  function mostrarVoltarTopo() {
    voltarTopo.hidden = window.scrollY < 600;
  }
  window.addEventListener("scroll", mostrarVoltarTopo, { passive: true });
  mostrarVoltarTopo();


  /* ---------- 6. Contadores dos indicadores ---------- */
  // O número cresce de 0 até o valor real quando o cartão aparece na tela.
  // O valor final já está escrito no HTML, então sem JavaScript o dado continua correto.
  const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const contadores = document.querySelectorAll(".contador");

  function formatar(valor, casas) {
    return valor.toLocaleString("pt-BR", {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas
    });
  }

  function animarContador(el) {
    const alvo = parseFloat(el.dataset.alvo);
    const casas = parseInt(el.dataset.casas, 10);
    const duracao = 1200;
    const inicio = performance.now();

    function passo(agora) {
      const t = Math.min((agora - inicio) / duracao, 1);
      const suave = 1 - Math.pow(1 - t, 3);
      el.textContent = formatar(alvo * suave, casas);
      if (t < 1) requestAnimationFrame(passo);
      else el.textContent = formatar(alvo, casas);
    }
    requestAnimationFrame(passo);
  }

  if (!reduzirMovimento && "IntersectionObserver" in window) {
    const observador = new IntersectionObserver((entradas, obs) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          animarContador(entrada.target);
          obs.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.6 });
    contadores.forEach((c) => observador.observe(c));
  }


  /* ---------- 7. Seção atual destacada no menu ---------- */
  const links = menu.querySelectorAll("a");
  const secoes = [...links].map((l) => document.querySelector(l.getAttribute("href")));

  if ("IntersectionObserver" in window) {
    const observadorSecao = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          links.forEach((l) => l.classList.toggle("ativo", l.getAttribute("href") === `#${entrada.target.id}`));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secoes.forEach((s) => s && observadorSecao.observe(s));
  }
});


/* =========================================================
   VERSÃO 2
   8. Barra de progresso de leitura
   9. Celular desmontado
   10. Mapa dos Ecopontos (Leaflet + OpenStreetMap)
   11. Quiz
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {

  /* ---------- 8. Barra de leitura ---------- */
  const barraLeitura = document.getElementById("barra-leitura");
  const atualizarLeitura = () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    barraLeitura.style.width = `${total > 0 ? (window.scrollY / total) * 100 : 0}%`;
  };
  window.addEventListener("scroll", atualizarLeitura, { passive: true });
  atualizarLeitura();


  /* ---------- 9. Celular desmontado ---------- */
  const partes = {
    tela: {
      titulo: "Tela",
      materiais: ["Vidro", "Camada de toque", "Plástico"],
      texto: "A tela tem vidro e uma camada sensível ao toque. Quebrada, ela solta cacos e não pode ser separada do resto em casa.",
      alerta: "Tela trincada tem conserto. Antes de descartar, peça um orçamento."
    },
    placa: {
      titulo: "Placa de circuito",
      materiais: ["Cobre", "Ouro", "Prata", "Estanho"],
      texto: "É a parte mais valiosa. Os contatos e as trilhas usam cobre, ouro e prata, e as soldas levam estanho. Esses metais são recuperados em usinas de reciclagem.",
      alerta: "Em 2022, o lixo eletrônico do mundo tinha US$ 15 bilhões só em ouro (UIT)."
    },
    bateria: {
      titulo: "Bateria",
      materiais: ["Lítio", "Cobalto", "Grafite", "Alumínio"],
      texto: "A bateria de íons de lítio guarda muita energia num espaço pequeno. Furada ou amassada, pode esquentar e pegar fogo.",
      alerta: "Bateria estufada: não carregue, não fure e leve ao Ecoponto separada do aparelho."
    },
    modulos: {
      titulo: "Câmera, alto-falante e vibração",
      materiais: ["Ímãs de terras raras", "Cobre", "Plástico"],
      texto: "Alto-falantes e o motor de vibração usam ímãs pequenos e fortes, feitos com elementos chamados terras raras. A mineração desses elementos causa grande impacto ambiental.",
      alerta: "Reciclar reduz a necessidade de extrair novos minérios."
    },
    carcaca: {
      titulo: "Carcaça",
      materiais: ["Alumínio", "Plástico", "Vidro"],
      texto: "A estrutura externa pode ser de alumínio, plástico ou vidro, conforme o modelo. Esses materiais são separados na triagem e reciclados.",
      alerta: "Capinha e película aumentam a vida útil e adiam o descarte."
    }
  };

  const camadas = document.querySelectorAll(".camada");
  const painel = document.getElementById("painel-parte");

  function mostrarParte(g) {
    const p = partes[g.dataset.parte];
    camadas.forEach((c) => c.classList.toggle("ativa", c === g));
    painel.innerHTML = "";
    const h = document.createElement("h3"); h.textContent = p.titulo;
    const ul = document.createElement("ul"); ul.className = "materiais";
    p.materiais.forEach((m) => { const li = document.createElement("li"); li.textContent = m; ul.appendChild(li); });
    const t = document.createElement("p"); t.textContent = p.texto;
    const a = document.createElement("p"); a.className = "alerta"; a.textContent = p.alerta;
    painel.append(h, ul, t, a);
  }

  mostrarParte(document.querySelector('.camada[data-parte="placa"]'));
  camadas.forEach((g) => {
    g.addEventListener("click", () => mostrarParte(g));
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); mostrarParte(g); }
    });
  });


  /* ---------- 10. Mapa dos Ecopontos ---------- */
  // Endereços: Prefeitura de Indaiatuba, notícia de 14/05/2024.
  // Coordenadas: cruzamento das ruas no OpenStreetMap (conferido em 27/11/2026).
  const ecopontos = [
    { nome: "Ecoponto Jardim Nova Veneza", endereco: "Rua Padre Arthur Lupurini Sampaio, esquina com Rua José Vilalta", lat: -23.0972939, lng: -47.2504200 },
    { nome: "Ecoponto Jardim João Pioli", endereco: "Avenida Artes e Ofícios", lat: -23.1079, lng: -47.2401, aproximado: true,
      busca: "Avenida Artes e Ofícios, Conjunto Habitacional João Pioli, Indaiatuba, SP" },
    { nome: "Ecoponto Jardim Eldorado", endereco: "Rua Reverendo Eliseu Narciso, esquina com Rua do Badin", lat: -23.1077950, lng: -47.2082966 },
    { nome: "Ecoponto Jardim Olinda", endereco: "Rua Tamoio, esquina com Rua Valdir Ferrari", lat: -23.0768423, lng: -47.1935065 }
  ];

  const lista = document.getElementById("lista-ecopontos");
  const status = document.getElementById("mapa-status");
  const marcadores = [];
  let mapa = null;

  const rota = (p) => p.busca
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.busca)}`
    : `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;

  // Distância em linha reta entre dois pontos (fórmula de Haversine), em km
  function distanciaKm(a, b) {
    const R = 6371, rad = (g) => (g * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  // Destaca o Ecoponto i na lista e voa até ele no mapa
  function selecionar(i) {
    lista.querySelectorAll(".ecoponto").forEach((li) => li.classList.toggle("ativo", Number(li.dataset.indice) === i));
    if (mapa && marcadores[i]) {
      mapa.flyTo([ecopontos[i].lat, ecopontos[i].lng], 15, { duration: 0.8 });
      marcadores[i].openPopup();
    }
  }

  function desenharLista(ordem) {
    lista.innerHTML = "";
    ordem.forEach((i) => {
      const p = ecopontos[i];
      const li = document.createElement("li");
      li.className = "ecoponto";
      li.dataset.indice = i;
      li.tabIndex = 0;
      li.innerHTML = `
        <h3><span>${p.nome}</span>${p.distancia != null ? `<span class="distancia">${p.distancia.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km</span>` : ""}</h3>
        <p>${p.endereco}</p>
        ${p.aproximado ? '<p class="aprox">Ponto aproximado: a Prefeitura informa só a avenida.</p>' : ""}
        <a href="${rota(p)}" target="_blank" rel="noopener">Como chegar</a>`;
      li.addEventListener("click", (e) => { if (e.target.tagName !== "A") selecionar(i); });
      li.addEventListener("keydown", (e) => { if (e.key === "Enter") selecionar(i); });
      lista.appendChild(li);
    });
  }
  desenharLista(ecopontos.map((_, i) => i));

  function iniciarMapa() {
    if (typeof L === "undefined") {
      document.getElementById("mapa-erro").hidden = false;
      return;
    }
    mapa = L.map("mapa-leaflet", { scrollWheelZoom: false }).setView([-23.093, -47.222], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapa);

    ecopontos.forEach((p, i) => {
      const icone = L.divIcon({ className: "", html: `<div class="pino"><span>${i + 1}</span></div>`, iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -32] });
      const m = L.marker([p.lat, p.lng], { icon: icone, title: p.nome, alt: p.nome }).addTo(mapa);
      m.bindPopup(`<h3>${p.nome}</h3>${p.endereco}<br>Todos os dias, 7h às 19h${p.aproximado ? "<br><i>Ponto aproximado</i>" : ""}<br><a href="${rota(p)}" target="_blank" rel="noopener">Como chegar</a>`);
      m.on("click", () => {
        lista.querySelectorAll(".ecoponto").forEach((li) => li.classList.toggle("ativo", Number(li.dataset.indice) === i));
      });
      marcadores.push(m);
    });
    mapa.fitBounds(L.latLngBounds(ecopontos.map((p) => [p.lat, p.lng])).pad(0.25));

    // Rolagem do mouse só dá zoom depois de clicar no mapa
    mapa.on("click", () => mapa.scrollWheelZoom.enable());
    mapa.on("mouseout", () => mapa.scrollWheelZoom.disable());
  }
  // O script do Leaflet é carregado com "defer", então já existe aqui
  iniciarMapa();

  let marcadorVoce = null;
  document.getElementById("perto-de-mim").addEventListener("click", () => {
    if (!("geolocation" in navigator)) {
      status.textContent = "Seu navegador não oferece localização. Use a lista para escolher o Ecoponto.";
      return;
    }
    status.textContent = "Buscando sua localização...";
    navigator.geolocation.getCurrentPosition((pos) => {
      const voce = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      ecopontos.forEach((p) => { p.distancia = distanciaKm(voce, p); });
      const ordem = ecopontos.map((_, i) => i).sort((a, b) => ecopontos[a].distancia - ecopontos[b].distancia);
      desenharLista(ordem);
      const maisPerto = ecopontos[ordem[0]];
      status.textContent = `O mais perto é o ${maisPerto.nome}, a ${maisPerto.distancia.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km em linha reta.`;
      if (mapa) {
        if (marcadorVoce) marcadorVoce.remove();
        marcadorVoce = L.marker([voce.lat, voce.lng], {
          icon: L.divIcon({ className: "", html: '<div class="pino pino--voce"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }),
          title: "Você está aqui"
        }).addTo(mapa).bindTooltip("Você está aqui");
        mapa.fitBounds(L.latLngBounds([[voce.lat, voce.lng], [maisPerto.lat, maisPerto.lng]]).pad(0.3));
      }
      lista.querySelector(".ecoponto").classList.add("ativo");
    }, (erro) => {
      status.textContent = erro.code === 1
        ? "Você não permitiu a localização. Escolha o Ecoponto pela lista."
        : "Não foi possível obter sua localização. Escolha o Ecoponto pela lista.";
    }, { enableHighAccuracy: true, timeout: 10000 });
  });


  /* ---------- 11. Quiz ---------- */
  const perguntas = [
    { p: "Quanto lixo eletrônico o mundo gerou em 2022?", o: ["6,2 bilhões de kg", "62 bilhões de kg", "620 bilhões de kg"], c: 1,
      e: "Foram 62 bilhões de kg, cerca de 7,8 kg por pessoa (Global E-waste Monitor 2024)." },
    { p: "Que parte desse lixo foi coletada e reciclada formalmente?", o: ["Menos de um quarto: 22,3%", "Metade: 50%", "Quase tudo: 90%"], c: 0,
      e: "Só 22,3%, ou 13,8 bilhões de kg. O relatório projeta queda para 20% em 2030." },
    { p: "Qual foi a taxa de coleta formal do Brasil em 2022?", o: ["30%", "12%", "3%"], c: 2,
      e: "O Brasil gerou 2.443 mil toneladas e coletou formalmente 79 mil, cerca de 3%." },
    { p: "Em Indaiatuba, onde você leva um celular velho?", o: ["Na Ilha Ecológica", "No Ecoponto", "No saco de lixo reciclável"], c: 1,
      e: "Os quatro Ecopontos recebem eletroeletrônicos, todos os dias, das 7h às 19h. As Ilhas Ecológicas recebem só plástico, papelão, vidro e metal." },
    { p: "O que fazer antes de entregar o celular?", o: ["Só desligar", "Backup, sair das contas, restaurar de fábrica e tirar o chip", "Quebrar a tela para ninguém usar"], c: 1,
      e: "Restaurar de fábrica apaga contas e dados. O chip e o cartão de memória precisam ser retirados." },
    { p: "Qual metal tinha o maior valor no lixo eletrônico de 2022?", o: ["Ouro", "Ferro", "Cobre"], c: 2,
      e: "Cobre: US$ 19 bilhões. Depois vêm ferro (US$ 16 bilhões) e ouro (US$ 15 bilhões), segundo a UIT." }
  ];

  const corpo = document.getElementById("quiz-corpo");
  const contagem = document.getElementById("quiz-contagem");
  const barraQuiz = document.getElementById("quiz-barra");
  let atual = 0, acertos = 0;

  function mostrarPergunta() {
    const q = perguntas[atual];
    contagem.textContent = `Pergunta ${atual + 1} de ${perguntas.length}`;
    barraQuiz.style.width = `${(atual / perguntas.length) * 100}%`;
    corpo.innerHTML = "";
    const h = document.createElement("h3"); h.textContent = q.p;
    const opcoes = document.createElement("div"); opcoes.className = "opcoes";
    q.o.forEach((texto, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "opcao"; b.textContent = texto;
      b.addEventListener("click", () => responder(i, opcoes));
      opcoes.appendChild(b);
    });
    corpo.append(h, opcoes);
  }

  function responder(i, opcoes) {
    const q = perguntas[atual];
    const botoes = opcoes.querySelectorAll(".opcao");
    botoes.forEach((b) => (b.disabled = true));
    botoes[q.c].classList.add("certa");
    if (i === q.c) acertos++; else botoes[i].classList.add("errada");

    const exp = document.createElement("p");
    exp.className = "quiz__explica";
    exp.setAttribute("role", "status");
    exp.textContent = (i === q.c ? "Certo. " : "Não foi dessa vez. ") + q.e;
    const prox = document.createElement("button");
    prox.type = "button"; prox.className = "botao botao--largo";
    prox.textContent = atual < perguntas.length - 1 ? "Próxima pergunta" : "Ver resultado";
    prox.addEventListener("click", () => {
      atual++;
      if (atual < perguntas.length) mostrarPergunta(); else mostrarResultado();
    });
    corpo.append(exp, prox);
    prox.focus();
  }

  function mostrarResultado() {
    contagem.textContent = "Resultado";
    barraQuiz.style.width = "100%";
    const msg = acertos === perguntas.length ? "Você está pronto para descartar certo e ensinar os outros."
      : acertos >= 4 ? "Muito bom. Revise os gráficos para fechar a nota."
      : "Vale reler o guia: os dados surpreendem.";
    corpo.innerHTML = `<div class="quiz__resultado"><p class="quiz__nota">${acertos}/${perguntas.length}</p><p>${msg}</p></div>`;
    const de_novo = document.createElement("button");
    de_novo.type = "button"; de_novo.className = "botao";
    de_novo.textContent = "Refazer o quiz";
    de_novo.addEventListener("click", () => { atual = 0; acertos = 0; mostrarPergunta(); });
    corpo.querySelector(".quiz__resultado").appendChild(de_novo);
  }

  mostrarPergunta();
});
