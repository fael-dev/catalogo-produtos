# Catálogo de Produtos

Catálogo em Vue 3 com Vite e Vue Router 4. A vitrine e a gestão compartilham uma identidade editorial: papel claro, grafite, terracota, títulos Georgia e códigos em IBM Plex Mono. Somente o front-end foi alterado.

## Executar no Windows

Abra o PowerShell **na pasta do projeto** e execute:

```powershell
npm.cmd install
npm.cmd run dev
```

O Vite abre automaticamente a tela `/login` no navegador. O endereço inicial `/` também redireciona para o login. Use `npm.cmd` para evitar o bloqueio de `npm.ps1`, sem mudar a política do PowerShell. Node instalado pode ser conferido com `node --version`.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

## Login obrigatório

Todas as páginas exigem sessão, inclusive a home, a vitrine, os detalhes e a lista de interesse. A única rota sem sessão é `/login`. Ao acessar um link diretamente, o sistema guarda o destino e retorna a ele após o login.

- Administrador: **admin@teste.com** — gerencia produtos e categorias; entra no painel `/admin`.
- Cliente: **cliente@teste.com** — navega na vitrine e monta o orçamento; entra na home `/inicio`.
- Senha: **123456**
- Clique em **Sair**, na vitrine ou na gestão, para encerrar a sessão.
- Informe somente e-mail e senha no formulário. O perfil é identificado automaticamente pelas credenciais. Os dados das duas contas aparecem em **Acesso de demonstração**.
- O login é simulado no navegador. A sessão fica somente em memória: atualizar ou reabrir a aplicação exige novo login. Os cadastros, imagens e a lista de interesse são preservados.
- O cliente não vê a opção Admin e é redirecionado à vitrine se tentar abrir uma rota administrativa. O perfil é determinado exclusivamente pela conta autenticada.
- A proteção de rotas demonstra o fluxo do front-end. Na integração real, o servidor deve autenticar e autorizar todas as operações.

## Páginas e recursos

| Rota                         | Conteúdo                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------- |
| `/`                          | Entrada: redireciona sempre para o login                                                     |
| `/inicio`                    | Home editorial, seleção de destaques e categorias                                            |
| `/catalogo`                  | Busca, categoria, preço, disponibilidade, cor, tamanho, ordenação e gaveta móvel de filtros  |
| `/produtos/:id`              | Galeria, opções do produto, descrição, preço e inclusão na lista                             |
| `/interesses`                | Quantidades, totais, revisão e geração de orçamento para baixar em TXT                       |
| `/admin`                     | Totais reais do catálogo e últimos produtos editados                                         |
| `/admin/produtos`            | Tabela com busca, filtros, ordenação, edição, duplicação, publicação, exclusão e restauração |
| `/admin/produtos/novo`       | Cadastro de produto                                                                          |
| `/admin/produtos/:id/editar` | Edição e prévia antes de salvar                                                              |
| `/admin/categorias`          | Criar, renomear e reordenar categorias                                                       |

As rotas antigas `/carrinho`, `/visao-geral` e `/admin/login` redirecionam para as páginas correspondentes.

### Produto, imagens e publicação

O formulário organiza identidade, imagens, variações e publicação. Cada produto pode ter até seis fotos JPG, PNG ou WebP, com até 20 MB por arquivo. O processamento local reduz a maior dimensão para 700 px e converte em JPEG. Use as setas para reordenar: a primeira foto é a principal. Também há ilustração padrão, texto alternativo editável e remoção de fotos.

Cada produto aceita até quatro atributos, como Cor e Tamanho, com opções separadas por vírgula. Publicar exige nome, categoria, preço, descrição e pelo menos uma imagem. Um rascunho pode ser salvo antes das fotos e da descrição. Produtos esgotados continuam visíveis, com rótulo, mas não podem ser adicionados à lista. Sob encomenda é uma disponibilidade distinta.

Os cinco primeiros produtos publicados marcados como destaque compõem a seleção da home. Duplicações começam em rascunho. Excluir pede confirmação e mantém o produto em **Excluídos**, de onde pode voltar como rascunho. Sair de uma edição com mudanças não salvas pede confirmação; atualizar/fechar a aba usa o aviso do navegador.

### Orçamento no navegador

Escolha as variações, adicione à lista, revise as quantidades e clique em **Gerar solicitação de orçamento**. Um resumo aparece na tela e pode ser baixado em `.txt`, com identificador, data, opções escolhidas, valores unitários, subtotais e total estimado. **Nada é enviado a terceiros e nenhuma compra é efetuada.** Preços, disponibilidade, condições e prazos precisam ser confirmados posteriormente.

