const display = document.getElementById("display");
if (!display) {
    console.error("Calculator display element not found!");
}

// Current input
let current = "";

// Allowed operators
const operators = ["+", "-", "*", "/", "%"];

// Update display safely
function updateDisplay() {
    display.value = current;
}

// Add character
function append(value) {
    const last = current.slice(-1);

    // Avoid double operators: ++, +*, /-, .. etc
    if (operators.includes(value) && operators.includes(last)) {
        return;
    }

    // Avoid multiple dots in same number
    if (value === ".") {
        let lastNum = current.split(/[-+*/%]/).pop();
        if (lastNum.includes(".")) return;
    }

    current += value;
    updateDisplay();
}

// Clear screen
function clearDisplay() {
    current = "";
    updateDisplay();
    clearSelected();
}

// Delete last char
function deleteLast() {
    current = current.slice(0, -1);
    updateDisplay();
}

// Safe calculate function
function calculate() {
    try {
        // Block invalid expressions
        if (operators.includes(current.slice(-1))) return;

        const result = Function("return " + current)();
        current = result.toString();
        updateDisplay();

    } catch (e) {
        current = "";
        display.value = "Error";
    }
    finally {
        // ensure any operator selection is cleared after a calculation error or success
        clearSelected();
    }
}

// ----- Button selection visuals and wiring -----
// Operator buttons (visual selected state) and pointer feedback
const operatorButtons = document.querySelectorAll('.buttons .operator');
const allButtons = document.querySelectorAll('.buttons .btn');

function clearSelected() {
    operatorButtons.forEach(b => b.classList.remove('selected'));
}

function setSelectedOperator(op) {
    clearSelected();
    // Find operator button whose inline onclick contains the operator token (e.g. append('+'))
    const btn = Array.from(operatorButtons).find(b => {
        const attr = b.getAttribute('onclick') || '';
        return attr.includes("append('" + op + "')");
    });
    if (btn) btn.classList.add('selected');
}

// Add click listeners to operator buttons so clicking them highlights selection
operatorButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        // Use the onclick attribute to infer the operator argument if possible
        const attr = btn.getAttribute('onclick') || '';
        const m = attr.match(/append\('(.+)'\)/);
        if (m) {
            setSelectedOperator(m[1]);
        } else {
            // fallback: just mark selected
            clearSelected();
            btn.classList.add('selected');
        }
    });
});

// Pointer-based active class for tactile feedback
allButtons.forEach(btn => {
    btn.addEventListener('pointerdown', () => btn.classList.add('pointer-active'));
    btn.addEventListener('pointerup', () => btn.classList.remove('pointer-active'));
    btn.addEventListener('pointerleave', () => btn.classList.remove('pointer-active'));
});

// ✅ Keyboard Support
document.addEventListener("keydown", (event) => {
    const key = event.key;
    // Numbers
    if (!isNaN(key)) {
        append(key);
        clearSelected();
    }
    // Operators
    else if (operators.includes(key)) {
        append(key);
        setSelectedOperator(key);
    }
    // Decimal
    else if (key === ".") {
        append(".");
        clearSelected();
    }
    // Enter => calculate
    else if (key === "Enter") {
        calculate();
        clearSelected();
    }
    // Backspace => delete
    else if (key === "Backspace") {
        deleteLast();
        // If last char is not an operator, clear selection
        const last = current.slice(-1);
        if (!operators.includes(last)) clearSelected();
    }
    // Escape => clear all
    else if (key === "Escape") {
        clearDisplay();
        clearSelected();
    }
});
