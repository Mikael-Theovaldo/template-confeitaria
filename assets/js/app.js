"use strict";

// Localiza os elementos da página e indexa o catálogo para consultar produtos pelo ID.
const find = (selector, container = document) => container.querySelector(selector);
const findAll = (selector, container = document) => [...container.querySelectorAll(selector)];
const catalog = new Map(SITE_CONFIG.products.map(product => [product.id, product]));
const priceFormat = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const money = amount => priceFormat.format(amount / 100);
const priceInCents = product => Math.round(product.price * 100);
const productsGrid = find("#products");
const filters = find("#filters");
const cartLines = find("#cart-lines");
const orderDialog = find("#order-dialog");
const orderForm = find("#order-form");
const orderDate = find("#order-date");
const photoDialog = find("#photo-dialog");
const contactDialog = find("#contact-dialog");
const mobileCart = find("#mobile-cart");
const menuButton = find("#menu-button");
const mobileNav = find("#mobile-nav");
const toast = find("#toast");
const quantityLimit = 99;
let activeCategory = "todos";
let toastTimer;
let cart = loadCart();

// Recupera carrinhos anteriores e ignora produtos excluídos ou dados inválidos.
function loadCart() {
  const savedCart = new Map();
  try {
    const saved = JSON.parse(localStorage.getItem(SITE_CONFIG.cartKey) || "[]");
    if (Array.isArray(saved)) {
      saved.forEach(item => {
        if (!item || !catalog.has(item.id)) return;
        const quantity = Number(item.quantity);
        if (!Number.isSafeInteger(quantity) || quantity < 1) return;
        savedCart.set(item.id, Math.min(quantityLimit, (savedCart.get(item.id) || 0) + quantity));
      });
    }
  } catch {
    // Quando o armazenamento estiver indisponível, o carrinho funciona em memória.
  }
  return savedCart;
}

function saveCart() {
  try {
    const entries = [...cart].map(([id, quantity]) => ({ id, quantity }));
    localStorage.setItem(SITE_CONFIG.cartKey, JSON.stringify(entries));
  } catch {
    // Preserva a sessão de compra mesmo em navegadores que bloqueiam localStorage.
  }
}

// Escapa campos do catálogo que serão inseridos em textos e atributos HTML.
function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

function categoryLabel(category) {
  return SITE_CONFIG.categories[category] || "";
}

function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
}

function renderFilters() {
  const entries = [["todos", "Todos"], ...Object.entries(SITE_CONFIG.categories)];
  filters.innerHTML = entries.map(([id, label]) =>
    `<button type="button" data-filter="${escapeHtml(id)}" aria-pressed="${activeCategory === id}">${escapeHtml(label)}</button>`
  ).join("");
}

// Recria os cartões quando o filtro muda. Ao ajustar quantidade, só muda a ação daquele cartão.
function renderProducts() {
  const visible = [...catalog.values()].filter(product => activeCategory === "todos" || product.category === activeCategory);
  productsGrid.innerHTML = visible.map(product => {
    const id = escapeHtml(product.id);
    const title = escapeHtml(product.name);
    return `<article class="product-card" data-card="${id}">
      <button class="product-photo" type="button" data-photo="${id}" aria-label="Ver foto e detalhes de ${title}">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.alt)}" width="512" height="512" loading="lazy" decoding="async">
        <span class="icon-button" aria-hidden="true">${icon("expand")}</span>
      </button>
      <div class="product-copy">
        <span class="product-category">${escapeHtml(categoryLabel(product.category))}</span>
        <h3>${title}</h3><p>${escapeHtml(product.description)}</p>
        <div class="product-end">
          <div class="price"><small>A partir de</small><strong>${money(priceInCents(product))}</strong></div>
          <div data-action>${productAction(product)}</div>
        </div>
      </div>
    </article>`;
  }).join("");
  find("#catalog-count").textContent = visible.length === 1 ? "1 opção" : `${visible.length} opções`;
}

function productAction(product) {
  if (cart.has(product.id)) return quantityControl(product, cart.get(product.id));
  return `<button type="button" class="button button-outline product-add" data-change="1" aria-label="Adicionar ${escapeHtml(product.name)}">Adicionar <span aria-hidden="true">+</span></button>`;
}

