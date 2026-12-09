/*
 * Personalize este arquivo para cada confeitaria.
 * O WhatsApp deve ter código do país + DDD + número, apenas dígitos.
 * Vazio, o site abre uma prévia da mensagem para você testar a demonstração.
 * Use uma chave de carrinho diferente para cada loja que compartilhar o mesmo domínio.
 */
const SITE_CONFIG = {
  bakeryName: "Flor de Açúcar",
  whatsappNumber: "",
  cartKey: "flor-de-acucar-cart",
  // Dias corridos a partir da data local do dispositivo. Zero permite o próprio dia.
  minimumLeadDays: 0,

  // Mantenha os identificadores dos produtos estáveis para preservar carrinhos salvos.
  categories: {
    bolos: "Bolos artesanais",
    kits: "Kits festa"
  },
  products: [
    {
      id: "morango",
      category: "bolos",
      name: "Morango & Baunilha",
      description: "Massa de baunilha, creme leve e morangos frescos.",
      price: 185,
      image: "assets/images/morango.webp",
      alt: "Bolo rosa com morangos frescos e flores pequenas"
    },
    {
      id: "chocolate",
      category: "bolos",
      name: "Chocolate Intenso",
      description: "Massa de cacau, ganache cremosa e raspas de chocolate.",
      price: 165,
      image: "assets/images/chocolate.webp",
      alt: "Bolo de chocolate com ganache e raspas de chocolate"
    },
    {
      id: "floral",
      category: "bolos",
      name: "Jardim de Açúcar",
      description: "Bolo com acabamento vintage e flores delicadas em tons de rosa.",
      price: 195,
      image: "assets/images/floral.webp",
      alt: "Bolo branco com acabamento de bico e flores rosa"
    },
    {
      id: "mini",
      category: "kits",
      name: "Kit Mini Celebração",
      description: "Um bolo pequeno e brigadeiros para uma comemoração íntima.",
      price: 249,
      image: "assets/images/kit-mini.webp",
      alt: "Bolo pequeno ao lado de uma seleção de brigadeiros"
    },
    {
      id: "classico",
      category: "kits",
      name: "Kit Festa Clássica",
      description: "Bolo decorado, cupcakes e brigadeiros para compartilhar.",
      price: 389,
      image: "assets/images/kit-classico.webp",
      alt: "Bolo rosa, cupcakes e brigadeiros sobre uma mesa de festa"
    },
    {
      id: "completo",
      category: "kits",
      name: "Kit Mesa Completa",
      description: "Bolo, docinhos e mini salgados para compor a mesa da sua celebração.",
      price: 549,
      image: "assets/images/kit-completo.webp",
      alt: "Bolo de aniversário acompanhado de docinhos e mini salgados"
    }
  ],

  // Adapte as respostas à antecedência e às condições praticadas pela loja.
  faq: [
    ["Com quanta antecedência devo pedir?", "Informe a data desejada ao montar o pedido. A confeiteira confirma pelo WhatsApp se consegue atender a sua data."],
    ["Posso escolher o sabor ou a decoração?", "Sim. Descreva o que você tem em mente no campo de detalhes do pedido. A confeiteira pode sugerir opções e confirmar o orçamento."],
    ["Como combino a retirada ou entrega?", "Informe o horário de retirada de sua preferência. Se precisar de entrega, consulte pelo WhatsApp a disponibilidade para o seu endereço."],
    ["Como informo uma alergia alimentar?", "Descreva a restrição no pedido e confirme com a confeiteira os ingredientes e o risco de contaminação cruzada antes de encomendar."]
  ]
};
