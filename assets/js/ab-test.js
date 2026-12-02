/*
 * Teste A/B – Kit Escritório Premium (OfficeSupply Online)
 * Autor: Fernando de Carvalho Silva – DSM / Fatec Cotia
 *
 * Arquivo compartilhado pelas duas versões. Ele:
 *  1. carrega o Google Analytics 4 e o Microsoft Clarity (quando os IDs forem preenchidos);
 *  2. marca cada visita com a versão exibida (A = controle, B = variante);
 *  3. registra os cliques em "Adicionar ao Carrinho" (métrica primária) e em "Ver Detalhes".
 *
 * A versão da página vem do atributo data-variant do <body>.
 */

const AB_CONFIG = {
  experimento: 'kit_premium_pdp',
  // IDs das contas: Google Analytics 4 (propriedade "Kit Premium - Teste AB") e Microsoft Clarity:
  ga4Id: 'G-2L18S1NHNW',
  clarityId: 'zn05ev6j3v',
};

const variante = document.body.dataset.variant || 'A';
const idConfigurado = (id) => id && !/^G?-?X+$/.test(id);

/* ---------- Google Analytics 4 ---------- */
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }

if (idConfigurado(AB_CONFIG.ga4Id)) {
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + AB_CONFIG.ga4Id;
  document.head.appendChild(s);
  gtag('js', new Date());
  // Dimensão personalizada "ab_variant": permite comparar A x B nos relatórios.
  gtag('config', AB_CONFIG.ga4Id, { ab_variant: variante, experimento: AB_CONFIG.experimento });
}

/* ---------- Microsoft Clarity (mapas de calor e gravações de sessão) ---------- */
if (idConfigurado(AB_CONFIG.clarityId)) {
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', AB_CONFIG.clarityId);
  // Tag usada para filtrar gravações e mapas de calor por versão.
  window.clarity('set', 'ab_variant', variante);
}

/* ---------- Eventos do experimento ---------- */
function registrar(evento, extra = {}) {
  const dados = { experimento: AB_CONFIG.experimento, ab_variant: variante, ...extra };
  gtag('event', evento, dados);
  if (window.clarity) window.clarity('event', evento + '_' + variante);
  console.info('[AB]', evento, dados);
}

// Exposição: o usuário viu a versão A ou B.
registrar('ab_exposicao');

// Métrica primária: clique em "Adicionar ao Carrinho" do Kit Premium.
document.querySelectorAll('[data-track="add_to_cart"]').forEach((btn) => {
  btn.addEventListener('click', () => {
    registrar('add_to_cart', {
      currency: 'BRL',
      value: 299.90,
      items: [{ item_id: 'KIT-PREMIUM-CLASSICO', item_name: 'Kit Escritório Premium Clássico', price: 299.90, quantity: 1 }],
    });
    mostrarAviso('Kit Escritório Premium adicionado ao carrinho!');
  });
});

// Métrica secundária: interesse nos produtos recomendados.
document.querySelectorAll('[data-track="ver_detalhes"]').forEach((btn) => {
  btn.addEventListener('click', () => registrar('select_item', { item_name: btn.dataset.produto }));
});

// Métrica secundária: profundidade de rolagem (50% e 90% da página).
const marcos = new Set();
window.addEventListener('scroll', () => {
  const pct = (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight * 100;
  [50, 90].forEach((m) => {
    if (pct >= m && !marcos.has(m)) { marcos.add(m); registrar('rolagem', { percentual: m }); }
  });
}, { passive: true });

/* ---------- Retorno visual (igual nas duas versões) ---------- */
function mostrarAviso(texto) {
  let aviso = document.querySelector('.ab-toast');
  if (!aviso) {
    aviso = document.createElement('div');
    aviso.className = 'ab-toast';
    aviso.setAttribute('role', 'status');
    document.body.appendChild(aviso);
  }
  aviso.textContent = texto;
  aviso.classList.add('visivel');
  clearTimeout(aviso._t);
  aviso._t = setTimeout(() => aviso.classList.remove('visivel'), 2500);
}

// Estilo mínimo do aviso, injetado aqui para não alterar o CSS do controle.
const estiloAviso = document.createElement('style');
estiloAviso.textContent = `
  .ab-toast { position: fixed; left: 50%; bottom: 24px; transform: translate(-50%, 120px);
    background: #333; color: #fff; padding: 14px 22px; border-radius: 6px; font-family: Arial, sans-serif;
    box-shadow: 0 4px 14px rgba(0,0,0,.25); transition: transform .3s ease; z-index: 999; }
  .ab-toast.visivel { transform: translate(-50%, 0); }`;
document.head.appendChild(estiloAviso);