function quantityControl(product, quantity) {
  const title = escapeHtml(product.name);
  return `<div class="quantity" role="group" aria-label="Quantidade de ${title}">
    <button type="button" data-change="-1" aria-label="Diminuir quantidade de ${title}">−</button>
    <span>${quantity}</span>
    <button type="button" data-change="1" aria-label="Aumentar quantidade de ${title}" ${quantity >= quantityLimit ? "disabled" : ""}>+</button>
  </div>`;
}

// Calcula em centavos para evitar arredondamento acumulado nos totais.
function cartSummary() {
  let count = 0;
  let total = 0;
  for (const [id, quantity] of cart) {
    count += quantity;
    total += priceInCents(catalog.get(id)) * quantity;
  }
  return { count, total };
}

function renderCart() {
  const { count, total } = cartSummary();
  findAll("[data-count]").forEach(label => { label.textContent = count; });
  findAll("[data-total]").forEach(label => { label.textContent = money(total); });
  find("#mobile-items").textContent = count === 1 ? "1 item" : `${count} itens`;
  mobileCart.hidden = count === 0;
  orderForm.hidden = count === 0;
  find("#empty-state").hidden = count !== 0;

  cartLines.innerHTML = [...cart].map(([id, quantity]) => {
    const product = catalog.get(id);
    return `<div class="cart-line" data-cart-line="${escapeHtml(id)}">
      <img src="${escapeHtml(product.image)}" alt="">
      <div><strong>${escapeHtml(product.name)}</strong><span class="unit-price">${money(priceInCents(product))} / un.</span></div>
      ${quantityControl(product, quantity)}
    </div>`;
  }).join("");
}

// Ao trocar os botões após um clique, devolve o foco para o controle equivalente.
function changeQuantity(button) {
  const card = button.closest("[data-card]");
  const id = card?.dataset.card || button.closest("[data-cart-line]").dataset.cartLine;
  const product = catalog.get(id);
  const previous = cart.get(id) || 0;
  const change = Number(button.dataset.change);
  const next = Math.min(quantityLimit, previous + change);
  const restoreFocus = document.activeElement === button;
  const productSlot = find(`[data-card="${CSS.escape(id)}"] [data-action]`);

  if (next > 0) cart.set(id, next);
  else cart.delete(id);
  saveCart();
  renderCart();
  if (productSlot) productSlot.innerHTML = productAction(product);

  if (restoreFocus) {
    const line = find(`[data-cart-line="${CSS.escape(id)}"]`, cartLines);
    const scope = card ? productSlot : line || cartLines;
    const equivalent = find(`button[data-change="${change}"]:enabled`, scope);
    const nextFocus = equivalent || find("button:enabled", scope) || find("#order-title");
    nextFocus.focus({ preventScroll: true });
  }

  // Anuncia o ajuste no catálogo sem reabrir a sacola a cada adição.
  if (card) {
    showToast(next > 0 ? `${product.name} · ${next} no pedido` : `${product.name} removido do pedido`);
  }
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ""; }, 2100);
}

