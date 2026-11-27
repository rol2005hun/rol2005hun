<template>
  <div ref="appRef" class="calculator-app" tabindex="-1" @keydown="handleKeydown">
    <div class="display">
      <div class="history">{{ historyExpression }}</div>
      <div class="current" :class="{ 'is-small': currentVal.length > 10 }">
        {{ formattedCurrentVal }}
      </div>
    </div>

    <div class="keypad">
      <button class="action" @click="clearAll">C</button>
      <button class="action" @click="clearEntry">CE</button>
      <button class="action" @click="toggleSign">+/-</button>
      <button class="operator" :class="{ active: operator === '÷' }" @click="setOperator('÷')">
        ÷
      </button>

      <button class="number" @click="appendNumber('7')">7</button>
      <button class="number" @click="appendNumber('8')">8</button>
      <button class="number" @click="appendNumber('9')">9</button>
      <button class="operator" :class="{ active: operator === '×' }" @click="setOperator('×')">
        ×
      </button>

      <button class="number" @click="appendNumber('4')">4</button>
      <button class="number" @click="appendNumber('5')">5</button>
      <button class="number" @click="appendNumber('6')">6</button>
      <button class="operator" :class="{ active: operator === '-' }" @click="setOperator('-')">
        −
      </button>

      <button class="number" @click="appendNumber('1')">1</button>
      <button class="number" @click="appendNumber('2')">2</button>
      <button class="number" @click="appendNumber('3')">3</button>
      <button class="operator" :class="{ active: operator === '+' }" @click="setOperator('+')">
        +
      </button>

      <button class="number double" @click="appendNumber('0')">0</button>
      <button class="number" @click="appendDecimal">.</button>
      <button class="operator equals" @click="calculate">=</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const appRef = ref<HTMLDivElement | null>(null);

const currentVal = ref('0');
const previousVal = ref<string | null>(null);
const operator = ref<string | null>(null);
const waitingForNext = ref(false);

const historyExpression = computed(() => {
  if (previousVal.value !== null && operator.value) {
    return `${formatNumber(previousVal.value)} ${operator.value}`;
  }
  return '';
});

const formattedCurrentVal = computed(() => {
  if (currentVal.value === 'Error') return t('os.apps.calculator.error');
  if (currentVal.value === 'Infinity') return '∞';
  if (currentVal.value === '-Infinity') return '-∞';

  if (currentVal.value.endsWith('.')) {
    return formatNumber(currentVal.value.slice(0, -1)) + '.';
  }
  return formatNumber(currentVal.value);
});

const formatNumber = (numStr: string) => {
  if (isNaN(Number(numStr)) || numStr === '' || numStr === '-') return numStr;

  const parts = numStr.split('.');
  const integerPart = parts[0];
  const decimalPart = parts.length > 1 ? '.' + parts[1] : '';

  let formattedInteger = '';
  if (integerPart) {
    const isNegative = integerPart.startsWith('-');
    const numToFormat = isNegative ? integerPart.substring(1) : integerPart;
    formattedInteger = numToFormat.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    if (isNegative) formattedInteger = '-' + formattedInteger;
  }

  return formattedInteger + decimalPart;
};

const appendNumber = (num: string) => {
  if (currentVal.value === 'Error') clearAll();

  if (waitingForNext.value) {
    currentVal.value = num;
    waitingForNext.value = false;
  } else {
    currentVal.value = currentVal.value === '0' ? num : currentVal.value + num;
  }
};

const appendDecimal = () => {
  if (currentVal.value === 'Error') clearAll();

  if (waitingForNext.value) {
    currentVal.value = '0.';
    waitingForNext.value = false;
    return;
  }
  if (!currentVal.value.includes('.')) {
    currentVal.value += '.';
  }
};

const clearAll = () => {
  currentVal.value = '0';
  previousVal.value = null;
  operator.value = null;
  waitingForNext.value = false;
};

const clearEntry = () => {
  if (waitingForNext.value) {
    clearAll();
  } else {
    currentVal.value = '0';
  }
};

const toggleSign = () => {
  if (currentVal.value === 'Error') return;
  if (currentVal.value === '0') return;

  if (currentVal.value.startsWith('-')) {
    currentVal.value = currentVal.value.substring(1);
  } else {
    currentVal.value = '-' + currentVal.value;
  }
};

const setOperator = (op: string) => {
  if (currentVal.value === 'Error') clearAll();

  if (operator.value && !waitingForNext.value && previousVal.value !== null) {
    calculate();
  }
  previousVal.value = currentVal.value;
  operator.value = op;
  waitingForNext.value = true;
};

