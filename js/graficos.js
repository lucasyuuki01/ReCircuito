/* =========================================================
   ReCircuito · gráficos em SVG puro (sem bibliotecas)
   Cada gráfico é desenhado por uma função que recebe os dados
   e monta os elementos SVG. A dica (tooltip) é um <div> único,
   reposicionado conforme o mouse ou o toque.
   ========================================================= */

const SVG = "http://www.w3.org/2000/svg";
const COR = { azul: "#1f4fd1", ocre: "#b97c00", verde: "#1e8f6a", cinza: "#c9d3cc", tinta: "#10261f" };

// Cria um elemento SVG com atributos: el("rect", {x: 0, y: 0})
function el(tag, attrs = {}, pai) {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (pai) pai.appendChild(e);
  return e;
}

// Número no formato brasileiro: 13.8 -> "13,8"
const br = (n, casas = 1) => n.toLocaleString("pt-BR", { minimumFractionDigits: Number.isInteger(n) ? 0 : casas, maximumFractionDigits: casas });

/* ---------- Dica flutuante ---------- */
const dica = document.getElementById("dica-grafico");
function mostrarDica(html, evento) {
  dica.innerHTML = html;
  dica.hidden = false;
  const x = evento.clientX ?? (evento.touches && evento.touches[0].clientX) ?? 0;
  const y = evento.clientY ?? (evento.touches && evento.touches[0].clientY) ?? 0;
  const largura = dica.offsetWidth;
  const esquerda = Math.min(window.innerWidth - largura - 12, x + 14);
  dica.style.left = `${Math.max(8, esquerda)}px`;
  dica.style.top = `${y + 16}px`;
}
function esconderDica() { dica.hidden = true; }

// Liga a dica a um elemento (mouse, toque e teclado)
function ligarDica(alvo, htmlFn) {
  alvo.addEventListener("mousemove", (e) => mostrarDica(htmlFn(), e));
  alvo.addEventListener("mouseleave", esconderDica);
  alvo.addEventListener("click", (e) => mostrarDica(htmlFn(), e));
  alvo.setAttribute("tabindex", "0");
  alvo.addEventListener("focus", () => {
    const r = alvo.getBoundingClientRect();
    mostrarDica(htmlFn(), { clientX: r.left + r.width / 2, clientY: r.top });
  });
  alvo.addEventListener("blur", esconderDica);
}
window.addEventListener("scroll", esconderDica, { passive: true });


/* =========================================================
   Gráfico 1 · Evolução 2010–2030 (linhas)
   ========================================================= */
