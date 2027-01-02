# FCosta Corretor de Imóveis — guia do projeto

Site estático (HTML/CSS/JS puro) publicado no Netlify em **fcostacorretor.com**.
Cada envio para a branch `main` no GitHub publica automaticamente.
Os dados dos imóveis vêm do Firebase Realtime Database. As fotos ficam no **Cloudinary**; o Supabase está desativado e não deve ser usado para novas fotos.
Responder e escrever textos sempre em **português do Brasil**.

## Identidade visual: "Painel realista", igual à Central FCosta (desde dez/2026)

Pedido do Sérgio em 23/12/2026: site e Painel ADM exatamente no princípio da Central (repo `central_fcosta`). Substitui o "Preto e Champanhe" abaixo, que continua carregado por baixo.
- Metal escovado (alumínio e grafite), placas com parafusos, teclas com relevo, campos como visor verde, preços e números em visor âmbar.
- Letra **Barlow Semi Condensed**; visores em **Share Tech Mono**.
- Sem animação e sem emoji nos botões. Cor cheia só na tecla (verde WhatsApp, dourado principal).
- `painel-real.css`: home, Comprar, Alugar, Lançamentos, `imovel.html`, `comprar-*/`, `lancamento-*/`, `imoveis-*.html`, `artigos/*/`. É sempre o último CSS da página.
- `painel-real-adm.css`: Painel ADM (importa o anterior).
- Capa com logos (30/12/2026): `fotos/<pasta>/capa-logo.jpg` (4:3, `fotoDestaque`, cartões) e `logo-40.jpg` (9:16, primeira de `fotos`, página). `capa-logo.jpg` nunca entra na galeria da página; o fundo da abertura da home usa a `01.jpg` limpa.
- `painel-real.js`: demais páginas; veste sozinho botões, cartões e campos. Com `data-site="1"` na tag, veste a página inteira (páginas públicas). Sem ele, só botões, cartões e campos (ferramentas internas). Não toca em contrato, recibo, prévia nem na impressão.
- Fundo (24/12/2026, escolha do Sérgio): revestimento cerâmico realista e discreto, `ceramica-claro.webp` (champanhe) e `ceramica-escuro.webp` (grafite), que repetem sem emenda. Ele rejeitou canos/relógios e depois a fachada de casas: o fundo não pode chamar mais atenção que os imóveis. Texto nunca fica direto sobre o fundo: sempre numa placa (`placas()` no `painel-real.js` faz isso sozinho). Painel ADM fica com alumínio liso.
- A barra de atalhos do celular (`#dock`) fica sempre parada: não esconder ao rolar (ele viu como "piscando").
- Os geradores (`estatico()` no `painel_adm.html` e `.github/robo/paginas-imoveis.mjs`) já colocam o link. Ao mudar o CSS, aumentar o `?v=` também neles.

## Visual anterior: "Preto e Champanhe" (portal de luxo, desde 22/11/2026)

Escolhida pelo Sérgio em 22/11/2026. Toda página pública nova ou alterada deve seguir este padrão.
O visual vem de camadas CSS carregadas por último (só aparência, sem mexer na lógica).

### Cores
| Uso | Cor |
|---|---|
| Fundo | `#0C0C0C` (superfícies `#141412`, `#121211`) |
| Champanhe (destaque) | `#C9A96E` · claro `#E3CFA4` / `#E8D3A2` |
| Texto | `#EDE8DF` (secundário `#A39D91`) |
| Bordas | `rgba(237,232,223,.10)` |
| Caixa de busca e selos sobre foto | branco `#fff` com texto `#0C0C0C` |
| WhatsApp | `#25D366` |

### Tipografia (escolha dele: opção 2)
- Títulos e preços: **Playfair Display** 600, `letter-spacing:-.005em`, números alinhados (`lining-nums`).
- Texto: **Inter** 400–700.
- Não usar letra fina/espaçada (Cormorant) nem caixa alta espaçada: ele rejeitou.

### Padrão de layout (inspirado em Zillow/Compass, sem copiar marca)
- Abertura com camada escura forte sobre foto/vídeo, texto branco com sombra, busca grande branca com abas.
- Cartões: foto grande (4:3), preço em destaque, "3 quartos | 2 banheiros | 2 vagas" numa linha, cantos de 14px.
- Página do imóvel: no celular a foto vem primeiro e ocupa a largura toda; no computador, mosaico (1 grande + 4).
- Setas das fotos com 60px; deslizar com o dedo nas listas (`toque-fotos.js`).
- Ícones: traço fino dourado (`icones.js` troca emojis por SVG). Não usar emojis como ícone.
- Botões com cantos suaves (10px), texto normal (sem caixa alta).
- Celular primeiro; respeitar `prefers-reduced-motion`.

