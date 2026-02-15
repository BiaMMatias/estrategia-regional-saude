document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;

  const id = a.getAttribute("href");
  const el = document.querySelector(id);
  if (!el) return;

  e.preventDefault();

  const top = el.getBoundingClientRect().top + window.scrollY - (70 + 18); // sticky + respiro
  window.scrollTo({ top, behavior: "smooth" });
});

document.addEventListener("DOMContentLoaded", () => {
  const items = document.querySelectorAll(".fade-in");

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("is-visible");
      });
    },
    { threshold: 0.18 },
  );

  items.forEach((el) => io.observe(el));
});

document.addEventListener("DOMContentLoaded", () => {
  const tocLinks = Array.from(
    document.querySelectorAll(".toc__item[href^='#']"),
  );
  if (!tocLinks.length) return;

  // pega os ids dos links do sumário
  const targets = tocLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  // helper para marcar ativo
  const setActive = (id) => {
    tocLinks.forEach((a) => {
      const isMatch = a.getAttribute("href") === `#${id}`;
      a.classList.toggle("is-active", isMatch);
      a.setAttribute("aria-current", isMatch ? "true" : "false");
    });
  };

  // Observa as seções e ativa a que estiver mais “em foco”
  const observer = new IntersectionObserver(
    (entries) => {
      // pega as entradas visíveis e escolhe a mais relevante
      const visible = entries.filter((e) => e.isIntersecting);
      if (!visible.length) return;

      // Prioriza a que estiver mais próxima do topo (ou maior ratio)
      visible.sort((a, b) => {
        // 1) maior intersectionRatio
        if (b.intersectionRatio !== a.intersectionRatio) {
          return b.intersectionRatio - a.intersectionRatio;
        }
        // 2) mais próxima do topo (menor top)
        return a.boundingClientRect.top - b.boundingClientRect.top;
      });

      setActive(visible[0].target.id);
    },
    {
      // isso faz a “zona de foco” ficar um pouco abaixo do topo (por causa do sticky/header)
      root: null,
      rootMargin: `-${Math.round((parseInt(getComputedStyle(document.documentElement).getPropertyValue("--sticky")) || 70) + 12)}px 0px -55% 0px`,
      threshold: [0.12, 0.2, 0.35, 0.5, 0.65],
    },
  );

  targets.forEach((section) => observer.observe(section));

  // Ativa o primeiro link no load (caso esteja no topo)
  const first = targets[0];
  if (first?.id) setActive(first.id);
});

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("zoomModal");
  const zoomImg = document.getElementById("zoomImg");
  const zoomCaption = document.getElementById("zoomCaption");
  const closeBtn = modal?.querySelector('[data-close="zoom"]');

  if (!modal || !zoomImg || !zoomCaption) return;

  let lastFocusEl = null;
  let scrollY = 0;

  function lockScroll() {
    scrollY = window.scrollY || document.documentElement.scrollTop || 0;

    // trava sem “pular”
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
  }

  function unlockScroll() {
    // salva e desliga o smooth scroll (se existir no CSS)
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";

    // restaura styles do body
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";

    // volta pro scroll exato, sem animação
    window.scrollTo(0, scrollY);

    // devolve o scroll-behavior como estava
    html.style.scrollBehavior = prev;
  }

  function openZoom(src, alt, caption) {
    lastFocusEl = document.activeElement;

    zoomImg.src = src;
    zoomImg.alt = alt || "";
    zoomCaption.textContent = caption || "";
    zoomCaption.style.display = caption ? "block" : "none";

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("zoom-open");
    lockScroll();

    // foco no X (igual seus outros modais)
    const x = modal.querySelector(".zoom-close");
    x && x.focus({ preventScroll: true });
  }

  function closeZoom() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");

    // limpa mídia
    zoomImg.removeAttribute("src");
    zoomCaption.textContent = "";
    zoomCaption.style.display = "none";

    unlockScroll();
    document.body.classList.remove("zoom-open");

    if (lastFocusEl && typeof lastFocusEl.focus === "function") {
      lastFocusEl.focus({ preventScroll: true });
    }
  }

  // ABRIR (clique na imagem)
  document.addEventListener("click", (e) => {
    const img = e.target.closest(".zoomable");
    if (!img) return;

    e.preventDefault();
    e.stopPropagation();

    const figure = img.closest("figure");
    const captionEl = figure ? figure.querySelector("figcaption") : null;
    const captionText =
      (img.dataset.caption && img.dataset.caption.trim()) ||
      (captionEl && captionEl.textContent.trim()) ||
      "";

    openZoom(img.currentSrc || img.src, img.alt, captionText);
  });

  // FECHAR (X ou backdrop)
  document.addEventListener("click", (e) => {
    const closer = e.target.closest('[data-close="zoom"]');
    if (!closer) return;

    e.preventDefault();
    e.stopPropagation();
    closeZoom();
  });

  // ESC fecha
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      e.preventDefault();
      closeZoom();
    }
  });
});