function graficoEvolucao(area) {
  const dados = [
    { ano: 2010, gerado: 34, reciclado: 8, projecao: false },
    { ano: 2022, gerado: 62, reciclado: 13.8, projecao: false },
    { ano: 2030, gerado: 82, reciclado: 16.4, projecao: true }
  ];
  area.innerHTML = "";
  const L = Math.max(area.clientWidth, 300), estreito = L < 560;
  const A = estreito ? 300 : 360, m = { t: 20, r: estreito ? 100 : 120, b: 40, l: 40 };
  const x = (ano) => m.l + ((ano - 2010) / 20) * (L - m.l - m.r);
  const y = (v) => A - m.b - (v / 90) * (A - m.t - m.b);

  const svg = el("svg", { viewBox: `0 0 ${L} ${A}`, role: "img", "aria-label": "Gráfico de linhas: lixo eletrônico gerado passou de 34 bilhões de kg em 2010 para 62 em 2022 e pode chegar a 82 em 2030; reciclado formalmente passou de 8 para 13,8 e pode chegar a 16,4." });

  // Grade e eixo y
  const eixo = el("g", { class: "eixo" }, svg);
  [0, 20, 40, 60, 80].forEach((v) => {
    el("line", { x1: m.l, x2: L - m.r, y1: y(v), y2: y(v), class: v === 0 ? "base" : "" }, eixo);
    el("text", { x: m.l - 10, y: y(v) + 4, "text-anchor": "end" }, eixo).textContent = v;
  });
  (estreito ? [2010, 2022, 2030] : [2010, 2014, 2018, 2022, 2026, 2030]).forEach((ano) => {
    el("text", { x: x(ano), y: A - m.b + 24, "text-anchor": "middle" }, eixo).textContent = ano;
  });

  // Faixa da projeção
  el("rect", { x: x(2022), y: m.t, width: x(2030) - x(2022), height: A - m.t - m.b, fill: "#f3f5f0" }, svg);
  el("text", { x: (x(2022) + x(2030)) / 2, y: m.t + 16, "text-anchor": "middle", class: "rotulo rotulo--claro" }, svg).textContent = "projeção";

  // Área entre as linhas: o que não foi reciclado
  const pts = (k) => dados.map((d) => `${x(d.ano)},${y(d[k])}`);
  el("polygon", { points: [...pts("gerado"), ...pts("reciclado").reverse()].join(" "), fill: COR.azul, opacity: 0.07 }, svg);

  // Linhas: trecho medido (sólido) e projetado (tracejado)
  for (const [k, cor] of [["gerado", COR.azul], ["reciclado", COR.verde]]) {
    const medido = el("polyline", { points: pts(k).slice(0, 2).join(" "), fill: "none", stroke: cor, "stroke-width": 3, "stroke-linecap": "round" }, svg);
    el("polyline", { points: pts(k).slice(1).join(" "), fill: "none", stroke: cor, "stroke-width": 3, "stroke-dasharray": "7 6", "stroke-linecap": "round" }, svg);
    // animação de desenho da linha medida
    const comp = medido.getTotalLength ? 600 : 0;
    medido.style.strokeDasharray = comp; medido.style.strokeDashoffset = comp;
    medido.classList.add("desenhar");
    dados.forEach((d) => el("circle", { cx: x(d.ano), cy: y(d[k]), r: 5.5, fill: d.projecao ? "#fff" : cor, stroke: cor, "stroke-width": 2.5 }, svg));
  }

  // Rótulos diretos no fim das linhas
  el("text", { x: x(2030) + 12, y: y(82) + 5, class: "rotulo" }, svg).textContent = "Gerado: 82";
  el("text", { x: x(2030) + 12, y: y(16.4) + 5, class: "rotulo" }, svg).textContent = "Reciclado: 16,4";
  el("text", { x: x(2022), y: y(62) - 14, "text-anchor": "middle", class: "rotulo" }, svg).textContent = "62";
  el("text", { x: x(2022), y: y(13.8) + 24, "text-anchor": "middle", class: "rotulo" }, svg).textContent = "13,8";

  // Linha-guia de hover e alvos invisíveis por ano
  const guia = el("line", { y1: m.t, y2: A - m.b, stroke: COR.tinta, "stroke-width": 1, "stroke-dasharray": "3 3", class: "marca-hover" }, svg);
  dados.forEach((d, i) => {
    const meio = (a, b) => (x(a) + x(b)) / 2;
    const x0 = i === 0 ? m.l - 20 : meio(dados[i - 1].ano, d.ano);
    const x1 = i === dados.length - 1 ? L - m.r + 20 : meio(d.ano, dados[i + 1].ano);
    const alvo = el("rect", { x: x0, y: m.t, width: x1 - x0, height: A - m.t - m.b, class: "alvo", "aria-label": `${d.ano}` }, svg);
    alvo.addEventListener("mouseenter", () => { guia.setAttribute("x1", x(d.ano)); guia.setAttribute("x2", x(d.ano)); guia.classList.add("visivel"); });
    alvo.addEventListener("mouseleave", () => guia.classList.remove("visivel"));
    ligarDica(alvo, () => {
      const taxa = br((d.reciclado / d.gerado) * 100);
      return `<b>${d.ano}${d.projecao ? " (projeção)" : ""}</b><br>Gerado: ${br(d.gerado)} bi kg<br>Reciclado: ${br(d.reciclado)} bi kg (${taxa}%)`;
    });
  });

  area.appendChild(svg);
}


