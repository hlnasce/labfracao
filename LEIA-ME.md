# Frações em Ação — guia rápido do projeto

## Para abrir o site
Abra `index.html` em um navegador moderno. O protótipo não precisa de cadastro, servidor, instalação nem internet; os recursos usados estão dentro desta pasta.

## Mapa da pasta
- `index.html` — página completa e ponto de entrada do site.
- `assets/app.css` — identidade visual, layout responsivo e estados de foco.
- `assets/app.js` — controles da página, explorador, comparador e prática.
- `assets/fraction-engine.js` — simplificação e comparação exata de frações.
- `fonts/` — fontes locais usadas no site.

## O que funciona nesta primeira versão
- Explorador de barras para frações próprias, inteiras e impróprias.
- Atualização sincronizada entre numerador, denominador, barras e descrição textual.
- Simplificação e comparação usando aritmética racional exata.
- Uma sequência curta de prática com pistas e explicações.
- Navegação por teclado e adaptação para tela pequena.

## O que ainda não está incluído
Não há conta, salvamento de progresso, backend, tutor com IA, diagnóstico adaptativo, área de professor, círculo manipulável ou módulos avançados. A lista de percurso indica conteúdos planejados, não funcionalidades já disponíveis.

## Decisões de tecnologia
HTML, CSS e JavaScript nativos foram escolhidos para manter o protótipo leve, sem dependências externas e fácil de entender. O motor matemático usa `BigInt` para comparações e simplificações exatas dentro dos limites da interface.
