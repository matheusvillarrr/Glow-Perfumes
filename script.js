'use strict';

/* ==========================================================================
   Dados dos produtos
   Edite este array para adicionar, remover ou alterar perfumes.
   category: 'feminino' | 'masculino' | 'unissex'
   shape: 'classic' | 'tall' | 'facet' — define a ilustração genérica do frasco
   ========================================================================== */
const PRODUCTS = [
  { id: 'sauvage', brand: 'Dior', name: 'Sauvage', category: 'masculino', shape: 'tall', price: 'R$ 459', notes: 'Bergamota, pimenta, âmbar fresco' },
  { id: 'bleu-chanel', brand: 'Chanel', name: 'Bleu de Chanel', category: 'masculino', shape: 'classic', price: 'R$ 499', notes: 'Cítrico, gengibre, sândalo' },
  { id: 'one-million', brand: 'Paco Rabanne', name: 'One Million', category: 'masculino', shape: 'facet', price: 'R$ 379', notes: 'Toranja, canela, couro' },
  { id: 'good-girl', brand: 'Carolina Herrera', name: 'Good Girl', category: 'feminino', shape: 'facet', price: 'R$ 429', notes: 'Amêndoa, jasmim, fava tonka' },
  { id: 'black-opium', brand: 'Yves Saint Laurent', name: 'Black Opium', category: 'feminino', shape: 'classic', price: 'R$ 439', notes: 'Café, baunilha, flor de laranjeira' },
  { id: 'la-vie-est-belle', brand: 'Lancôme', name: 'La Vie Est Belle', category: 'feminino', shape: 'tall', price: 'R$ 419', notes: 'Íris, pralinê, patchouli' },
  { id: 'baccarat-540', brand: 'Maison Francis Kurkdjian', name: 'Baccarat Rouge 540', category: 'unissex', shape: 'classic', price: 'R$ 899', notes: 'Açafrão, jasmim, âmbar cinza' },
  { id: 'libre', brand: 'Yves Saint Laurent', name: 'Libre', category: 'feminino', shape: 'tall', price: 'R$ 449', notes: 'Lavanda, flor de laranjeira, baunilha' }
];

/* ==========================================================================
   Utilitário de segurança: escapar HTML antes de inserir texto no DOM.
   Evita injeção de HTML/script (XSS) mesmo que os dados venham
   futuramente de uma fonte externa (ex.: planilha, CMS ou API).
   ========================================================================== */
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* Gera o SVG genérico do frasco de acordo com a forma e categoria do produto. */
function bottleSVG(shape, category) {
  const paths = {
    classic: '<rect x="20" y="35" width="30" height="85" rx="4" class="cb-body"/><rect x="27" y="15" width="16" height="24" rx="3" class="cb-cap"/>',
    tall: '<rect x="24" y="25" width="22" height="100" rx="3" class="cb-body"/><rect x="29" y="8" width="12" height="20" rx="2" class="cb-cap"/>',
    facet: '<polygon points="35,15 55,35 55,110 35,125 15,110 15,35" class="cb-body"/><rect x="28" y="2" width="14" height="16" rx="2" class="cb-cap"/>'
  };
  const shapeMarkup = paths[shape] || paths.classic;
  return `<svg viewBox="0 0 70 130" class="card-bottle cat-${escapeHTML(category)}">${shapeMarkup}</svg>`;
}

/* ==========================================================================
   Renderiza os cards de produto e aplica o filtro ativo
   ========================================================================== */
let activeFilter = 'todos';

