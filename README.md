# Catálogo de Produtos

Atividade prática de 13/11/2026 — Vue.js e Vite.

## Como executar

1. Instale o Node.js (preferencialmente versão 22 LTS ou superior compatível).
2. Abra a pasta catalogo-produtos no VS Code.
3. Abra o terminal na pasta que contém o package.json.
4. Execute `npm install` e depois `npm run dev`. No PowerShell do Windows, use `npm.cmd install` e depois `npm.cmd run dev`.
5. Abra o endereço exibido pelo Vite (normalmente http://localhost:5173/).

### PowerShell: erro ao carregar npm.ps1

Se aparecer a mensagem de que a execução de scripts foi desabilitada, execute na pasta do projeto:

```powershell
node --version
npm.cmd --version
npm.cmd install
npm.cmd run dev
```

O `npm.cmd` executa o npm sem usar o script `npm.ps1`, portanto não é necessário alterar a política de execução do PowerShell. Mantenha o terminal aberto enquanto usa o projeto e pressione `Ctrl+C` para encerrar o servidor.

## Como conferir

- Ao abrir, a rota `/` redireciona para `/login`.
- Entre com `admin@teste.com` e senha `123456`. Uma senha incorreta deve mostrar um erro.
- Após entrar, confira a rota `/catalogo`, a barra de opções no topo, o carrinho com 0 e os produtos. Abra **Opções da conta** para ver o nome do Administrador.
- Digite `mouse` na busca: os dois mouses devem aparecer.
- Clique duas vezes em Adicionar ao Carrinho: o contador deve aumentar para 2.
- Clique no link **Carrinho**: o produto deve aparecer com quantidade 2. Teste aumentar, diminuir e remover.
- Volte ao catálogo: o contador deve refletir as mudanças feitas no carrinho.
- Clique em **Editar produto**, altere os dados e salve. Atualize a página e confira que a edição permanece sem duplicar o produto.
- Busque por um nome inexistente: deve aparecer uma mensagem de lista vazia.
- Limpe a busca: todos os produtos devem voltar, mantendo o contador.
- Abra **Opções da conta**, no canto superior direito, clique em **Sair** e tente acessar `/catalogo` diretamente: a aplicação deve voltar para `/login`.
- Entre novamente: os produtos e as imagens salvos continuam disponíveis.

## Login da Prática II

O login é uma simulação local com as credenciais da atividade. A chave `usuarioLogado` guarda somente nome e e-mail no `localStorage`; a senha não é persistida. A sessão permanece após atualizar a página, até clicar em **Sair**. Os produtos e as imagens usam chaves separadas e são preservados ao sair.

O `router.beforeEach` confere a sessão antes de abrir `/catalogo` e `/carrinho`. Esse controle demonstra a navegação no navegador; autenticação real e proteção de dados exigem validação em um servidor.

Para conferir os testes, execute `npm.cmd test`. Para compilar, execute `npm.cmd run build`.

## Arquivos

- `src/main.js`: inicia o Vue, registra o router e carrega o CSS global.
- `src/style.css`: estilos globais conforme a referência da atividade.
- `src/App.vue`: exibe a barra nas telas que exigem login e o `<router-view />` com a tela da rota atual.
- `src/components/AppHeader.vue`: barra compartilhada com cadastro de produto, lista de produtos, contador do carrinho e menu da conta com saída.
- `src/router/index.js`: define `/login`, `/catalogo`, `/carrinho`, o redirecionamento inicial e a verificação de sessão.
- `src/views/LoginView.vue`: formulário de login com validação e opção de mostrar a senha.
- `src/views/CatalogoView.vue`: catálogo, cadastro de produtos, filtro, contador, nome do usuário e botão de saída.
- `src/catalogo.js`: dados iniciais, validação, leitura e salvamento dos produtos, incluindo alterações nos produtos originais.
- `src/views/CarrinhoView.vue`: produtos selecionados, imagens, quantidades, subtotais, remoção e valor total.
- `src/carrinho.js`: estado reativo compartilhado entre catálogo e carrinho, com operações sobre os itens e cálculos em centavos.
- `src/auth.js`: funções compartilhadas para iniciar, consultar e encerrar a sessão de demonstração.
- `src/components/ProductCard.vue`: componente filho, recebe produto por prop e emite evento ao clicar no botão.
- `public/imagens`: ilustrações locais dos produtos, sem depender de serviços externos.

O PDF não traz o código dos dois componentes Vue. Eles foram implementados para cumprir os comportamentos descritos na atividade. Os produtos e preços são fictícios. O Vite 6 foi escolhido para manter compatibilidade com Node.js 18+, embora seja recomendado utilizar uma versão LTS mais recente do Node.js. Não é necessário recriar o projeto com npm create vite, pois a estrutura já está pronta.

## Escolher suas próprias imagens

- Clique em **Escolher minha imagem** no card do produto desejado.
- Selecione um arquivo JPG, PNG ou WebP de até 20 MB.
- A foto é redimensionada e salva no armazenamento local do navegador. Ela continua aparecendo depois de atualizar a página, desde que você use o mesmo navegador, perfil e endereço.
- Clique em **Restaurar imagem original** para voltar à ilustração padrão.
- As fotos não são enviadas à internet e não alteram os arquivos do projeto. Se quiser compartilhar o catálogo com suas fotos como padrão, copie as imagens para `public/imagens` e altere o nome do arquivo no campo `imagem` do produto correspondente em `src/catalogo.js`.

## Cadastrar novos produtos

1. Clique em **Cadastrar produto** na barra superior. Essa opção também funciona a partir do carrinho.
2. Preencha o nome e o preço (maior que zero). Adicione uma descrição de até 1.000 caracteres, se desejar.
3. A imagem genérica vem selecionada. Você também pode escolher uma das ilustrações do catálogo ou enviar uma foto JPG, PNG ou WebP de até 20 MB. Confira a prévia antes de salvar.
4. Clique em **Salvar produto**. O produto aparece no início da lista, com nome, preço, descrição e imagem.

Os cadastros e as fotos são salvos somente no navegador, no mesmo perfil e endereço; eles continuam disponíveis após atualizar a página. Não são compartilhados entre computadores ou navegadores. Limpar os dados do site remove os cadastros. Se o armazenamento estiver cheio ou bloqueado, o formulário mostra um erro e mantém os dados preenchidos para você tentar novamente.

A busca considera o nome e a descrição. Os novos produtos também podem ser adicionados ao carrinho e ter sua imagem trocada no card.

## Editar produtos

1. Clique em **Editar produto** no card desejado. Essa opção está disponível nos produtos originais e nos cadastrados.
2. O formulário abre com nome, preço, descrição e a imagem atual preenchidos.
3. Altere os dados e, se desejar, selecione outra ilustração ou uma foto do computador.
4. Clique em **Salvar alterações** para atualizar o mesmo produto, mantendo seu identificador. **Cancelar** descarta as mudanças do formulário.

As alterações são salvas no mesmo navegador, perfil e endereço, inclusive após atualizar a página. Produtos originais recebem uma versão personalizada no armazenamento do navegador e aparecem uma única vez no catálogo. A foto escolhida no editor passa a ser a imagem original salva do produto; alterações posteriores feitas em **Escolher minha imagem** continuam podendo ser restauradas.

Se o produto já estiver no carrinho, nome, preço, descrição e imagem são atualizados junto com os subtotais e o total, preservando a quantidade. Em caso de erro de armazenamento, o editor mantém os dados preenchidos e informa a falha.

## Carrinho

- **Adicionar ao Carrinho** inclui o produto selecionado. Adicionar o mesmo produto novamente aumenta sua quantidade.
- O link **Carrinho** no catálogo abre `/carrinho`, que exige login.
- Os botões **+** e **−** alteram a quantidade. O botão de diminuir fica desabilitado em 1; use **Remover** para retirar o produto.
- Os subtotais e o total dos produtos são calculados em centavos e exibidos em reais.
- As imagens escolhidas para os produtos também aparecem no carrinho.
- Os itens são mantidos ao navegar entre catálogo e carrinho. Nesta primeira versão, atualizar a página (F5) esvazia o carrinho.
- **Sair** encerra a sessão e limpa o carrinho. Os produtos cadastrados e suas imagens continuam salvos.
