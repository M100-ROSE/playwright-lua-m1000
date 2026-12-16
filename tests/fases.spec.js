"use strict";

const { test, expect } = require("@playwright/test");

const NOMES_DE_FASE = [
  "Lua Nova",
  "Lua Crescente",
  "Quarto Crescente",
  "Gibosa Crescente",
  "Lua Cheia",
  "Gibosa Minguante",
  "Quarto Minguante",
  "Lua Minguante",
];

async function iluminacaoPercentual(page) {
  const texto = await page.locator("#iluminacao").innerText();
  return Number(texto.replace("%", "").trim());
}

test("carrega com título e heading acessíveis", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Fases da Lua/);
  await expect(page.getByRole("heading", { name: "Fases da Lua" })).toBeVisible();
});

test("mostra a fase de hoje sem escolher nada", async ({ page }) => {
  await page.goto("/");
  const nome = await page.locator("#fase-nome").innerText();
  expect(NOMES_DE_FASE).toContain(nome.trim());
  const iluminacao = await iluminacaoPercentual(page);
  expect(iluminacao).toBeGreaterThanOrEqual(0);
  expect(iluminacao).toBeLessThanOrEqual(100);
  await expect(page.locator("#idade")).toContainText("dias");
});

test("18/09/2024 foi Lua Cheia praticamente total", async ({ page }) => {
  await page.goto("/");
  await page.locator("#data").fill("2024-09-18");
  await expect(page.locator("#fase-nome")).toHaveText("Lua Cheia");
  expect(await iluminacaoPercentual(page)).toBeGreaterThan(90);
});

test("02/10/2024 foi Lua Nova quase sem iluminação", async ({ page }) => {
  await page.goto("/");
  await page.locator("#data").fill("2024-10-02");
  await expect(page.locator("#fase-nome")).toHaveText("Lua Nova");
  expect(await iluminacaoPercentual(page)).toBeLessThan(5);
});

test("08/09/2024 foi Lua Crescente", async ({ page }) => {
  await page.goto("/");
  await page.locator("#data").fill("2024-09-08");
  await expect(page.locator("#fase-nome")).toHaveText("Lua Crescente");
});

test("slider desloca a data e muda a data exibida", async ({ page }) => {
  await page.goto("/");
  const antes = await page.locator("#data-formatada").innerText();
  await page.locator("#deslocamento").evaluate((el) => {
    el.value = "7";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(page.locator("#deslocamento-valor")).toHaveText("+7 dias");
  const depois = await page.locator("#data-formatada").innerText();
  expect(depois).not.toEqual(antes);
});

test("botão 'Voltar para hoje' zera o deslocamento", async ({ page }) => {
  await page.goto("/");
  await page.locator("#deslocamento").evaluate((el) => {
    el.value = "-5";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect(page.locator("#deslocamento-valor")).toHaveText("-5 dias");
  await page.getByRole("button", { name: "Voltar para hoje" }).click();
  await expect(page.locator("#deslocamento-valor")).toHaveText("0 dias");
  await expect(page.locator("#deslocamento")).toHaveValue("0");
});

test("informa quantos dias faltam para a próxima Lua Cheia", async ({ page }) => {
  await page.goto("/");
  await page.locator("#data").fill("2024-09-10");
  await expect(page.locator("#proxima-cheia")).toContainText(/hoje|em \d+ dias/);
});