function renderProducts() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  const visible = PRODUCTS.filter((p) => activeFilter === 'todos' || p.category === activeFilter);

  if (visible.length === 0) {
    grid.innerHTML = '<p class="empty-state">Nenhum perfume nessa categoria no momento.</p>';
    return;
  }

  grid.innerHTML = visible.map((p) => `
    <article class="product-card is-visible" data-category="${escapeHTML(p.category)}">
      <div class="card-art">
        <div class="card-glow cat-${escapeHTML(p.category)}"></div>
        ${bottleSVG(p.shape, p.category)}
      </div>
      <span class="category-tag cat-${escapeHTML(p.category)}">${escapeHTML(p.category)}</span>
      <span class="product-brand">${escapeHTML(p.brand)}</span>
      <h3 class="product-name">${escapeHTML(p.name)}</h3>
      <p class="product-notes">${escapeHTML(p.notes)}</p>
      <div class="product-footer">
        <span class="product-price">${escapeHTML(p.price)}</span>
        <a class="buy-btn" href="https://wa.me/5500000000000?text=${encodeURIComponent('Olá! Tenho interesse no perfume ' + p.name + ' (' + p.brand + ').')}" target="_blank" rel="noopener noreferrer">Comprar</a>
      </div>
    </article>
  `).join('');
}

/* ==========================================================================
   Filtro de categorias
   ========================================================================== */
function setupFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-filter');
      buttons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      renderProducts();
    });
  });
}

/* ==========================================================================
   Menu mobile
   ========================================================================== */
function setupNav() {
  const toggle = document.querySelector('.nav-toggle');
  const list = document.getElementById('nav-list');
  if (!toggle || !list) return;

  toggle.addEventListener('click', () => {
    const open = list.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  list.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      list.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ==========================================================================
   Formulário de contato — validação e proteções básicas no cliente.

   IMPORTANTE (segurança):
   Este formulário roda inteiramente no navegador. Sem um back-end, ele NÃO
   envia e-mails de verdade — apenas simula o envio. Para produção, ligue-o a:
     - um serviço de formulário (Netlify Forms, Formspree, Getform) OU
     - uma função serverless própria que valide os dados novamente NO SERVIDOR.
   Nunca confie apenas na validação do cliente: ela pode ser desativada.
   ========================================================================== */
function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const status = document.getElementById('form-status');
  const fields = ['name', 'email', 'message'];

  const messages = {
    name: { valueMissing: 'Informe seu nome.', tooShort: 'Nome muito curto.' },
    email: { valueMissing: 'Informe seu e-mail.', typeMismatch: 'Informe um e-mail válido.' },
    message: { valueMissing: 'Escreva sua mensagem.', tooShort: 'Conte um pouco mais (mínimo 10 caracteres).' }
  };

  function showError(fieldName, input) {
    const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (!errorEl) return;
    if (input.validity.valid) { errorEl.textContent = ''; return; }
    const msgs = messages[fieldName] || {};
    if (input.validity.valueMissing) errorEl.textContent = msgs.valueMissing || 'Campo obrigatório.';
    else if (input.validity.tooShort) errorEl.textContent = msgs.tooShort || 'Valor muito curto.';
    else if (input.validity.typeMismatch) errorEl.textContent = msgs.typeMismatch || 'Valor inválido.';
    else errorEl.textContent = 'Verifique este campo.';
  }

  fields.forEach((name) => {
    const input = form.elements.namedItem(name);
    if (!input) return;
    input.addEventListener('blur', () => {
      input.setAttribute('data-touched', 'true');
      showError(name, input);
    });
    input.addEventListener('input', () => {
      if (input.getAttribute('data-touched') === 'true') showError(name, input);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    status.style.color = '';

    const honeypot = form.elements.namedItem('website');
    if (honeypot && honeypot.value.trim() !== '') {
      form.reset();
      status.textContent = 'Mensagem enviada! Responderemos em breve.';
      return;
    }

    let valid = true;
    fields.forEach((name) => {
      const input = form.elements.namedItem(name);
      input.setAttribute('data-touched', 'true');
      showError(name, input);
      if (!input.validity.valid) valid = false;
    });

    if (!valid) {
      status.style.color = '#E08E8E';
      status.textContent = 'Corrija os campos destacados antes de enviar.';
      return;
    }

    const payload = {
      name: form.elements.namedItem('name').value.trim(),
      email: form.elements.namedItem('email').value.trim(),
      message: form.elements.namedItem('message').value.trim()
    };

    console.info('Formulário pronto para envio (simulado):', payload);
    form.reset();
    status.textContent = 'Mensagem enviada! Responderemos em breve.';
  });
}

/* ==========================================================================
   Init
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  setupFilters();
  setupNav();
  setupContactForm();

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});