/* =========================
   M5 — DADOS + INTERAÇÃO
   ========================= */

/* ========= Dados dos problemas (M5) ========= */
const problemasMunicipais = {
  amapa: [
    "Alto índice de hipertensão e diabetes",
    "Aumento no diagnóstico de TEA",
  ],
  calcoene: [
    "Alto índice de hipertensão e diabetes",
    "Alto índice de ansiedade e depressão, especialmente, na adolescência",
    "Elevado número de casos de Doenças Diarréicas Agudas",
    "Número elevado de adolescentes em uso abusivo de álcool e drogas",
    "Elevada incidência de casos de Sífilis e HIV",
    "Alto índice de casos de malária",
    "Elevada incidência de casos de Leishmaniose Tegumentar",
    "Elevado número de Síndromes Gripais",
  ],
  pracuuba: [
    "Aumento de doenças da infância",
    "Elevado número de extrações odontológicas, especialmente, em crianças",
    "Alto índice de doenças sensíveis à APS",
    "Alto índice de casos de hipertensão e diabetes",
    "Alto índice de câncer de colo de útero",
  ],
  tartarugalzinho: [
    "Alto índice de gravidez na adolescência",
    "Aumento dos casos de hipertensão e diabetes",
    "Alto índice de ansiedade e depressão, especialmente, na adolescência",
    "Elevada incidência de casos de Leishmaniose Tegumentar",
    "Elevado número de extrações odontológicas",
  ],
};

/* ========= GT Regional (com “virada” explícita) ========= */
const problemasRegionais = {
  virada: {
    de: "índice de suicídios (jovens/adolescentes) como centro",
    para: "Doenças Crônicas Não Transmissíveis — HAS/DM como eixo regional",
  },

  eixoRegional: [
    "Doenças Crônicas Não Transmissíveis (HAS/DM) — eixo regional consolidado no M5",
    "Alto índice de gravidez na adolescência",
    "Alto índice de ansiedade e depressão, especialmente, na adolescência",
    "Elevado número de casos de Síndromes Gripais",
    "Elevado número de casos de Doenças Diarréicas Agudas",
  ],

  singulares: [
    "Alto índice de casos de malária",
    "Aumento no diagnóstico de TEA",
  ],
};

/* ========= Helpers ========= */
function nomeMunicipioM5(mun) {
  const map = {
    amapa: "Amapá",
    calcoene: "Calçoene",
    pracuuba: "Pracuúba",
    tartarugalzinho: "Tartarugalzinho",
    regional: "GT Regional",
  };
  return map[mun] || mun;
}

function listHTML(arr) {
  return (arr || []).map((p) => `<li>${p}</li>`).join("");
}