Ao gerar o resumo, o sistema confere os produtos novamente. Um item oculto, excluído, esgotado ou com opções alteradas precisa ser retirado ou selecionado novamente. Cada combinação de variações é uma linha independente.

### Teclado e acessibilidade

- `/`: focar a busca, quando disponível e fora de campos de edição.
- `Alt + N`: novo produto na gestão.
- `Ctrl + S` / `Cmd + S`: salvar dentro do formulário de produto ou categoria.
- `Esc`: fechar prévia, gaveta de filtros ou cancelar confirmação.
- Navegação por teclado, foco visível, link para pular ao conteúdo, rótulos de status além da cor, imagens com proporções reservadas e suporte a movimento reduzido.

## Estrutura

```text
src/
  App.vue                       # estrutura, feedback e atalhos globais
  style.css                     # tokens e estilos responsivos compartilhados
  router/index.js               # rotas e verificação global de sessão
  views/
    storefront/                 # home, listagem, produto e lista de interesse
    admin/                      # login, painel, produtos, editor e categorias
  components/
    SiteHeader.vue              # navegação e saída da sessão
    BrandMark.vue               # assinatura visual de três traços
    AppIcon.vue                 # ícones vetoriais compartilhados
    ProductTile.vue             # produto na seleção e listagem
    ProductPresentation.vue     # detalhe e prévia usam a mesma apresentação
    ConfirmDialog.vue           # confirmação acessível com foco preservado
  composables/
    useCatalog.js               # estado reativo, carregamento e feedback
    useUnsaved.js               # guarda de alterações não salvas
  data/catalog-model.js         # exemplos, validação e regras puras
  services/
    catalog.js                  # persistência e migração; substituir por API
    auth.js                     # interface de autenticação; substituir por API/JWT
    interest.js                 # lista e orçamento local
    navigation.js               # política de acesso e destino após login
public/imagens/                 # ilustrações locais e arquivos originais
tests/                         # testes de regressão, migração e acesso
```

Os componentes e módulos antigos das atividades anteriores foram preservados para compatibilidade e para a migração. As novas rotas usam apenas `views/storefront`, `views/admin` e os componentes compartilhados acima. `catalogo.js`, `auth.js` e `Imagem/imagens.js` ainda atendem à migração, à sessão de demonstração e à otimização de fotos.

## Persistência e futura API

Os dados ficam **neste navegador e nesta origem** (protocolo, host e porta). Abrir outro host/porta ou outro computador não compartilha os cadastros. As chaves principais são `catalogo-editorial-v1` e `catalogo-interesses-v1`. A sessão atual fica somente em memória; a antiga chave `usuarioLogado` não é usada para entrar automaticamente. O navegador tem limite de armazenamento; fotos são otimizadas e falhas de gravação mantêm o catálogo anterior.

Na primeira leitura, o repositório importa os cadastros e as fotos da versão anterior (`catalogo-produtos-cadastrados-v1` e `catalogo-imagem-*`), sem apagar as chaves antigas. Dados inválidos não são descartados silenciosamente. Os exemplos e preços são fictícios.

Para conectar o backend, substitua os métodos assíncronos de `services/catalog.js` e `services/auth.js` por requisições. As telas não acessam diretamente o armazenamento. A API deverá fornecer autorização, persistência compartilhada e armazenamento de imagens. O serviço de interesse reúne a operação de gerar o orçamento, que poderá ser trocada por um endpoint.

As fontes DM Sans e IBM Plex Mono são carregadas pelo Google Fonts. Se a rede estiver indisponível, o sistema usa as alternativas locais Segoe UI e Consolas; Georgia continua disponível localmente. As imagens não dependem de serviços externos.

Para hospedagem, sirva a pasta `dist` após o build e configure o servidor para retornar `index.html` nas rotas do Vue Router. O projeto usa caminhos a partir da raiz do domínio.

## Duas direções visuais alternativas

1. **Galeria técnica:** branco mineral, preto e verde sinal, títulos condensados e imagens com fundos neutros. Mais precisão e densidade para uma seleção predominantemente tecnológica.
2. **Mercado de ateliê:** papel quente, vinho e oliva, títulos serifados mais gestuais e enquadramentos orgânicos. Mais proximidade para produtos artesanais e de casa, mantendo a mesma estrutura de gestão.
