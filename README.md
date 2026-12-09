# Ateliê Açúcar & Afeto — Landing page de encomendas

Projeto estático feito com HTML, CSS e JavaScript puro. Não precisa instalar dependências nem usar um servidor backend.

## Como visualizar

1. Extraia a pasta do projeto.
2. Abra o arquivo `index.html` no navegador ou use a extensão Live Server da sua IDE.

## Configurar o WhatsApp da confeiteira

Abra `assets/js/config.js` e altere:

```js
whatsappNumber: "5511999999999"
```

Use o número no formato internacional, com código do país + DDD + número, somente dígitos. Exemplo de formato brasileiro: `55` + DDD + telefone.

O botão de envio abre uma conversa no WhatsApp com mensagem preenchida contendo nome (quando informado), produtos, quantidades, valores, total estimado, data escolhida e horário pretendido para retirada (quando informado). A mensagem solicita que a confeiteira confirme a disponibilidade e o horário. O pedido não é confirmado automaticamente.

## Personalizar catálogo

Os produtos, descrições, categorias e preços estão no início de `assets/js/app.js`, no array `products`. As imagens correspondentes ficam em `assets/images/`.

## Estrutura

- `index.html` — estrutura da página
- `assets/css/styles.css` — estilos e responsividade
- `assets/js/config.js` — configurações da confeitaria e WhatsApp
- `assets/js/app.js` — catálogo, filtros, carrinho, data e mensagem do WhatsApp
- `assets/images/` — ilustrações SVG locais

## Observações

- O carrinho é salvo no navegador usando `localStorage`.
- O campo de data bloqueia datas anteriores ao dia atual.
- Os preços e itens são demonstrativos e devem ser adaptados ao cardápio real.
- A página não cobra pagamentos nem confirma disponibilidade; a confirmação é feita diretamente pela confeiteira no WhatsApp.
- `?preview=1` adiciona itens demonstrativos ao carrinho apenas para facilitar a visualização da captura de tela.
