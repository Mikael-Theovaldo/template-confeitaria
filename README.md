# Flor de Açúcar

Template de confeitaria artesanal com cardápio filtrável, sacola e encaminhamento de pedidos por WhatsApp. O projeto usa HTML, CSS e JavaScript e pode ser aberto diretamente no navegador.

## Visualizar

Extraia o ZIP e abra `index.html`. Para editar com recarregamento automático, você pode usar um servidor estático da sua IDE. Com Python disponível, execute `python3 -m http.server 3000` dentro da pasta do projeto e acesse `http://localhost:3000`.

## Configurar uma loja

1. Abra `assets/js/config.js`. Edite `bakeryName`, `whatsappNumber` e `minimumLeadDays`. Use código do país, DDD e telefone, somente dígitos. Para o Brasil, use o formato `55` + DDD + telefone.
2. Atualize as categorias, os produtos, os preços em reais e as perguntas frequentes no mesmo arquivo. Mantenha cada `id` único e estável. Configure uma `cartKey` por loja quando várias páginas estiverem no mesmo domínio.
3. Substitua as imagens em `assets/images/`. Atualize os caminhos e textos alternativos no catálogo e no HTML. A abertura usa `bolo-home.webp` em todos os dispositivos e mantém a proporção original 3:2 no celular.
4. Edite o texto institucional, o nome de fallback, a descrição da página e a legenda da foto de abertura em `index.html`. A paleta e as fontes estão no início de `assets/css/styles.css`.
5. Teste um pedido no celular com o número real. Se o telefone estiver vazio, o botão abre uma prévia copiável da mensagem. A página encaminha a consulta e a confeiteira confirma a encomenda em conversa.
6. Publique a pasta inteira em uma hospedagem estática, como GitHub Pages. O arquivo `index.html` e a pasta `assets` devem ficar juntos na raiz publicada. Os caminhos relativos também funcionam quando o site é servido em uma subpasta.

Os preços, a marca e as fotos geradas são demonstrativos. Para cada loja, use as fotos, descrições e condições correspondentes aos produtos reais. As licenças da tipografia acompanham os arquivos das fontes.

## Organização

```text
flor-de-acucar/
├── index.html           # Estrutura da página e diálogos
├── README.md            # Configuração e publicação
└── assets/
    ├── css/             # Estilos, fontes locais e licenças
    │   └── styles.css
    ├── images/          # Imagens em WebP e favicon
    └── js/
        ├── config.js    # Marca, catálogo, regras de data e contato
        └── app.js       # Filtros, sacola, diálogos e mensagem
```

O navegador salva somente identificadores dos produtos e quantidades na sacola. Os dados do formulário integram a mensagem pré-preenchida para o WhatsApp. O template funciona sem servidor de aplicação ou serviço de pagamento.
