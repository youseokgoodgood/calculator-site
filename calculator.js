"use strict";

const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keys = document.querySelector(".keys");

const operations = {
  "+": { symbol: "+", calculate: (left, right) => left + right },
  "-": { symbol: "−", calculate: (left, right) => left - right },
  "*": { symbol: "×", calculate: (left, right) => left * right },
  "/": { symbol: "÷", calculate: (left, right) => left / right },
};

let entry;
let accumulator;
let operator;
let phase;
let formula;

function reset() {
  entry = "0";
  accumulator = null;
  operator = null;
  phase = "entry";
  formula = "";
}

function enterDigit(key) {
  if (phase === "error" || phase === "result") reset();
  if (phase === "operator") {
    entry = "0";
    phase = "entry";
  }
  if (key === ".") {
    if (!entry.includes(".")) entry += ".";
  } else if (entry.replace(".", "").length < 12) {
    entry = entry === "0" ? key : entry + key;
  }
}

function calculate() {
  const right = Number(entry);
  const operation = operations[operator];
  formula = `${accumulator} ${operation.symbol} ${entry} =`;

  const value = operation.calculate(accumulator, right);
  const divisionByZero = operator === "/" && right === 0;
  accumulator = null;
  operator = null;

  if (divisionByZero || !Number.isFinite(value)) {
    entry = divisionByZero ? "0으로 나눌 수 없습니다" : "표시할 수 있는 범위를 벗어났습니다";
    phase = "error";
    return;
  }

  entry = String(Number(value.toPrecision(15)));
  phase = "result";
}

function chooseOperator(key) {
  if (phase === "error") return;
  if (operator && phase === "entry") calculate();
  if (phase === "error") return;
  accumulator = Number(entry);
  operator = key;
  phase = "operator";
  formula = `${entry} ${operations[key].symbol}`;
}

function render() {
  display.textContent = entry;
  display.classList.toggle("error", phase === "error");
  expression.textContent = formula;
  for (const button of keys.querySelectorAll(".operator")) {
    button.setAttribute("aria-pressed", String(phase === "operator" && operator === button.dataset.key));
  }
}

function handleKey(key) {
  if (/^[0-9.]$/.test(key)) {
    enterDigit(key);
  } else if (Object.hasOwn(operations, key)) {
    chooseOperator(key);
  } else if (key === "=" && operator && phase === "entry") {
    calculate();
  } else if (key === "clear") {
    reset();
  } else if (key === "delete") {
    if (phase === "error" || phase === "result") reset();
    else if (phase === "entry") entry = entry.slice(0, -1) || "0";
  }
  render();
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-key]");
  if (button) handleKey(button.dataset.key);
});

document.addEventListener("keydown", (event) => {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;

  const shortcuts = {
    Enter: "=",
    Escape: "clear",
    Backspace: "delete",
    Delete: "delete",
  };
  const key = shortcuts[event.key] || event.key;
  if (!/^[0-9.+*/=-]$/.test(key) && key !== "clear" && key !== "delete") return;
  event.preventDefault();
  handleKey(key);
});

reset();
render();
