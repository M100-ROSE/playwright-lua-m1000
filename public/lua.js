"use strict";

/*
 * Fases da Lua — cálculo simples e auditável:
 * - referência: Lua Nova de 6 jan 2000, 18h14 UTC (JD 2451550,1);
 * - ciclo sinódico de 29,53058867 dias;
 * - iluminação = (1 - cos(2*pi*idade/ciclo)) / 2.
 * Precisão de ~1 dia é suficiente para identificar a fase do dia.
 */

const CICLO_SINODICO = 29.53058867;
const LUA_NOVA_REFERENCIA = Date.UTC(2000, 0, 6, 18, 14);
const NOMES_DAS_FASES = [
  "Lua Nova",
  "Lua Crescente",
  "Quarto Crescente",
  "Gibosa Crescente",
  "Lua Cheia",
  "Gibosa Minguante",
  "Quarto Minguante",
  "Lua Minguante",
];

function idadeDaLua(data) {
  const dias = (data.getTime() - LUA_NOVA_REFERENCIA) / 86400000;
  return ((dias % CICLO_SINODICO) + CICLO_SINODICO) % CICLO_SINODICO;
}

function iluminacao(idade) {
  return (1 - Math.cos((2 * Math.PI * idade) / CICLO_SINODICO)) / 2;
}

function nomeDaFase(idade) {
  // Segmentos centrados nas fases exatas (Nova também casa o fim do ciclo).
  const indice = Math.floor((((idade + CICLO_SINODICO / 16) % CICLO_SINODICO) / (CICLO_SINODICO / 8)));
  return NOMES_DAS_FASES[indice % 8];
}

function diasParaLuaCheia(idade) {
  return (CICLO_SINODICO / 2 - idade + CICLO_SINODICO) % CICLO_SINODICO;
}

function dataDoInput(valor) {
  const partes = valor.split("-").map(Number);
  if (partes.length !== 3 || partes.some(Number.isNaN)) return null;
  // Meio-dia UTC evita virada de dia por fuso horário.
  return new Date(Date.UTC(partes[0], partes[1] - 1, partes[2], 12));
}

function paraInput(data) {
  const ano = data.getUTCFullYear();
  const mes = String(data.getUTCMonth() + 1).padStart(2, "0");
  const dia = String(data.getUTCDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

const elementos = {
  data: document.getElementById("data"),
  deslocamento: document.getElementById("deslocamento"),
  deslocamentoValor: document.getElementById("deslocamento-valor"),
  faseNome: document.getElementById("fase-nome"),
  dataFormatada: document.getElementById("data-formatada"),
  idade: document.getElementById("idade"),
  iluminacao: document.getElementById("iluminacao"),
  proximaCheia: document.getElementById("proxima-cheia"),
  sombra: document.getElementById("sombra"),
  hoje: document.getElementById("hoje"),
};

function dataAtual() {
  const base = dataDoInput(elementos.data.value) || new Date();
  const dias = Number(elementos.deslocamento.value) || 0;
  return new Date(base.getTime() + dias * 86400000);
}

function atualizar() {
  const data = dataAtual();
  const idade = idadeDaLua(data);
  const fracao = iluminacao(idade);
  const crescente = idade < CICLO_SINODICO / 2;

  elementos.faseNome.textContent = nomeDaFase(idade);
  elementos.dataFormatada.textContent = data.toLocaleDateString("pt-BR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  elementos.idade.textContent = `${idade.toFixed(1)} dias`;
  elementos.iluminacao.textContent = `${Math.round(fracao * 100)}%`;
  const faltam = diasParaLuaCheia(idade);
  elementos.proximaCheia.textContent = faltam < 0.6 ? "hoje" : `em ${Math.round(faltam)} dias`;

  // Sombra CSS: na crescente ela "sai" pela esquerda; na minguante, pela direita.
  const deslocamento = (crescente ? -1 : 1) * fracao * 92;
  elementos.sombra.style.transform = `translateX(${deslocamento.toFixed(1)}%)`;

  const dias = Number(elementos.deslocamento.value) || 0;
  elementos.deslocamentoValor.textContent =
    dias === 0 ? "0 dias" : dias > 0 ? `+${dias} dias` : `${dias} dias`;
}

elementos.data.value = paraInput(new Date());
elementos.data.addEventListener("input", atualizar);
elementos.deslocamento.addEventListener("input", atualizar);
elementos.hoje.addEventListener("click", () => {
  elementos.data.value = paraInput(new Date());
  elementos.deslocamento.value = "0";
  atualizar();
});

atualizar();
