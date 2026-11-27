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

- Ao abrir, confira o título, o carrinho com 0 e os seis produtos.
- Digite `mouse` na busca: os dois mouses devem aparecer.
- Clique duas vezes em Adicionar ao Carrinho: o contador deve aumentar para 2.
- Busque por um nome inexistente: deve aparecer uma mensagem de lista vazia.
- Limpe a busca: todos os produtos devem voltar, mantendo o contador.

## Arquivos

- `src/main.js`: inicia o Vue e carrega o CSS global.
- `src/style.css`: estilos globais conforme a referência da atividade.
- `src/App.vue`: componente pai, lista de produtos, filtro e contador.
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

1. Clique em **+ Cadastrar produto** no topo do catálogo.
2. Preencha o nome e o preço (maior que zero). Adicione uma descrição de até 1.000 caracteres, se desejar.
3. A imagem genérica vem selecionada. Você também pode escolher uma das ilustrações do catálogo ou enviar uma foto JPG, PNG ou WebP de até 20 MB. Confira a prévia antes de salvar.
4. Clique em **Salvar produto**. O produto aparece no início da lista, com nome, preço, descrição e imagem.

Os cadastros e as fotos são salvos somente no navegador, no mesmo perfil e endereço; eles continuam disponíveis após atualizar a página. Não são compartilhados entre computadores ou navegadores. Limpar os dados do site remove os cadastros. Se o armazenamento estiver cheio ou bloqueado, o formulário mostra um erro e mantém os dados preenchidos para você tentar novamente.

A busca considera o nome e a descrição. Os novos produtos também podem ser adicionados ao carrinho e ter sua imagem trocada no card.
