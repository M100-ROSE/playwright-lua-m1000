# Fases da Lua — Playwright E2E M-1000

Mini-app **estático** (HTML/CSS/JS puro, sem build) que calcula a fase da
Lua em qualquer data, com uma suíte **Playwright E2E de 8 testes** rodando
num Chromium de verdade — incluindo datas astronomicamente reais
(18/09/2024 = Lua Cheia, 02/10/2024 = Lua Nova).

Projeto do portfólio de **Kaike Guerlinguer (@M100-ROSE)** — padrão m1000.
Diferente dos outros projetos (APIs e apps SSR), aqui o foco é o **teste de
ponta a ponta**: o `webServer` do Playwright sobe o servidor estático sozinho
e cada teste dirige o navegador por seletores acessíveis (papel, texto, id).

## O que faz

- **Fase da data escolhida**: campo `<input type="date">` (padrão: hoje)
  recalcula na hora nome da fase, idade da Lua em dias e iluminação em %.
- **Slider de deslocamento** (−15 a +15 dias) para passear pelo ciclo
  sinódico sem trocar de data toda hora, com saída `+7 dias` etc.
- **Botão "Voltar para hoje"** reseta data e slider.
- **Próxima Lua Cheia**: quantos dias faltam (ou "hoje").
- **Cálculo no navegador** (`public/lua.js`): referência na Lua Nova de
  6 jan 2000 18h14 UTC + ciclo de 29,53058867 dias; iluminação por
  `(1 − cos(2π·idade/ciclo))/2`; nomes em 8 fases centrados nas fases
  exatas. A Lua desenhada em CSS move a sombra conforme a fase
  (crescente pela esquerda, minguante pela direita).
- **Servidor estático zero-dependência** (`server.cjs`, só `node:http`):
  serve `public/`, bloqueia path traversal, 404 limpo.

## Como rodar

Pré-requisitos: Node 18+.

```bash
npm install
npx playwright install chromium   # uma vez, baixa o navegador de teste
npm test                          # 8 testes E2E (sobe o server sozinho)
npm start                         # app em http://127.0.0.1:4173
```

> O `playwright.config.js` declara `webServer: node server.cjs`, então
> `npm test` não exige servidor prévio — o Playwright sobe, espera a porta
> responder e derruba no fim.

## Testes (o que cada um prova)

| Teste | Garante |
|---|---|
| título + heading acessíveis | `<title>` e `h1` certos, via `getByRole` |
| fase de hoje | um dos 8 nomes de fase e iluminação entre 0–100% |
| 18/09/2024 | "Lua Cheia" com iluminação > 90% |
| 02/10/2024 | "Lua Nova" com iluminação < 5% |
| 08/09/2024 | "Lua Crescente" |
| slider +7 | saída `+7 dias` e a data formatada muda |
| botão "Voltar para hoje" | zera slider e saída |
| próxima Lua Cheia | texto `hoje` ou `em N dias` |

Saída real:

```text
Running 8 tests using 1 worker

  ✓  1 [chromium] › carrega com título e heading acessíveis
  ✓  2 [chromium] › mostra a fase de hoje sem escolher nada
  ✓  3 [chromium] › 18/09/2024 foi Lua Cheia praticamente total
  ✓  4 [chromium] › 02/10/2024 foi Lua Nova quase sem iluminação
  ✓  5 [chromium] › 08/09/2024 foi Lua Crescente
  ✓  6 [chromium] › 18/09/2024... slider desloca a data e muda a data exibida
  ✓  7 [chromium] › botão 'Voltar para hoje' zera o deslocamento
  ✓  8 [chromium] › informa quantos dias faltam para a próxima Lua Cheia

  8 passed (11.7s)
```

## Estrutura

```
public/index.html    página (pt-BR, tema #0c0c0c/#ffc61a)
public/lua.js        cálculo da fase + ligação com os controles
public/styles.css    visual da Lua em CSS puro e layout
server.cjs           servidor estático node:http (sem dependências)
playwright.config.js webServer automático + projeto chromium
tests/fases.spec.js  os 8 testes E2E
```

## Aprendizado

Comparando com os testes dos outros projetos (unitários e de integração
HTTP), o Playwright valida o que só o navegador sabe: o slider realmente
muda a data exibida, o botão reseta o estado e `fill()` num input `date`
dispara o recálculo — com seletores por **papel e texto**, que quebram se a
acessibilidade regredir, não se um CSS mudar. E as datas dos testes são
fases reais do calendário (conferidas contra o ciclo sinódico), não valores
inventados.
