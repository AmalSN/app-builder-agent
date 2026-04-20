# Calculator (Vanilla JS)

A lightweight, responsive calculator built with plain HTML/CSS/JavaScript. It supports mouse/touch input, full keyboard control, decimals, backspace, and basic error handling.

## Features

- **Basic operations:** addition (`+`), subtraction (`-`), multiplication (`*`), division (`/`)
- **Clear controls:**
  - **AC (All Clear):** resets the entire calculator state
  - **C (Clear Entry):** clears only the current entry
- **Backspace:** delete the last typed digit/character of the current entry
- **Decimals:** supports decimal input and prevents multiple decimals in one number
- **Keyboard support:** type numbers/operators and evaluate from the keyboard
- **Responsive UI:** adapts to small screens with comfortable tap targets
- **Error handling:** division-by-zero displays a message and requires **AC** to recover

## Setup / Run

### Option A: Open directly

- Open **`index.html`** in your browser.

### Option B (optional): Use a simple static server

If you prefer running via a local server:

- **Python**:
  - `python -m http.server 8000`
  - Then open `http://localhost:8000`

(Any static server will work.)

## Usage

### Buttons & display

- The **main display** shows the current entry/result.
- The smaller **expression line** shows a short “history” for the last evaluated expression (e.g. `12+3=`).
- Click/tap the on-screen keys to enter digits, operators, decimals, and to evaluate.

### Behavior notes

- **Chaining is evaluated left-to-right** (running total), not by operator precedence.
  - Example: `2 + 3 * 4` is computed as `(2 + 3) * 4 = 20`.
- Pressing an operator repeatedly will **replace** the previous operator (instead of adding another).
- After pressing **=**, typing a digit/decimal starts a **new** calculation.

## Keyboard shortcuts

All keyboard input is routed through the same logic as the UI buttons.

| Key | Action |
|---|---|
| `0`–`9` | Enter digit |
| `+` | Add |
| `-` | Subtract |
| `*` | Multiply |
| `/` | Divide |
| `.` | Decimal point |
| `Enter` or `=` | Evaluate (equals) |
| `Backspace` | Delete last character (backspace) |
| `Escape` | **AC** (all clear) |
| `Delete` | **C** (clear entry) *(optional mapping)* |

## Error handling

- **Division by zero** shows: `Cannot divide by zero`.
- While an error is shown, the calculator **ignores all inputs except AC**.
  - Press **AC** (or `Escape`) to reset and continue.