// Usa a data local e o calendário para respeitar fuso e viradas de mês.
function updateMinimumDate() {
  const now = new Date();
  const lead = Math.max(0, SITE_CONFIG.minimumLeadDays || 0);
  now.setDate(now.getDate() + lead);
  const pad = value => String(value).padStart(2, "0");
  orderDate.min = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function openOrder() {
  setMenu(false);
  updateMinimumDate();
  orderDialog.showModal();
}

// Exibe a descrição completa, também acessível pelos cards compactos do celular.
function showPhoto(id) {
  const product = catalog.get(id);
  const image = find("#full-photo");
  image.src = product.image;
  image.alt = product.alt;
  find("#photo-title").textContent = product.name;
  find("#photo-description").textContent = product.description;
  photoDialog.showModal();
}

function setMenu(open) {
  mobileNav.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  find("use", menuButton).setAttribute("href", open ? "#icon-close" : "#icon-menu");
}

// Monta uma mensagem legível para a confeiteira responder com orçamento e disponibilidade.
function orderMessage() {
  const fields = new FormData(orderForm);
  const date = fields.get("date").split("-").reverse().join("/");
  const name = fields.get("name").trim();
  const time = fields.get("time");
  const notes = fields.get("notes").trim();
  const lines = [...cart].map(([id, quantity]) => {
    const product = catalog.get(id);
    return `• ${quantity} × ${product.name} — ${money(priceInCents(product) * quantity)}`;
  });
  return [
    `Olá, ${SITE_CONFIG.bakeryName}! Gostaria de consultar uma encomenda.`,
    ...(name ? [`Meu nome é ${name}.`] : []),
    "",
    ...lines,
    `Total estimado: ${money(cartSummary().total)}`,
    "",
    `Data desejada: ${date}`,
    ...(time ? [`Horário de retirada: ${time}`] : []),
    ...(notes ? [`Detalhes: ${notes}`] : []),
    "",
    "Pode confirmar a disponibilidade e o valor final?"
  ].join("\n");
}

function openWhatsApp(message) {
  // Sem telefone configurado, a demonstração mostra o texto sem direcionar a terceiros.
  if (!/^[1-9]\d{7,14}$/.test(SITE_CONFIG.whatsappNumber)) {
    find("#message-preview").value = message;
    find("#copy-message").textContent = "Copiar mensagem";
    contactDialog.showModal();
    return;
  }
  const target = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(target, "_blank", "noopener,noreferrer");
}

// Delegação mantém funcionando os controles gerados depois de filtros e ajustes.
filters.addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button || button.dataset.filter === activeCategory) return;
  find('[aria-pressed="true"]', filters).setAttribute("aria-pressed", "false");
  button.setAttribute("aria-pressed", "true");
  activeCategory = button.dataset.filter;
  renderProducts();
});

document.addEventListener("click", event => {
  const control = event.target.closest("button, [data-close]");
  if (control?.matches("[data-open-order]")) openOrder();
  if (control?.matches("[data-change]")) changeQuantity(control);
  if (control?.matches("[data-photo]")) showPhoto(control.dataset.photo);
  if (control?.matches("[data-close]")) control.closest("dialog").close();
  if (control?.matches("[data-contact]")) {
    openWhatsApp(`Olá, ${SITE_CONFIG.bakeryName}! Gostaria de conversar sobre uma encomenda.`);
  }
  if (!mobileNav.hidden && (event.target.closest(".mobile-nav a") || !event.target.closest(".mobile-nav, #menu-button"))) setMenu(false);
});

menuButton.addEventListener("click", () => setMenu(mobileNav.hidden));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !mobileNav.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});
matchMedia("(min-width: 860px)").addEventListener("change", () => setMenu(false));

orderForm.addEventListener("submit", event => {
  event.preventDefault();
  updateMinimumDate();
  if (cart.size && orderForm.reportValidity()) openWhatsApp(orderMessage());
});
orderDialog.addEventListener("close", () => {
  if (document.activeElement === document.body) find(".header-order").focus({ preventScroll: true });
});

// Fecha ao tocar na área escurecida, sem fechar quando o gesto começa no conteúdo.
[orderDialog, photoDialog, contactDialog].forEach(dialog => {
  const outside = event => {
    const box = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom);
  };
  let startedOutside = false;
  dialog.addEventListener("pointerdown", event => { startedOutside = outside(event); });
  dialog.addEventListener("click", event => { if (startedOutside && outside(event)) dialog.close(); });
});

find("#copy-message").addEventListener("click", async event => {
  const button = event.currentTarget;
  const preview = find("#message-preview");
  try {
    await navigator.clipboard.writeText(preview.value);
    button.textContent = "Mensagem copiada";
  } catch {
    // Em arquivos locais ou navegadores restritos, seleciona o texto para cópia manual.
    preview.focus();
    preview.select();
    button.textContent = "Use a opção de copiar do navegador";
  }
});

// Aplica a identidade comercial e renderiza o conteúdo inicial do template.
findAll("[data-brand]").forEach(element => { element.textContent = SITE_CONFIG.bakeryName; });
document.title = `${SITE_CONFIG.bakeryName} · Confeitaria artesanal`;
find("#year").textContent = new Date().getFullYear();
find("#faq-list").innerHTML = SITE_CONFIG.faq.map(([question, answer]) =>
  `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`
).join("");
updateMinimumDate();
renderFilters();
renderProducts();
renderCart();
