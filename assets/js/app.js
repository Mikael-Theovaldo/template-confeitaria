const products = [
  {
    id: "floral", name: "Bolo Jardim de Afeto", category: "bolos", label: "O queridinho",
    description: "Cobertura rosa-avermelhada, rosas no topo e confeitos dourados para uma celebração marcante.", price: 185,
    image: "assets/images/bolo1.jpg", imageAlt: "Bolo rosa-avermelhado decorado com rosas e confeitos dourados"
  },
  {
    id: "chocolate", name: "Bolo Choco Intenso", category: "bolos", label: "Para chocólatras",
    description: "Cobertura de chocolate em efeito drip, rosetas e raspas para um visual intenso.", price: 165,
    image: "assets/images/bolo2.jpg", imageAlt: "Bolo Choco Intenso com cobertura de chocolate e raspas"
  },
  {
    id: "morango", name: "Bolo Morango & Nuvem", category: "bolos", label: "Leve e delicado",
    description: "Cobertura rosa em drip, rosetas delicadas e pequenas velas sobre base branca.", price: 175,
    image: "assets/images/bolo3.png", imageAlt: "Bolo branco com cobertura rosa em drip, rosetas e velas"
  },
  {
    id: "mini", name: "Kit Festa Mini", category: "kits", label: "Para comemorar",
    description: "Bolo decorado acompanhado de brigadeiros e cupcakes, em uma composição compacta para comemorar.", price: 249,
    image: "assets/images/kitfesta1.jpg", imageAlt: "Kit festa com bolo decorado, brigadeiros e cupcakes"
  },
  {
    id: "classico", name: "Kit Festa Clássico", category: "kits", label: "Mais escolhido",
    description: "Bolo confeitado com salgados, brigadeiros e cupcakes para uma mesa farta e colorida.", price: 389,
    image: "assets/images/kitfesta2.jpg", imageAlt: "Kit festa com bolo confeitado, salgados, brigadeiros e cupcakes"
  },
  {
    id: "completo", name: "Kit Festa Completo", category: "kits", label: "Festa completa",
    description: "Bolo rosa decorado, docinhos e mini salgados compõem uma seleção pronta para a festa.", price: 549,
    image: "assets/images/kitfesta3.jpg", imageAlt: "Kit festa com bolo rosa, docinhos e mini salgados"
  }
];

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const productGrid = document.getElementById("productGrid");
const productImageDialog = document.getElementById("productImageDialog");
const productImageDialogImage = document.getElementById("productImageDialogImage");
const productImageDialogClose = document.getElementById("productImageDialogClose");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const whatsappButton = document.getElementById("whatsappButton");
const whatsappContactButton = document.getElementById("whatsappContactButton");
const orderForm = document.getElementById("orderForm");
const eventDate = document.getElementById("eventDate");
const formHint = document.getElementById("formHint");
const toast = document.getElementById("toast");

let cart = loadCart();
let activeFilter = "todos";
let toastTimeout;

function formatPrice(value) {
  return currency.format(value);
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("acucar-afeto-cart") || "[]");
    return Array.isArray(saved) ? saved.filter(item => products.some(product => product.id === item.id) && Number(item.quantity) > 0) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("acucar-afeto-cart", JSON.stringify(cart));
  } catch {
    // O catálogo e o carrinho continuam funcionando mesmo quando o navegador bloqueia armazenamento local.
  }
}

function renderProducts() {
  const visibleProducts = products.filter(product => activeFilter === "todos" || product.category === activeFilter);
  productGrid.innerHTML = visibleProducts.map((product, index) => {
    const quantity = cart.find(item => item.id === product.id)?.quantity || 0;
    const productAction = quantity
      ? `<div class="quantity-control product-quantity-control" role="group" aria-label="Quantidade de ${product.name}"><button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Diminuir quantidade de ${product.name}">−</button><span>${quantity}</span><button type="button" data-quantity="${product.id}" data-change="1" aria-label="Aumentar quantidade de ${product.name}">+</button></div>`
      : `<button type="button" class="add-product" data-add="${product.id}">Adicionar <span>+</span></button>`;
    return `
    <article class="product-card${quantity ? " is-selected" : ""}" style="--card-index:${index}">
      <div class="product-image-wrap">
        <button class="product-image-view" type="button" data-view-product="${product.id}" aria-label="Ampliar imagem de ${product.name}">
          <img src="${product.image}" alt="${product.imageAlt}" loading="lazy" />
        </button>
        ${quantity ? `<span class="product-in-cart">${quantity} ${quantity === 1 ? "unidade" : "unidades"} no pedido</span>` : ""}
        ${quantity ? "" : `<button class="quick-add" type="button" data-add="${product.id}" aria-label="Adicionar ${product.name} ao pedido">+</button>`}
      </div>
      <div class="product-info">
        <span class="product-label">${product.label}</span>
        <span class="product-category">${product.category === "bolos" ? "BOLOS ARTESANAIS" : "KITS FESTEIROS"}</span>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-bottom"><div><small>A partir de</small><strong>${formatPrice(product.price)}</strong></div>${productAction}</div>
      </div>
    </article>
  `;
  }).join("");
}