/* =========================================================
   Gráfico 2 · Categorias (barras horizontais empilhadas)
   ========================================================= */
const categorias = [
  { nome: "Pequenos equipamentos", gerado: 20.4, reciclado: 2.4, taxa: 12 },
  { nome: "Grandes equipamentos", gerado: 15.1, reciclado: 5.1, taxa: 34 },
  { nome: "Troca de calor", gerado: 13.3, reciclado: 3.6, taxa: 27 },
  { nome: "Telas e monitores", gerado: 5.9, reciclado: 1.5, taxa: 25 },
  { nome: "Pequenos de TI e telecom.", gerado: 4.6, reciclado: 1.0, taxa: 22 },
  { nome: "Lâmpadas", gerado: 1.9, reciclado: 0.1, taxa: 5 },
  { nome: "Painéis fotovoltaicos", gerado: 0.6, reciclado: 0.1, taxa: 17 }
];

function graficoCategorias(area, ordem = "gerado") {
  area.innerHTML = "";
  const lista = [...categorias].sort((a, b) => b[ordem] - a[ordem]);
  const L = Math.max(area.clientWidth, 300), estreito = L < 560;
  const linha = 44, m = { t: 6, r: 56, b: 6, l: estreito ? 2 : 210 };
  const A = m.t + m.b + lista.length * linha + (estreito ? lista.length * 20 : 0);
  const max = 21;
  const w = (v) => (v / max) * (L - m.l - m.r);

  const svg = el("svg", { viewBox: `0 0 ${L} ${A}`, role: "img", "aria-label": "Barras por categoria com quantidade gerada e reciclada em 2022." });

  lista.forEach((c, i) => {
    const topo = m.t + i * (linha + (estreito ? 20 : 0));
    const yBarra = topo + (estreito ? 22 : 8);
    const alt = 24;
    const nomeY = estreito ? topo + 15 : yBarra + 17;
    el("text", { x: estreito ? m.l : m.l - 12, y: nomeY, "text-anchor": estreito ? "start" : "end", class: "rotulo" }, svg).textContent = c.nome;

    const g = el("g", {}, svg);
    // parte reciclada (verde) + resto (cinza), com 2px de espaço entre elas
    const wr = w(c.reciclado), wt = w(c.gerado);
    el("rect", { x: m.l, y: yBarra, width: Math.max(wr - 1, 2), height: alt, fill: COR.verde, rx: 2 }, g);
    el("rect", { x: m.l + wr + 1, y: yBarra, width: Math.max(wt - wr - 1, 1), height: alt, fill: COR.cinza, rx: 3 }, g);
    el("text", { x: m.l + wt + 8, y: yBarra + 17, class: "rotulo" }, svg).textContent = ordem === "taxa" ? `${c.taxa}%` : br(c.gerado);

    const alvo = el("rect", { x: 0, y: topo, width: L, height: linha + (estreito ? 20 : 0), class: "alvo", "aria-label": c.nome }, svg);
    ligarDica(alvo, () => `<b>${c.nome}</b><br>Gerado: ${br(c.gerado)} bi kg<br>Reciclado: ${br(c.reciclado)} bi kg<br>Taxa: ${c.taxa}%`);
  });

  area.appendChild(svg);
}


/* =========================================================
   Gráfico 3 · Regiões (barras verticais), Brasil em destaque
   ========================================================= */
