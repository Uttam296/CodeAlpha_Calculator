const valueEl = document.getElementById("value");
const exprEl = document.getElementById("expr");
const pad = document.getElementById("pad");

const OP_SYMBOLS = { "+": "+", "−": "−", "×": "×", "÷": "÷" };

let display = "0";
let previous = null;   // number
let operator = null;   // one of + − × ÷
let overwrite = true;  // next digit press replaces display

function formatNumber(n) {
  if (!isFinite(n)) return "Error";
  // trim floating point noise, cap displayed length
  const rounded = Math.round((n + Number.EPSILON) * 1e10) / 1e10;
  let str = rounded.toString();
  if (str.length > 14) {
    str = rounded.toExponential(6);
  }
  return str;
}

function updateScreen() {
  valueEl.textContent = display;
  if (operator && previous !== null) {
    exprEl.textContent = `${formatNumber(previous)} ${OP_SYMBOLS[operator]}`;
  } else {
    exprEl.textContent = "";
  }
  pad.querySelectorAll(".key-op").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.op === operator && overwrite);
  });
}

function inputDigit(d) {
  if (overwrite) {
    display = d === "." ? "0." : d;
    overwrite = false;
  } else {
    if (d === "." && display.includes(".")) return;
    if (display.replace("-", "").replace(".", "").length >= 14) return;
    display = display === "0" && d !== "." ? d : display + d;
  }
  updateScreen();
}

function compute(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "−": return a - b;
    case "×": return a * b;
    case "÷": return b === 0 ? NaN : a / b;
    default: return b;
  }
}

function chooseOperator(op) {
  const current = parseFloat(display);
  if (operator && !overwrite) {
    previous = compute(previous, current, operator);
    display = formatNumber(previous);
  } else {
    previous = current;
  }
  operator = op;
  overwrite = true;
  updateScreen();
}

function equals() {
  if (operator == null) return;
  const current = parseFloat(display);
  const result = compute(previous, current, operator);
  display = formatNumber(result);
  previous = null;
  operator = null;
  overwrite = true;
  updateScreen();
}

function clearAll() {
  display = "0";
  previous = null;
  operator = null;
  overwrite = true;
  updateScreen();
}

function negate() {
  if (display === "0") return;
  display = display.startsWith("-") ? display.slice(1) : "-" + display;
  updateScreen();
}

function percent() {
  const current = parseFloat(display);
  display = formatNumber(current / 100);
  overwrite = true;
  updateScreen();
}

function backspace() {
  if (overwrite) return;
  display = display.length > 1 ? display.slice(0, -1) : "0";
  if (display === "-") display = "0";
  updateScreen();
}

// ---------- click handling ----------
pad.addEventListener("click", (e) => {
  const btn = e.target.closest(".key");
  if (!btn) return;

  if (btn.dataset.num !== undefined) return inputDigit(btn.dataset.num);
  if (btn.dataset.op) return chooseOperator(btn.dataset.op);

  switch (btn.dataset.action) {
    case "clear": return clearAll();
    case "negate": return negate();
    case "percent": return percent();
    case "decimal": return inputDigit(".");
    case "equals": return equals();
  }
});

// ---------- keyboard support (bonus) ----------
const KEY_OP_MAP = { "+": "+", "-": "−", "*": "×", "/": "÷" };

document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") return inputDigit(e.key);
  if (e.key === ".") return inputDigit(".");
  if (KEY_OP_MAP[e.key]) { e.preventDefault(); return chooseOperator(KEY_OP_MAP[e.key]); }
  if (e.key === "Enter" || e.key === "=") { e.preventDefault(); return equals(); }
  if (e.key === "Backspace") return backspace();
  if (e.key === "Escape") return clearAll();
  if (e.key === "%") return percent();
});

updateScreen();