/* ========= Render ========= */
function renderM5(mun) {
  const details = document.getElementById("m5-detalhes");
  const title = document.getElementById("m5-titulo");
  const content = document.getElementById("m5-conteudo");
  if (!details || !title || !content) return;

  title.textContent = nomeMunicipioM5(mun);

  // marca aria-expanded
  document.querySelectorAll(".m5-card[data-mun]").forEach((b) => {
    const isThis = b.getAttribute("data-mun") === mun;
    b.setAttribute("aria-expanded", isThis ? "true" : "false");
  });

  if (mun === "regional") {
    content.innerHTML = `
      <div class="rounded-xl border p-3 bg-white/70">
        <h5 class="font-bold text-sm mb-1" style="color: rgba(5,61,75,.92)">A virada do M5</h5>
        <p class="text-sm" style="color: rgba(15,23,42,.76); line-height:1.6; margin:0">
          O foco regional se reposiciona:
          <strong>de</strong> ${problemasRegionais.virada.de}
          <strong>para</strong> ${problemasRegionais.virada.para}.
        </p>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <h5>Eixo Regional (consenso)</h5>
          <ul class="list-disc ml-6 text-sm leading-relaxed">
            ${listHTML(problemasRegionais.eixoRegional)}
          </ul>
        </div>

        <div>
          <h5>Singulares (municipais)</h5>
          <ul class="list-disc ml-6 text-sm leading-relaxed">
            ${listHTML(problemasRegionais.singulares)}
          </ul>
        </div>
      </div>
    `;
  } else {
    content.innerHTML = `
      <ul class="list-disc ml-6 text-sm leading-relaxed">
        ${listHTML(problemasMunicipais[mun])}
      </ul>
    `;
  }

  details.hidden = false;
  details.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ========= Bind ========= */
document.addEventListener("DOMContentLoaded", () => {
  // clique nos cards
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".m5-card[data-mun]");
    if (!btn) return;
    const mun = btn.getAttribute("data-mun");
    renderM5(mun);
  });

  // fechar
  const closeBtn = document.getElementById("m5-fechar");
  const details = document.getElementById("m5-detalhes");
  const content = document.getElementById("m5-conteudo");
  const title = document.getElementById("m5-titulo");

  const close = () => {
    if (details) details.hidden = true;
    if (title) title.textContent = "Município";
    if (content) content.innerHTML = "";
    document.querySelectorAll(".m5-card[data-mun]").forEach((b) => {
      b.setAttribute("aria-expanded", "false");
    });
  };

  if (closeBtn) closeBtn.addEventListener("click", close);

  // ESC fecha (para ficar “modal-like” sem ser modal)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && details && !details.hidden) close();
  });
});

(function () {
  const modal = document.getElementById("commitModal");
  const content = document.getElementById("commitModalContent");
  const title = document.getElementById("commitModalTitle");
  const pdfLink = document.getElementById("commitModalPdf");

  if (!modal || !content || !title || !pdfLink) return;

  let lastFocus = null;

  function openModal({ tplId, modalTitle, pdfHref }) {
    const tpl = document.getElementById(tplId);
    if (!tpl) return;

    lastFocus = document.activeElement;

    // injeta conteúdo
    content.innerHTML = "";
    content.appendChild(tpl.content.cloneNode(true));

    // título e PDF
    title.textContent = modalTitle || "Carta-compromisso";
    pdfLink.href = pdfHref || "#";
    pdfLink.style.display = pdfHref ? "inline-flex" : "none";

    // abre
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    // foco
    const closeBtn = modal.querySelector('[data-close="commitModal"]');
    closeBtn && closeBtn.focus();
  }

  function closeModal() {
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    content.innerHTML = "";

    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  // abre
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-commit-open]");
    if (!btn) return;

    e.preventDefault();
    openModal({
      tplId: btn.getAttribute("data-commit-open"),
      modalTitle: btn.getAttribute("data-commit-title"),
      pdfHref: btn.getAttribute("data-commit-pdf"),
    });
  });

  // fecha (cliques)
  document.addEventListener("click", (e) => {
    const close = e.target.closest('[data-close="commitModal"]');
    if (!close) return;
    e.preventDefault();
    closeModal();
  });

  // fecha (ESC)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.getAttribute("aria-hidden") === "false") {
      e.preventDefault();
      closeModal();
    }
  });
})();

