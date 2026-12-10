# Frações em Ação — Fase 1 revisada + início da Fase 2

## Primeiro: abra a pasta certa

Depois de extrair o ZIP, entre na pasta **`fracoes-em-acao`**. A pasta correta é a que contém diretamente:

- `index.html` — ponto de entrada do site;
- `LEIA-ME.md` — este guia;
- `assets/` — estilos, interações e motor matemático;
- `fonts/` — fontes locais.

Não abra a pasta `assets` para iniciar o site. Não envie a pasta inteira como uma subpasta dentro do repositório do GitHub Pages: o `index.html` precisa continuar na raiz do repositório, como já está no site atual.

## Abrir no computador para testar

O site não precisa de instalação de dependências nem de backend. Como usa módulos JavaScript locais, alguns navegadores bloqueiam o funcionamento se você abrir o `index.html` com duplo clique (`file://`). Use uma destas opções:

### Opção simples: VS Code com Live Server

1. Extraia o ZIP.
2. No VS Code, escolha **Arquivo → Abrir Pasta…** e selecione `fracoes-em-acao`.
3. Instale a extensão **Live Server** se ainda não tiver.
4. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.

### Opção sem extensão: servidor local do Python

1. Abra um terminal dentro da pasta `fracoes-em-acao`.
2. No Windows, execute `py -m http.server 8000`. No macOS/Linux, execute `python3 -m http.server 8000`.
3. Abra `http://localhost:8000` no navegador.
4. Para encerrar, volte ao terminal e pressione `Ctrl+C`.

## Instalar as mudanças no GitHub Pages

Estas instruções atualizam os arquivos do repositório; elas **não alteram o site público automaticamente**.

### Pelo site do GitHub

1. Abra o repositório que publica o site atual e, se possível, baixe uma cópia de segurança dos arquivos antes de substituir qualquer coisa.
2. Extraia o ZIP no computador e abra a pasta `fracoes-em-acao`.
3. No repositório, entre na raiz — a mesma pasta onde já existe `index.html` — e use **Add file → Upload files**.
4. Envie os itens de dentro de `fracoes-em-acao`: `index.html`, `LEIA-ME.md`, a pasta `assets` e a pasta `fonts`. Não envie apenas o ZIP e não crie uma pasta aninhada `fracoes-em-acao/` no repositório.
5. Confirme que os arquivos com os mesmos nomes foram substituídos. Mantenha os caminhos `assets/` e `fonts/`.
6. Escreva uma mensagem de commit, confirme as alterações e aguarde a atualização do GitHub Pages. As configurações de Pages do repositório devem permanecer como estão.
7. Recarregue o site. Se ainda aparecer a versão antiga, faça uma atualização forçada do navegador ou aguarde a publicação terminar.

### Pelo GitHub Desktop ou por uma cópia local do repositório

Copie o conteúdo da pasta `fracoes-em-acao` para a raiz da cópia local do repositório, substituindo os arquivos correspondentes. Depois, revise as mudanças, faça commit e push. Não apague a configuração do GitHub Pages.

## O que esta versão implementa

- Construtor de frações com numerador de **0 a 100** e denominador de **1 a 100**.
- Retângulos com contorno reforçado, sem rótulos de “inteiro 1/2”; frações próprias usam um retângulo e impróprias usam vários. Por exemplo, `7/4` aparece em dois retângulos iguais: o primeiro completo e três quartos do segundo.
- Nas frações impróprias, a notação mista aparece primeiro — `7/4 = 1 3/4` — e a explicação em palavras vem logo depois.
- Botão **Ampliar desenho**, com janela de diálogo que pode ser fechada por teclado, pelo botão ou pela tecla Esc. Em denominadores altos, a janela oferece mais espaço e rolagem quando necessária.
- Comparador com denominadores de 1 a 100, cálculos exatos e desenhos atualizados conforme as frações são digitadas. Os retângulos comparados têm o mesmo tamanho, inclusive quando há mais de um inteiro.
- Reta numérica com marcas de subdivisão, inteiros mais evidentes e orientação sobre o tamanho de cada passo; o ponto pode ser movido com teclado, mouse ou toque.
- Prática curta com pistas, explicações e nova tentativa após uma resposta incorreta.
- Numerador e denominador são editáveis diretamente. Valores temporariamente vazios ou inválidos permanecem no campo durante a edição; o desenho conserva a última fração válida até ambos os campos estarem corretos.
- Primeira versão do tutor pedagógico, sem IA/API: seis modos de ajuda, cálculo determinístico para uma ou duas frações escritas como `3/4` ou `3 sobre 4`, e uma sequência progressiva de até cinco pistas.
- Layout adaptável a computador e celular, navegação por teclado e respeito à preferência de movimento reduzido.

## O que ainda não está incluído

Não há cadastro, backend, salvamento de progresso, interpretação de problemas em imagem, diagnóstico adaptativo, área do professor, modelos circulares/conjuntos de objetos, seleção direta de partes no desenho ou módulos avançados de operações. O tutor da Fase 2 é uma primeira versão guiada e determinística: compreende frações em texto no formato indicado, não interpreta qualquer enunciado livre nem substitui revisão pedagógica com estudantes e professores.

## Estrutura do projeto

- `index.html` — conteúdo e estrutura da página.
- `assets/app.css` — aparência, adaptação para telas e estados de acessibilidade.
- `assets/app.js` — interações do construtor, retângulos, janela ampliada, reta numérica, comparação visual, prática e tutor guiado.
- `assets/fraction-engine.js` — simplificação e comparação racional exata com `BigInt`.
- `assets/mark.svg` — ícone do site.
- `fonts/` — fontes locais; não é necessário baixar fontes pela internet.

## Privacidade e tecnologia

Esta versão é estática, sem conta e sem backend. O tutor funciona no próprio navegador; não envia perguntas, raciocínios ou progresso para um servidor e não salva dados pessoais. HTML, CSS e JavaScript permanecem em arquivos separados para facilitar a navegação e futuras mudanças.
