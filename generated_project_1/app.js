// app.js
// Calculator state management + DOM wiring (initialization + rendering)

// DOM queries (must match index.html IDs/classes)
const displayEl = document.getElementById('calc-display');
const expressionEl = document.getElementById('calc-expression');
const keysEl = document.querySelector('.keys');

// Closest container for display error styling
const displayContainer = document.querySelector('.display');

// Calculator state (module scope so later tasks/event handlers can access)
const state = {
  expression: '', // full expression string, e.g., "12+3*4"
  current: '0', // current entry/number as string
  operator: null, // last operator pressed ('+','-','*','/')
  operand: null, // stored left operand as number or null
  justEvaluated: false, // whether last action was equals
  error: null // error message string or null
};

/**
 * Format the display string.
 * Keep as provided but normalize "-0" to "0".
 * @param {string} valueStr
 * @returns {string}
 */
function formatDisplay(valueStr) {
  if (valueStr === '-0') return '0';
  return valueStr;
}

/**
 * Render calculator UI from state.
 */
function render() {
  if (!displayEl || !expressionEl) return;

  if (state.error) {
    displayEl.textContent = state.error;
    if (displayContainer) displayContainer.classList.add('display--error');
  } else {
    displayEl.textContent = formatDisplay(state.current);
    if (displayContainer) displayContainer.classList.remove('display--error');
  }

  expressionEl.textContent = state.expression;
}

/**
 * Read key metadata from a calculator button.
 * @param {HTMLButtonElement} targetBtn
 * @returns {{type: string, value: (string|null)}}
 */
function getKeyInfo(targetBtn) {
  const { type, value } = targetBtn.dataset;
  return {
    type: type,
    value: value ?? null
  };
}

/**
 * Central dispatcher for calculator inputs.
 * Keeping a single entry point allows keyboard integration later.
 * @param {string} type
 * @param {string|null|undefined} value
 */
function handleInput(type, value) {
  // Error recovery rule:
  // While in error state, ignore everything except all clear.
  // (We keep this strict to ensure consistent recovery behavior.)
  if (state.error && type !== 'allclear') return;

  switch (type) {
    case 'digit':
      inputDigit(value);
      break;
    case 'decimal':
      inputDecimal();
      break;
    case 'operator':
      inputOperator(value);
      break;
    case 'equals':
      evaluate();
      break;
    case 'backspace':
      backspace();
      break;
    case 'clear':
      clearEntry();
      break;
    case 'allclear':
      allClear();
      break;
    default:
      // Unknown input type; ignore.
      break;
  }

  render();
}

// Event delegation for key clicks
if (keysEl) {
  keysEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-type]');
    if (!btn) return;

    const { type, value } = getKeyInfo(btn);
    handleInput(type, value);
  });
}

// Keyboard support (route through the same input pipeline as button clicks)
window.addEventListener('keydown', (e) => {
  const k = e.key;

  // Digits
  if (k >= '0' && k <= '9') {
    handleInput('digit', k);
    return;
  }

  // Operators
  if (k === '+' || k === '-' || k === '*' || k === '/') {
    handleInput('operator', k);
    return;
  }

  // Equals
  if (k === 'Enter' || k === '=') {
    e.preventDefault();
    handleInput('equals');
    return;
  }

  // Decimal
  if (k === '.') {
    handleInput('decimal');
    return;
  }

  // Backspace
  if (k === 'Backspace') {
    e.preventDefault();
    handleInput('backspace');
    return;
  }

  // All clear
  if (k === 'Escape') {
    handleInput('allclear');
    return;
  }

  // Optional: clear entry
  if (k === 'Delete') {
    handleInput('clear');
  }
});

// --- Stub functions (implemented in later tasks) ---

/**
 * Handle numeric digit input.
 * @param {string|null|undefined} digitChar
 */
function inputDigit(digitChar) {
  if (digitChar == null) return;

  // Basic validation: only allow single digit 0-9
  if (typeof digitChar !== 'string' || digitChar.length !== 1 || digitChar < '0' || digitChar > '9') return;

  // If last action was equals, starting to type a digit begins a new calculation.
  if (state.justEvaluated) {
    state.expression = '';
    state.operand = null;
    state.operator = null;
    state.justEvaluated = false;
    state.current = digitChar;
    state.error = null;
    return;
  }

  // If current is "0", replace with the new digit (unless typing another 0).
  // Also covers the case where the UI cleared current to "0" after operator press.
  if (state.current === '0') {
    if (digitChar === '0') {
      state.current = '0';
    } else {
      state.current = digitChar;
    }
    state.error = null;
    return;
  }

  state.current = `${state.current}${digitChar}`;
  state.error = null;
}