// ===== Linha do tempo — movimentos (conteúdo editável) =====
(function () {
  const dlg = document.getElementById("dlgMov");
  if (!dlg) return;

  const ui = {
    kicker: document.getElementById("dlgKicker"),
    title: document.getElementById("dlgTitle"),
    lead: document.getElementById("dlgLead"),
    river: document.getElementById("dlgRiver"),
    goals: document.getElementById("dlgGoals"),
  };

  // Textos curtos (UAU) + objetivos (pode ajustar depois)
  const MOV = {
    M0: {
      kicker: "2024 (M0)",
      title: "Preparação e base do caminho",
      lead: "É o momento de preparar o território: alinhar linguagem, combinar o método e juntar as referências que vão guiar as decisões.",
      river:
        "O rio ganha mapa e bússola — antes de correr, ele aprende por onde corre.",
      goals: [
        "Alinhar a narrativa e o método da trilha.",
        "Organizar referências, pactos e materiais-base.",
        "Preparar o terreno para os movimentos de 2025.",
      ],
    },
    M1: {
      kicker: "Jun/2025 (M1)",
      title: "Reconhecer o território e a rede",
      lead: "A rede se apresenta: atores, serviços, fluxos e vazios. É a leitura inicial do que existe e do que está faltando.",
      river:
        "Aqui a gente identifica onde o rio está forte e onde ele está raso.",
      goals: [
        "Reconhecer a rede e seus pontos de apoio.",
        "Mapear necessidades percebidas no território.",
        "Levantar pistas de acesso, oferta e organização do cuidado.",
      ],
    },
    M2: {
      kicker: "Jun–Jul/2025 (M2)",
      title: "Ler necessidades e capacidades",
      lead: "Aprofunda o diagnóstico e organiza evidências: necessidades, capacidade de resposta e gargalos que travam o cuidado.",
      river:
        "O rio mostra as pedras: onde a água não passa, a gente entende por quê.",
      goals: [
        "Qualificar a leitura de necessidades e problemas.",
        "Analisar capacidade de resposta e acesso na RAS.",
        "Preparar base para priorização.",
      ],
    },
    M3: {
      kicker: "Ago/2025 (M3)",
      title: "Sinergias e SWOT",
      lead: "O movimento que enxerga o sistema por dentro: forças, fragilidades, oportunidades, riscos — e sinergias que podem potencializar respostas.",
      river:
        "Forças invisíveis aparecem — correnteza, vento, margens e atalhos.",
      goals: [
        "Mapa Analítico de Sinergias para potencializar respostas.",
        "Matriz SWOT para qualificar a análise de cenário.",
        "Sistematização e agenda de dispersão.",
      ],
    },
    M4: {
      kicker: "Set/2025 (M4)",
      title: "Priorização e Acesso (pt.1)",
      lead: "Transforma leitura em escolha: constrói consensos e dá início ao recorte de acesso que orienta decisões práticas.",
      river: "O rio escolhe por onde seguir — e por onde não pode mais seguir.",
      goals: [
        "Construir consensos (municipais e regionais) sobre problemas.",
        "Ampliar análise da capacidade de resposta da RAS.",
        "Realizar priorização e iniciar Acesso (pt.2).",
      ],
    },
    M5: {
      kicker: "Out/2025 (M5)",
      title: "Integração",
      lead: "Junta municipal + regional para fechar o mapa do que importa: integra argumentos, organiza evidências e prepara a dispersão.",
      river:
        "Os afluentes se juntam — tudo o que era separado vira um só curso.",
      goals: [
        "Integrar visões municipal e regional para indicar prioridades.",
        "Ampliar análise da capacidade de resposta da RAS.",
        "Organizar evidências e argumentos; preparar dispersão.",
      ],
    },
    M6: {
      kicker: "Nov–Dez/2025 (M6)",
      title: "Validação municipal e pactos",
      lead: "A decisão vira compromisso: valida, ajusta e pactua ações possíveis, com responsáveis e caminho.",
      river:
        "O que era intenção vira pacto — o rio ganha margem e sustentação.",
      goals: [
        "Validar e ajustar objetivos e ações por município.",
        "Pactuar compromissos e responsabilidades.",
        "Consolidar plano para implementação e monitoramento.",
      ],
    },
    M7: {
      kicker: "Jan/2026 (M7)",
      title:
        "Validação da Estratégia Regional e preparação para o Ciclo Implementar",
      lead: "Encerramento do Ciclo Conhecer–Priorizar–Integrar. O GT Regional aprofunda causas e objetivos estratégicos, valida a Estratégia Regional e organiza a transição para o Ciclo Implementar.",
      river:
        "O rio ganha margem, direção e sustentação — o que era análise vira estratégia validada e compromisso regional.",
      goals: [
        "Aprofundar e validar causas e objetivos estratégicos com apoio técnico do consultor especialista.",
        "Consolidar e qualificar a Matriz da Estratégia Regional.",
        "Organizar a agenda de dispersão e validação remota.",
        "Preparar o início do Ciclo Implementar (Ciclo II).",
        "Iniciar a construção dos Planos de Sustentabilidade municipais.",
      ],
    },
  };

  function openMov(id) {
    const m = MOV[id];
    if (!m) return;

    ui.kicker.textContent = `Movimento — ${m.kicker}`;
    ui.title.textContent = m.title;
    ui.lead.textContent = m.lead;
    ui.river.textContent = m.river;

    ui.goals.innerHTML = (m.goals || []).map((t) => `<li>${t}</li>`).join("");

    dlg.showModal();
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open]");
    if (btn) {
      e.preventDefault();
      openMov(btn.getAttribute("data-open"));
      return;
    }
    const close = e.target.closest('[data-close="dlgMov"]');
    if (close) {
      dlg.close();
    }
  });

  dlg.addEventListener("click", (e) => {
    const r = dlg.getBoundingClientRect();
    const inside =
      e.clientX >= r.left &&
      e.clientX <= r.right &&
      e.clientY >= r.top &&
      e.clientY <= r.bottom;
    if (!inside) dlg.close();
  });
})();