function graficoRegioes(area) {
  area.innerHTML = "";
  const dados = [
    { nome: "Europa", taxa: 42.8 },
    { nome: "Oceania", taxa: 41.4 },
    { nome: "Américas", taxa: 30 },
    { nome: "Mundo", taxa: 22.3, tipo: "mundo" },
    { nome: "Ásia", taxa: 11.8 },
    { nome: "Brasil", taxa: 3, tipo: "brasil" },
    { nome: "África", taxa: 0.7 }
  ];
  const L = Math.max(area.clientWidth, 300), estreito = L < 560;
  const corDe = (d) => d.tipo === "brasil" ? COR.ocre : d.tipo === "mundo" ? COR.tinta : COR.azul;
  const dicaDe = (d) => {
    let extra = "";
    if (d.tipo === "brasil") extra = "<br>79 mil t coletadas de 2.443 mil t";
    if (d.tipo === "mundo") extra = "<br>13,8 de 62 bilhões de kg";
    return `<b>${d.nome}</b><br>${br(d.taxa)}% coletado e reciclado formalmente em 2022${extra}`;
  };
  const rotulo = "Barras: Europa 42,8%, Oceania 41,4%, Américas 30%, Mundo 22,3%, Ásia 11,8%, Brasil 3%, África 0,7%.";

  if (estreito) {
    // Celular: barras horizontais, nome à esquerda
    const linha = 40, m = { l: 78, r: 52 }, A = dados.length * linha + 8;
    const w = (v) => (v / 50) * (L - m.l - m.r);
    const svg = el("svg", { viewBox: `0 0 ${L} ${A}`, role: "img", "aria-label": rotulo });
    dados.forEach((d, i) => {
      const y0 = 4 + i * linha;
      el("text", { x: m.l - 8, y: y0 + 22, "text-anchor": "end", class: d.tipo ? "rotulo" : "rotulo rotulo--claro" }, svg).textContent = d.nome;
      el("rect", { x: m.l, y: y0 + 8, width: Math.max(w(d.taxa), 2), height: 22, rx: 3, fill: corDe(d) }, svg);
      el("text", { x: m.l + w(d.taxa) + 6, y: y0 + 24, class: "rotulo" }, svg).textContent = `${br(d.taxa)}%`;
      ligarDica(el("rect", { x: 0, y: y0, width: L, height: linha, class: "alvo", "aria-label": d.nome }, svg), () => dicaDe(d));
    });
    el("line", { x1: m.l, x2: m.l, y1: 0, y2: A, stroke: COR.tinta, "stroke-width": 1.5 }, svg);
    area.appendChild(svg);
    return;
  }

  const A = 330, m = { t: 30, r: 10, b: 44, l: 44 };
  const passo = (L - m.l - m.r) / dados.length;
  const larg = Math.min(64, passo * 0.62);
  const y = (v) => A - m.b - (v / 50) * (A - m.t - m.b);
  const svg = el("svg", { viewBox: `0 0 ${L} ${A}`, role: "img", "aria-label": rotulo });
  const eixo = el("g", { class: "eixo" }, svg);
  [0, 10, 20, 30, 40, 50].forEach((v) => {
    el("line", { x1: m.l, x2: L - m.r, y1: y(v), y2: y(v), class: v === 0 ? "base" : "" }, eixo);
    el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, eixo).textContent = `${v}%`;
  });
  dados.forEach((d, i) => {
    const cx = m.l + passo * i + passo / 2;
    const altura = Math.max(y(0) - y(d.taxa), 2);
    // barra com topo arredondado de 4px e base reta no eixo
    const x0 = cx - larg / 2, yTopo = y(0) - altura, r = Math.min(4, altura / 2);
    el("path", {
      d: `M${x0},${y(0)} V${yTopo + r} Q${x0},${yTopo} ${x0 + r},${yTopo} H${x0 + larg - r} Q${x0 + larg},${yTopo} ${x0 + larg},${yTopo + r} V${y(0)} Z`,
      fill: corDe(d)
    }, svg);
    el("text", { x: cx, y: yTopo - 8, "text-anchor": "middle", class: "rotulo" }, svg).textContent = `${br(d.taxa)}%`;
    el("text", { x: cx, y: A - m.b + 22, "text-anchor": "middle", class: d.tipo ? "rotulo" : "rotulo rotulo--claro" }, svg).textContent = d.nome;
    ligarDica(el("rect", { x: cx - passo / 2, y: m.t, width: passo, height: A - m.t - m.b + 30, class: "alvo", "aria-label": d.nome }, svg), () => dicaDe(d));
  });
  area.appendChild(svg);
}