const calculate = () => {
  if (operator.value === null || previousVal.value === null || waitingForNext.value) return;

  const prev = parseFloat(previousVal.value);
  const curr = parseFloat(currentVal.value);
  let res = 0;

  switch (operator.value) {
    case '+':
      res = prev + curr;
      break;
    case '-':
      res = prev - curr;
      break;
    case '×':
      res = prev * curr;
      break;
    case '÷':
      if (curr === 0) {
        currentVal.value = 'Error';
        operator.value = null;
        previousVal.value = null;
        waitingForNext.value = true;
        return;
      }
      res = prev / curr;
      break;
  }

  res = Math.round(res * 1000000000) / 1000000000;

  currentVal.value = res.toString();

  operator.value = null;
  previousVal.value = null;
  waitingForNext.value = true;
};

const handleKeydown = (e: KeyboardEvent) => {
  const key = e.key;
  if (/[0-9]/.test(key)) {
    appendNumber(key);
  } else if (key === '.' || key === ',') {
    appendDecimal();
  } else if (key === '+') {
    setOperator('+');
  } else if (key === '-') {
    setOperator('-');
  } else if (key === '*' || key === 'x') {
    setOperator('×');
  } else if (key === '/' || key === '÷') {
    e.preventDefault();
    setOperator('÷');
  } else if (key === 'Enter' || key === '=') {
    e.preventDefault();
    calculate();
  } else if (key === 'Escape') {
    clearAll();
  } else if (key === 'Backspace') {
    if (!waitingForNext.value) {
      if (currentVal.value.length > 1) {
        if (currentVal.value.length === 2 && currentVal.value.startsWith('-')) {
          currentVal.value = '0';
        } else {
          currentVal.value = currentVal.value.slice(0, -1);
        }
      } else {
        currentVal.value = '0';
      }
    }
  }
};

onMounted(() => {
  nextTick(() => {
    appRef.value?.focus();
  });
});
</script>

<style scoped lang="scss">
.calculator-app {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background: var(--os-window-bg);
  color: var(--os-text, #fff);
  overflow: hidden;
  padding: 20px;
  box-sizing: border-box;
  font-family: 'Inter', sans-serif;
  outline: none;
}

.display {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 24px 20px;
  background: rgba(0, 0, 0, 0.25);
  border-radius: 18px;
  margin-bottom: 16px;
  height: 140px;
  min-height: 140px;
  box-shadow: inset 0 2px 16px rgba(0, 0, 0, 0.2), inset 0 -1px 0 rgba(255,255,255,0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);

  .history {
    font-size: 16px;
    color: color-mix(in srgb, var(--os-text) 50%, transparent);
    min-height: 20px;
    margin-bottom: 8px;
    font-variant-numeric: tabular-nums;
  }
  .current {
    font-size: 48px;
    font-weight: 300;
    letter-spacing: -1px;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
    font-variant-numeric: tabular-nums;
    transition: font-size 0.2s;

    &.is-small {
      font-size: 32px;
    }
  }
}

.keypad {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(5, 1fr);
  gap: 10px;
  flex: 1;

  button {
    border: none;
    border-radius: 14px;
    font-size: 20px;
    font-weight: 400;
    cursor: pointer;
    background: rgba(255, 255, 255, 0.05);
    color: var(--os-text);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.07);
    transition: all 0.13s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
    justify-content: center;
    backdrop-filter: blur(4px);

    &:hover {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.14);
      transform: translateY(-1px);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    }

    &:active {
      transform: scale(0.94) translateY(0);
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
      background: rgba(255, 255, 255, 0.03);
    }

    &.action {
      background: rgba(255, 255, 255, 0.08);
      color: color-mix(in srgb, var(--os-primary-color, #38bdf8) 85%, var(--os-text));
      font-weight: 600;
      font-size: 15px;
      letter-spacing: 0.5px;
    }

    &.operator {
      background: color-mix(in srgb, var(--os-primary-color, #38bdf8) 12%, transparent);
      color: var(--os-primary-color, #38bdf8);
      border-color: color-mix(in srgb, var(--os-primary-color, #38bdf8) 28%, transparent);
      font-size: 24px;
      font-weight: 500;

      &:hover {
        background: color-mix(in srgb, var(--os-primary-color, #38bdf8) 22%, transparent);
      }

      &.active {
        background: color-mix(in srgb, var(--os-primary-color, #38bdf8) 32%, transparent);
        border-color: color-mix(in srgb, var(--os-primary-color, #38bdf8) 55%, transparent);
        box-shadow: 0 0 12px color-mix(in srgb, var(--os-primary-color, #38bdf8) 25%, transparent);
      }
    }

    &.equals {
      background: var(--os-primary-color, #38bdf8);
      color: var(--os-primary-text, #000);
      border-color: transparent;
      font-size: 24px;
      font-weight: 600;
      box-shadow: 0 4px 16px color-mix(in srgb, var(--os-primary-color, #38bdf8) 40%, transparent);

      &:hover {
        filter: brightness(1.1);
        box-shadow: 0 6px 24px color-mix(in srgb, var(--os-primary-color, #38bdf8) 55%, transparent);
      }

      &:active {
        filter: brightness(0.9);
        transform: scale(0.93);
      }
    }

    &.double {
      grid-column: span 2;
    }
  }
}
</style>