(function riverTimelineFX() {
  const svg = document.querySelector(".sr-river__svg");
  const base = document.querySelector(".sr-river__path--base");
  if (!svg || !base) return;

  const length = base.getTotalLength();
  base.style.strokeDasharray = `${length}`;
  base.style.strokeDashoffset = `${length}`;

  const flow = document.querySelector(".sr-river__path--flow");
  if (flow) {
    flow.style.strokeDasharray = `${length}`;
    flow.style.strokeDashoffset = `${length}`;
  }

  let raf = null;

  function clamp01(n) {
    return Math.max(0, Math.min(1, n));
  }

  function update() {
    raf = null;

    const rect = svg.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;

    const start = vh * 0.85;
    const end = vh * 0.15;

    const t = (start - rect.top) / (start - end);
    const progress = clamp01(t);

    const offset = length * (1 - progress);
    base.style.strokeDashoffset = `${offset}`;
    if (flow) flow.style.strokeDashoffset = `${offset}`;
  }

  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(update);
  }

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      if (visible) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
        onScroll();
      } else {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      }
    },
    { threshold: 0.06 },
  );

  io.observe(svg);

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".sr-stone");
    if (!btn) return;

    const id = btn.getAttribute("data-open");

    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    console.log("Abrir movimento:", id);
  });
})();

