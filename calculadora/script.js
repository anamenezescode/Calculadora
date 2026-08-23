const currentDisplay = document.querySelector("#current-display");
const previousOperation = document.querySelector("#previous-operation");
const keys = document.querySelector(".keys");

const symbols = { add: "+", subtract: "−", multiply: "×", divide: "÷" };
let current = "0";
let previous = null;
let operation = null;
let overwrite = false;

function formatNumber(value) {
  if (value === "Erro") return value;
  const [integer, decimal] = value.split(".");
  const formattedInteger = Number(integer).toLocaleString("pt-BR");
  return decimal !== undefined ? `${formattedInteger},${decimal}` : formattedInteger;
}

function render() {
  currentDisplay.textContent = formatNumber(current);
  previousOperation.textContent = operation && previous !== null ? `${formatNumber(previous)} ${symbols[operation]}` : "";
}

function inputNumber(number) {
  if (current === "Erro" || overwrite) { current = number; overwrite = false; }
  else if (current === "0") current = number;
  else if (current.replace("-", "").replace(".", "").length < 15) current += number;
}

function inputDecimal() {
  if (current === "Erro" || overwrite) { current = "0."; overwrite = false; }
  else if (!current.includes(".")) current += ".";
}

function calculate() {
  const first = Number(previous);
  const second = Number(current);
  if (!operation || previous === null || Number.isNaN(second)) return;
  let result;
  if (operation === "add") result = first + second;
  if (operation === "subtract") result = first - second;
  if (operation === "multiply") result = first * second;
  if (operation === "divide") result = second === 0 ? null : first / second;
  current = result === null || !Number.isFinite(result) ? "Erro" : String(Number(result.toFixed(10)));
  previous = null;
  operation = null;
  overwrite = true;
}

function chooseOperation(nextOperation) {
  if (current === "Erro") return;
  if (operation && !overwrite) calculate();
  previous = current;
  operation = nextOperation;
  overwrite = true;
}

function handleAction(action) {
  if (action === "clear") { current = "0"; previous = null; operation = null; overwrite = false; }
  if (action === "decimal") inputDecimal();
  if (action === "sign" && current !== "0" && current !== "Erro") current = current.startsWith("-") ? current.slice(1) : `-${current}`;
  if (action === "percent" && current !== "Erro") current = String(Number(current) / 100);
  if (action === "equals") calculate();
}

keys.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.number !== undefined) inputNumber(button.dataset.number);
  if (button.dataset.operation) chooseOperation(button.dataset.operation);
  if (button.dataset.action) handleAction(button.dataset.action);
  render();
});

document.addEventListener("keydown", event => {
  const key = event.key;
  if (/^\d$/.test(key)) inputNumber(key);
  else if (key === "." || key === ",") inputDecimal();
  else if (key === "+") chooseOperation("add");
  else if (key === "-") chooseOperation("subtract");
  else if (key === "*") chooseOperation("multiply");
  else if (key === "/") { event.preventDefault(); chooseOperation("divide"); }
  else if (key === "Enter" || key === "=") { event.preventDefault(); calculate(); }
  else if (key === "Escape" || key === "Delete") handleAction("clear");
  else if (key === "Backspace" && !overwrite && current !== "Erro") current = current.length > 1 ? current.slice(0, -1) : "0";
  else return;
  render();
});

render();