/* =========================================================
   Gráfico 4 · Mina urbana (waffle de 62 quadrados)
   ========================================================= */
function graficoMina() {
  const waffle = document.getElementById("waffle");
  const partes = [["metais", 31, "Metais"], ["plasticos", 17, "Plásticos"], ["outros", 14, "Vidro, minerais e outros"]];
  partes.forEach(([classe, qtd, nome]) => {
    for (let i = 0; i < qtd; i++) {
      const q = document.createElement("span");
      q.className = classe;
      q.style.transitionDelay = `${(waffle.children.length) * 18}ms`;
      ligarDica(q, () => `<b>${nome}</b><br>${qtd} bilhões de kg em 2022`);
      q.removeAttribute("tabindex"); // 62 paradas no teclado seria demais
      waffle.appendChild(q);
    }
  });

  // Legenda clicável: destaca um material
  const botoes = document.querySelectorAll("[data-material]");
  botoes.forEach((b) => b.addEventListener("click", () => {
    const ativo = b.getAttribute("aria-pressed") === "true";
    botoes.forEach((o) => o.setAttribute("aria-pressed", "false"));
    waffle.querySelectorAll("span").forEach((q) => q.classList.remove("foco"));
    if (ativo) { waffle.classList.remove("filtrado"); return; }
    b.setAttribute("aria-pressed", "true");
    waffle.classList.add("filtrado");
    waffle.querySelectorAll(`span.${b.dataset.material}`).forEach((q) => q.classList.add("foco"));
  }));

  return waffle;
}


/* =========================================================
   Inicialização: desenha cada gráfico quando ele aparece na tela
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const areaEvolucao = document.querySelector('[data-grafico="evolucao"]');
  const areaCategorias = document.querySelector('[data-grafico="categorias"]');
  const areaRegioes = document.querySelector('[data-grafico="regioes"]');

  graficoEvolucao(areaEvolucao);
  graficoRegioes(areaRegioes);

  let ordemAtual = "gerado";
  graficoCategorias(areaCategorias, ordemAtual);
  document.querySelectorAll("[data-ordem]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-ordem]").forEach((o) => o.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", "true");
    ordemAtual = b.dataset.ordem;
    graficoCategorias(areaCategorias, ordemAtual);
  }));

  // Redesenha os gráficos quando a largura da tela muda (ex.: celular girado)
  let larguraAnterior = areaCategorias.clientWidth, espera;
  window.addEventListener("resize", () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (Math.abs(areaCategorias.clientWidth - larguraAnterior) < 40) return;
      larguraAnterior = areaCategorias.clientWidth;
      graficoEvolucao(areaEvolucao);
      graficoRegioes(areaRegioes);
      graficoCategorias(areaCategorias, ordemAtual);
      areaEvolucao.querySelectorAll(".desenhar").forEach((l) => (l.style.strokeDashoffset = 0));
    }, 200);
  });

  const waffle = graficoMina();

  // Animações de entrada (respeitam quem prefere menos movimento)
  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revelar = (alvo, acao) => {
    if (semMovimento || !("IntersectionObserver" in window)) { acao(); return; }
    const obs = new IntersectionObserver((ents) => {
      if (ents[0].isIntersecting) { acao(); obs.disconnect(); }
    }, { threshold: 0.35 });
    obs.observe(alvo);
  };
  revelar(waffle, () => {
    waffle.classList.add("revelado");
    // depois da entrada, o filtro da legenda responde sem atraso
    setTimeout(() => waffle.querySelectorAll("span").forEach((q) => (q.style.transitionDelay = "0ms")), 1400);
  });
  revelar(areaEvolucao, () => areaEvolucao.querySelectorAll(".desenhar").forEach((l) => {
    l.style.transition = "stroke-dashoffset 1.2s ease-out";
    l.style.strokeDashoffset = 0;
  }));
});