/**
 * Handle decimal input.
 * Prevent multiple decimals in the current number.
 */
function inputDecimal() {
  // If last action was equals, starting to type a decimal begins a new calculation.
  if (state.justEvaluated) {
    state.expression = '';
    state.operand = null;
    state.operator = null;
    state.justEvaluated = false;
    state.current = '0.';
    state.error = null;
    return;
  }

  // Prevent multiple decimals in a single number.
  if (state.current.includes('.')) return;

  // If empty or "0", produce "0."; otherwise append.
  if (!state.current || state.current === '0') {
    state.current = '0.';
  } else {
    state.current = `${state.current}.`;
  }

  state.error = null;
}

/**
 * Compute helper.
 * Returning a structured error keeps call sites simple.
 * @param {number} a
 * @param {number} b
 * @param {string} op
 * @returns {number|{error: string}}
 */
function compute(a, b, op) {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '*':
      return a * b;
    case '/':
      if (b === 0) return { error: 'Cannot divide by zero' };
      return a / b;
    default:
      return { error: 'Unknown operator' };
  }
}

/**
 * Handle operator input (+, -, *, /).
 * Implements left-to-right chaining and operator replacement.
 * @param {string|null|undefined} opChar
 */
function inputOperator(opChar) {
  if (opChar == null) return;
  if (typeof opChar !== 'string') return;

  // Only support the four core operators.
  if (opChar !== '+' && opChar !== '-' && opChar !== '*' && opChar !== '/') return;

  // Clear any previous error.
  state.error = null;

  const currentNum = Number(state.current);

  // Operator replacement behavior: if user hits operators repeatedly without entering a new number.
  // Heuristic: current is "0" and expression ends with an operator.
  const exprEndsWithOp = typeof state.expression === 'string' && /[+\-*/]$/.test(state.expression);
  const isReplacingOperator = state.current === '0' && exprEndsWithOp;

  if (state.operand == null) {
    state.operand = currentNum;
  } else if (state.operator != null && state.justEvaluated === false && !isReplacingOperator) {
    const result = compute(state.operand, currentNum, state.operator);

    if (result && typeof result === 'object' && 'error' in result) {
      state.error = result.error;
      return;
    }

    state.operand = result;
    state.current = String(result);
  }

  // Update operator
  state.operator = opChar;
  state.justEvaluated = false;

  // Update expression string for UI.
  // Show operand and operator, with operator replacement when appropriate.
  if (isReplacingOperator) {
    state.expression = state.expression.slice(0, -1) + opChar;
  } else {
    state.expression = `${state.operand}${state.operator}`;
  }

  // Prepare for next number entry.
  state.current = '0';
}

/**
 * Evaluate the pending operation (equals).
 */
function evaluate() {
  // Nothing to do if we don't have a complete binary operation.
  if (state.operator == null || state.operand == null) {
    state.justEvaluated = true;
    return;
  }

  const b = Number(state.current);
  const a = state.operand;
  const op = state.operator;

  const res = compute(a, b, op);

  if (res && typeof res === 'object' && 'error' in res) {
    state.error = res.error;
    state.justEvaluated = false;
    return;
  }

  // Keep a small history in the expression area.
  state.expression = `${a}${op}${b}=`;

  state.current = String(res);
  state.operand = res;
  state.operator = null;
  state.justEvaluated = true;
  state.error = null;
}

/**
 * Delete last character from the current entry.
 * Does not modify operand/operator/expression (besides justEvaluated toggle).
 */
function backspace() {
  // Recommended behavior: do nothing while in error; require AC.
  if (state.error) return;

  // If last action was equals, treat as editing the result.
  if (state.justEvaluated) {
    state.justEvaluated = false;
  }

  // Remove last character.
  if (typeof state.current !== 'string') state.current = String(state.current ?? '0');

  if (state.current.length <= 1) {
    state.current = '0';
  } else {
    state.current = state.current.slice(0, -1);
  }

  // Normalize edge cases.
  if (state.current === '' || state.current === '-') {
    state.current = '0';
  }
}

/**
 * Clear current entry only.
 * Does not wipe expression/operator/operand.
 */
function clearEntry() {
  state.current = '0';
  state.error = null;
  state.justEvaluated = false;
}

/**
 * All Clear (AC): full reset.
 * Resets every field in state back to default.
 */
function allClear() {
  state.expression = '';
  state.current = '0';
  state.operator = null;
  state.operand = null;
  state.justEvaluated = false;
  state.error = null;
}

// Initialize UI
render();