// === GT REGIONAL: dados (troque nomes/fotos/cargos) ===
const GT_MEMBERS = {
  amapa: {
    title: "Amapá",
    lead: "Equipe do GT Regional — pactos locais para organizar o cuidado e sustentar a rede.",
    people: [
      {
        name: "Vanessa Pinheiro de Souza",
        role: "Subsecretéria de Saúde",
        photo: "assets/images/vanessa.png",
      },
      {
        name: "Ana Caroline Rodrigues Lima",
        role: "Assessora Técnica",
        photo: "assets/images/ana.png",
      },
      {
        name: "Thais Costa",
        role: "Coordenadora de APS",
        photo: "assets/images/thais.png",
      },
    ],
  },
  calcoene: {
    title: "Calçoene",
    lead: "Referências do GT no território — coordenação, apoio e operação da rede.",
    people: [
      {
        name: "Willian Alves dos Santos",
        role: "Assessor Técnico",
        photo: "assets/images/willian.png",
      },
      {
        name: "Edilene de Freitas Gonçalves",
        role: "TACS",
        photo: "assets/images/edilene.png",
      },
      {
        name: "Keviny de Paula Oliveira",
        role: "ACS",
        photo: "assets/images/keviny.png",
      },
    ],
  },
  oiapoque: {
    title: "Oiapoque",
    lead: "Pessoas-chave para fazer o plano virar rotina de cuidado (urbano e rural).",
    people: [
      {
        name: "Jéssica Patrícia da Silva Picanço",
        role: "Coordenador Saúde da Mulher, Homem e Criança",
        photo: "assets/images/jessica.png",
      },
    ],
  },
  pracuúba: {
    title: "Pracuúba",
    lead: "GT Regional — compromissos e caminhos possíveis no território.",
    people: [
      {
        name: "Estevam Pereira da Silva Neto",
        role: "Coordenação APS",
        photo: "assets/images/estevam.png",
      },
      {
        name: "Leandra de Jesus",
        role: "Diretor Vigilância",
        photo: "assets/images/leandra.png",
      },
      {
        name: "Shelda Bhear Penha Teixeira",
        role: "Técnica Enfermagem",
        photo: "assets/images/shelda.png",
      },
    ],
  },
  tartarugalzinho: {
    title: "Tartarugalzinho",
    lead: "Equipe do GT — pactuação e sustentação do plano na prática.",
    people: [
      {
        name: "Suelen Melo dos Anjos",
        role: "Coordenador de APS",
        photo: "assets/images/suelen.png",
      },
      {
        name: "Jocimá Penas Souza",
        role: "Diretor de TI",
        photo: "assets/images/jocimá.jpg",
      },
    ],
  },
  saudeRedes: {
    title: "Saúde Redes",
    lead: "Ativação territorial e apoio ao GT Regional — construção coletiva da estratégia no território.",
    people: [
      {
        name: "Maria Beatriz de Miranda Matias",
        role: "Ativadora Territorial — Saúde Redes | Membro do GT Regional",
        photo: "assets/images/beatriz.jpeg",
      },
    ],
  },
};

// === GT REGIONAL: modal ===
(function initGTModal() {
  const dlg = document.getElementById("dlgGT");
  if (!dlg) return;

  const titleEl = document.getElementById("gtTitle");
  const leadEl = document.getElementById("gtLead");
  const listEl = document.getElementById("gtList");

  function openGT(key) {
    const data = GT_MEMBERS[key];
    if (!data) return;

    titleEl.textContent = data.title || "Município";
    leadEl.textContent = data.lead || "";

    // render people
    listEl.innerHTML = (data.people || [])
      .map((p) => {
        const avatar = p.photo
          ? `<img class="gt-avatar" src="${p.photo}" alt="Foto de ${escapeHtml(p.name || "membro do GT")}" loading="lazy">`
          : `<div class="gt-avatar" aria-hidden="true"></div>`;

        return `
        <article class="gt-person">
          ${avatar}
          <div>
            <p class="gt-name">${escapeHtml(p.name || "—")}</p>
            <p class="gt-role">${escapeHtml(p.role || "")}</p>
          </div>
        </article>
      `;
      })
      .join("");

    dlg.showModal();
  }

  // abrir pelo clique nos cards
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".gt-card[data-muni]");
    if (!btn) return;
    openGT(btn.dataset.muni);
  });

  // fechar
  document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest('[data-close="dlgGT"]');
    if (closeBtn) dlg.close();
  });

  // fechar clicando fora (backdrop)
  dlg.addEventListener("click", (e) => {
    const rect = dlg.getBoundingClientRect();
    const inDialog =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    if (!inDialog) dlg.close();
  });

  function escapeHtml(str) {
    return String(str).replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        })[m],
    );
  }
})();