function showProductImage(imageButton) {
  const image = imageButton.querySelector("img");
  if (!image) return;
  productImageDialogImage.src = image.currentSrc || image.src;
  productImageDialogImage.alt = image.alt;
  productImageDialog.showModal();
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  const product = products.find(item => item.id === id);
  showToast(`${product.name} adicionado ao pedido`);
}

function updateQuantity(id, change) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

function cartSummary() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => {
    const product = products.find(product => product.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
  return { totalItems, total };
}

function renderCart() {
  const { totalItems, total } = cartSummary();

  renderProducts();
  cartCount.textContent = totalItems;
  cartTotal.textContent = formatPrice(total);

  if (!cart.length) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <span class="empty-cart-icon" aria-hidden="true">♡</span>
        <strong>Seu carrinho está esperando por você</strong>
        <p>Adicione seus favoritos para montar sua encomenda.</p>
      </div>`;
  } else {
    cartItems.innerHTML = cart.map(item => {
      const product = products.find(entry => entry.id === item.id);
      if (!product) return "";
      return `
        <div class="cart-line">
          <img src="${product.image}" alt="" />
          <div class="cart-line-info"><strong>${product.name}</strong><span>${formatPrice(product.price)} cada</span><div class="quantity-control"><button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Diminuir quantidade de ${product.name}">−</button><span>${item.quantity}</span><button type="button" data-quantity="${product.id}" data-change="1" aria-label="Aumentar quantidade de ${product.name}">+</button></div></div>
          <div class="cart-line-end"><strong>${formatPrice(product.price * item.quantity)}</strong><button type="button" class="remove-item" data-remove="${product.id}" aria-label="Remover ${product.name}">×</button></div>
        </div>`;
    }).join("");
  }

  const canFinalizeOrder = updateOrderActions();
  if (cart.length === 0) formHint.textContent = "Adicione ao menos um produto e escolha a data para continuar.";
  else if (!canFinalizeOrder) formHint.textContent = "Preencha os campos obrigatórios para enviar sua consulta.";
  else formHint.textContent = "Tudo pronto! Seu pedido será enviado para confirmação.";

  updateOrderFloat();
  renderOrderSheet();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2600);
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(year, month - 1, day, 12));
}

function buildWhatsAppMessage() {
  const name = document.getElementById("customerName").value.trim();
  const date = eventDate.value;
  const time = document.getElementById("eventTime").value.trim();
  const dateLabel = date ? formatDate(date) : "A combinar";
  const lines = cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    return `• ${product.name} — ${item.quantity}x ${formatPrice(product.price)} = ${formatPrice(product.price * item.quantity)}`;
  });
  const total = cart.reduce((sum, item) => sum + products.find(product => product.id === item.id).price * item.quantity, 0);

  const greeting = name
    ? `Olá! Meu nome é ${name} e gostaria de fazer uma encomenda com ${SITE_CONFIG.bakeryName}. 😊`
    : `Olá! Gostaria de fazer uma encomenda com ${SITE_CONFIG.bakeryName}. 😊`;

  return [
    greeting,
    "",
    "*Meu pedido:*",
    ...lines,
    `*Valor estimado: ${formatPrice(total)}*`,
    "",
    `*Data desejada:* ${dateLabel}`,
    `*Horário pretendido para retirada:* ${time || "A combinar"}`,
    "",
    "Você poderia, por gentileza, verificar a disponibilidade para essa data e confirmar o horário possível? Também gostaria de combinar os detalhes da encomenda.",
    "",
    "Aguardo seu retorno. Obrigado(a)! 💛"
  ].join("\n");
}

function openWhatsAppWithMessage(message) {
  const number = String(SITE_CONFIG.whatsappNumber || "").replace(/\D/g, "");
  if (!number || number === "5511999999999") {
    showToast("Configure o WhatsApp da confeiteira em assets/js/config.js.");
    return;
  }
  const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

/* =========================================
   Resumo flutuante do pedido e painel
   "Ver pedido" (dispositivos móveis)
   ========================================= */
const orderFloat = document.getElementById("orderFloat");
const floatQty = document.getElementById("floatQty");
const floatTotal = document.getElementById("floatTotal");
const openOrderSheetButton = document.getElementById("openOrderSheet");
const floatWhatsAppButton = document.getElementById("floatWhatsApp");
const orderSheet = document.getElementById("orderSheet");
const sheetOverlay = document.getElementById("sheetOverlay");
const sheetCloseButton = document.getElementById("sheetClose");
const sheetItemsElement = document.getElementById("sheetItems");
const sheetCountElement = document.getElementById("sheetCount");
const sheetTotalElement = document.getElementById("sheetTotal");
const sheetContinueButton = document.getElementById("sheetContinueOrder");

function updateOrderActions() {
  const canFinalizeOrder = cart.length > 0 && orderForm.checkValidity();
  whatsappButton.disabled = !canFinalizeOrder;
  floatWhatsAppButton.disabled = !canFinalizeOrder;
  sheetContinueButton.disabled = cart.length === 0;
  return canFinalizeOrder;
}

function updateOrderFormState() {
  const canFinalizeOrder = updateOrderActions();
  if (cart.length === 0) formHint.textContent = "Adicione ao menos um produto e escolha a data para continuar.";
  else if (!canFinalizeOrder) formHint.textContent = "Preencha os campos obrigatórios para enviar sua consulta.";
  else formHint.textContent = "Tudo pronto! Seu pedido será enviado para confirmação.";
}

function isMobileLayout() {
  return window.innerWidth <= 800;
}

function updateOrderFloat() {
  const shouldShow = cart.length > 0 && isMobileLayout();
  if (shouldShow) {
    orderFloat.classList.add("visible");
    orderFloat.setAttribute("aria-hidden", "false");
    const { totalItems, total } = cartSummary();
    floatQty.textContent = totalItems === 1 ? "1 item selecionado" : `${totalItems} itens selecionados`;
    floatTotal.textContent = formatPrice(total);
    document.documentElement.style.setProperty("--float-h", `${orderFloat.offsetHeight}px`);
    document.body.classList.add("float-visible");
  } else {
    orderFloat.classList.remove("visible");
    orderFloat.setAttribute("aria-hidden", "true");
    document.body.classList.remove("float-visible");
    document.documentElement.style.removeProperty("--float-h");
  }
}

function renderOrderSheet() {
  if (!cart.length) {
    sheetItemsElement.innerHTML = `
      <div class="sheet-empty">
        <span class="sheet-empty-icon" aria-hidden="true">♡</span>
        <strong>Seu pedido ainda está vazio</strong>
        <p>Adicione itens do cardápio para ver o resumo aqui.</p>
      </div>`;
    sheetCountElement.textContent = "0";
    sheetTotalElement.textContent = formatPrice(0);
    return;
  }
  sheetItemsElement.innerHTML = cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    if (!product) return "";
    const subtotal = product.price * item.quantity;
    return `
      <div class="sheet-line">
        <img src="${product.image}" alt="${product.imageAlt}" class="sheet-line-image" loading="lazy" />
        <div class="sheet-line-info">
          <strong class="sheet-line-name">${product.name}</strong>
          <span class="sheet-line-meta">${product.category === "bolos" ? "Bolos artesanais" : "Kits festeiros"} • ${formatPrice(product.price)} cada</span>
          <div class="quantity-control">
            <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Diminuir quantidade de ${product.name}">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Aumentar quantidade de ${product.name}">+</button>
          </div>
        </div>
        <div class="sheet-line-end">
          <strong>${formatPrice(subtotal)}</strong>
          <button type="button" class="sheet-remove" data-remove="${product.id}" aria-label="Remover ${product.name}">×</button>
        </div>
      </div>`;
  }).join("");
  const { totalItems, total } = cartSummary();
  sheetCountElement.textContent = totalItems;
  sheetTotalElement.textContent = formatPrice(total);
}

function openOrderSheet() {
  renderOrderSheet();
  orderSheet.classList.add("open");
  orderSheet.setAttribute("aria-hidden", "false");
  sheetOverlay.classList.add("visible");
  sheetOverlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("sheet-open");
  sheetCloseButton.focus();
}

function closeOrderSheet() {
  if (orderSheet.contains(document.activeElement)) {
    const focusTarget = openOrderSheetButton.getClientRects().length
      ? openOrderSheetButton
      : eventDate;
    focusTarget.focus({ preventScroll: true });
  }
  orderSheet.classList.remove("open");
  orderSheet.setAttribute("aria-hidden", "true");
  sheetOverlay.classList.remove("visible");
  sheetOverlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("sheet-open");
}

function sendOrderByWhatsApp() {
  if (!cart.length) {
    showToast("Adicione ao menos um produto ao seu pedido.");
    return;
  }
  if (!orderForm.checkValidity()) {
    orderForm.reportValidity();
    return;
  }
  openWhatsAppWithMessage(buildWhatsAppMessage());
}

whatsappContactButton.addEventListener("click", () => {
  openWhatsAppWithMessage(`Olá! Tenho uma dúvida ou gostaria de fazer um pedido personalizado com ${SITE_CONFIG.bakeryName}. Poderiam me ajudar? 😊`);
});

openOrderSheetButton.addEventListener("click", openOrderSheet);
sheetCloseButton.addEventListener("click", closeOrderSheet);
sheetOverlay.addEventListener("click", closeOrderSheet);
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (productImageDialog.open) productImageDialog.close();
  if (orderSheet.classList.contains("open")) closeOrderSheet();
});

sheetItemsElement.addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) updateQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
  if (removeButton) removeFromCart(removeButton.dataset.remove);
});

floatWhatsAppButton.addEventListener("click", event => {
  event.preventDefault();
  sendOrderByWhatsApp();
});

sheetContinueButton.addEventListener("click", () => {
  closeOrderSheet();
  eventDate.scrollIntoView({ behavior: "smooth", block: "center" });
  eventDate.focus({ preventScroll: true });
});

window.addEventListener("resize", updateOrderFloat);

/* Esconde o resumo flutuante quando o usuário chega ao formulário "Seu pedido" */
const orderCardElement = document.getElementById("pedido");
if (orderCardElement) {
  const orderObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        document.body.classList.add("order-visible");
      } else {
        document.body.classList.remove("order-visible");
      }
      updateOrderFloat();
    });
  }, { threshold: 0.12, rootMargin: "-10% 0% -10% 0%" });
  orderObserver.observe(orderCardElement);
}

productGrid.addEventListener("click", event => {
  const imageButton = event.target.closest("[data-view-product]");
  const button = event.target.closest("[data-add]");
  const quantityButton = event.target.closest("[data-quantity]");
  if (imageButton) {
    showProductImage(imageButton);
    return;
  }
  if (button) addToCart(button.dataset.add);
  if (quantityButton) updateQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
});

productImageDialogClose.addEventListener("click", () => productImageDialog.close());
productImageDialog.addEventListener("click", event => {
  if (event.target === productImageDialog) productImageDialog.close();
});

cartItems.addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) updateQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
  if (removeButton) removeFromCart(removeButton.dataset.remove);
});

document.querySelectorAll(".filter-tab").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter-tab").forEach(tab => {
      const active = tab === button;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
    renderProducts();
  });
});

orderForm.addEventListener("input", updateOrderFormState);
orderForm.addEventListener("change", updateOrderFormState);

orderForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!cart.length) {
    showToast("Adicione ao menos um produto ao seu pedido.");
    return;
  }
  if (!eventDate.value) {
    eventDate.focus();
    showToast("Escolha a data desejada para continuar.");
    return;
  }
  openWhatsAppWithMessage(buildWhatsAppMessage());
});

const mobileMenuToggle = document.getElementById("mobileMenuToggle");
const mobileNav = document.getElementById("mobileNav");
mobileMenuToggle.addEventListener("click", () => {
  const isOpen = mobileMenuToggle.getAttribute("aria-expanded") === "true";
  mobileMenuToggle.setAttribute("aria-expanded", String(!isOpen));
  mobileNav.classList.toggle("open", !isOpen);
});
mobileNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mobileMenuToggle.setAttribute("aria-expanded", "false");
  mobileNav.classList.remove("open");
}));

document.getElementById("currentYear").textContent = new Date().getFullYear();

// Data mínima: hoje, no horário local do navegador.
const today = new Date();
const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
eventDate.min = localToday;

renderCart();

/*
  Prévia visual para a captura de tela (?preview=1): preenche o carrinho
  com itens demonstrativos. O site normal abre com o carrinho vazio.
*/
if (new URLSearchParams(window.location.search).has("preview")) {
  cart = [{ id: "floral", quantity: 1 }, { id: "classico", quantity: 1 }];
  saveCart();
  renderCart();
  const showcaseDate = new Date();
  showcaseDate.setDate(showcaseDate.getDate() + 11);
  eventDate.value = `${showcaseDate.getFullYear()}-${String(showcaseDate.getMonth() + 1).padStart(2, "0")}-${String(showcaseDate.getDate()).padStart(2, "0")}`;
  formHint.textContent = "Tudo pronto! Seu pedido será enviado para confirmação.";
}