### Arquivos
- `estilo-noir.css` + `estilo-portal.css`: página inicial.
- `estilo-noir-paginas.css` + `estilo-portal-paginas.css`: Comprar, Alugar, Lançamentos, `imovel.html` e páginas geradas `comprar-*/` e `lancamento-*/`.
- `estilo-noir-geral.css`: demais páginas públicas (financiamento, legislação, blog, galeria etc.) + botão fixo "Início" (`.fc-home`).
- `icones.js` e `toque-fotos.js`: ícones e deslizar.
- `painel_adm.html`: a função `estatico()` já inclui esses arquivos nas páginas que gera.
- Ao mudar um CSS, aumentar o `?v=` nos links para limpar o cache.
- Cuidado: arquivos HTML usam CRLF; ao editar por script, preservar as quebras de linha. Em comentário CSS nunca escrever `*/` dentro do texto.
- `tema-ouro.css` (tema antigo Preto & Ouro) continua carregado por baixo; as camadas novas vêm depois.
- Dez/2026: blocos "Acabamento dez/2026" no fim de `estilo-portal.css`, `estilo-portal-paginas.css` e `estilo-noir-geral.css` (sem caixa alta espaçada, aberturas pretas, preço em Playfair). O botão Sair público (`sair-fixo.js`) se encaixa sozinho na faixa do cabeçalho; se a página não tem cabeçalho, desce a abertura para não cobrir o título.
- Dez/2026: estilo "portfólio editorial" inspirado no Tijolo IA (aprovado pelo Sérgio): `home-extra.js` monta na home a faixa em números, atalhos com foto, "Imóveis por bairro" e chamadas com foto, só lendo o que a página já montou (sem mexer na lógica). CSS no fim de `estilo-portal.css`.

## Regras de trabalho
- Celular primeiro: nenhuma página pode ter rolagem horizontal em 375px.
- Ferramentas internas e geradores de documento (PIX, contratos, PTAM, laudo, financeiro, agenda, agente, lucro) mantêm o visual próprio por causa da impressão/PDF; não aplicar o tema nelas sem pedir.
- Nunca colocar senhas ou chaves no código.

## WhatsApp (24/12/2026, pedido do Sérgio)
- Todo botão de WhatsApp do site abre direto o **FCosta Virtual**: `https://wa.me/5511927614331`. Sem janela no meio e sem "Copiar número".
- `zap.js` cuida disso em todas as páginas públicas e nos geradores (`painel_adm.html` e `.github/robo/paginas-imoveis.mjs`). Página nova com WhatsApp: pôr `<script src="/zap.js?v=4" defer></script>` antes de `</body>`.
- Aplicativo FCosta da Play Store (`meu.fcosta.app2026`, WebView; clientes usam): a função `escada()` do `zap.js` tenta quatro caminhos, um por um, e só no fim cai na página do WhatsApp, que o Sérgio não quer ver. A marca `fcZapDireto` no localStorage pula o caminho que derruba a página.
- Exceção: o formulário `/anuncie` ainda envia para o (11) 99350-9109 e não carrega o `zap.js` (ele abriria o WhatsApp antes de conferir os campos).

## Botão "Voltar para Home" (25/12/2026, pedido do Sérgio)
- `inicio.js` põe o mesmo botão fixo, embaixo à esquerda, em todas as páginas, menos na inicial e no Painel ADM. É principalmente para o aplicativo FCosta, que só mostra o site; o aplicativo não precisa mudar.
- Página nova: pôr `<script src="/inicio.js?v=1" defer></script>` antes de `</body>`. Os geradores (`painel_adm.html` e `.github/robo/paginas-imoveis.mjs`) já colocam.

## Página inicial simples (30/12/2026, pedido do Sérgio: "muito confuso, muita informação")
- Ordem: abertura com busca, O que você procura, Imóveis (4 no celular, 6 no computador, depois "Mostrar mais"), Tours, Anunciar, Serviços, TV FCosta, cards do painel, Quem atende, Dúvidas, Contato.
- Não repetir informação nem criar seção nova sem ele pedir. Saíram da inicial: números, destaques repetidos (o "Destaque" do painel vem primeiro na lista), bairros, galeria, blog, "como trabalho" e compartilhar. Galeria e blog continuam no menu e em "Ver todos os serviços".
- `home-simples.css` é o último CSS da inicial. Teclas em prata; cor só no WhatsApp (verde) e na ação principal (dourado).
- As 13 páginas de região ficam no rodapé (`#regioes`, recolhido), para o Google continuar achando.

## Costinha, o mascote (01/01/2027, pedido do Sérgio: "não quero vídeo, somente o mascote")
- `costinha.js` põe o Costinha (`costinha.webp`) apontando para uma plaquinha com recado curto na inicial, Comprar, Alugar, Lançamentos, Financiamento e Anuncie. Uma vez por página, parado, sem vídeo. Recados na lista `RECADOS`.
- 02/01/2027 (pedido do Sérgio): ele ensina o caminho em TODAS as páginas públicas, com recado próprio e, se ajudar, um botão para o próximo passo. Quem carrega o `costinha.js` é o `inicio.js`; página nova: só uma linha em `RECADOS` (geradas: `GRUPOS`). Ferramentas internas não têm recado.
- Ele aponta para a esquerda e não pode ser espelhado (a placa FCOSTA ficaria ao contrário): o texto fica sempre à esquerda dele.
