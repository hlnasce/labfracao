import { rational, compareFractions, gcd } from './fraction-engine.js';

const $ = (selector) => document.querySelector(selector);
const numerator = $('#numerator');
const denominator = $('#denominator');
const barStack = $('#bar-stack');
const visualDescription = $('#visual-description');
const errorBox = $('#input-error');
const dialog = $('#fraction-dialog');
const dialogBarStack = $('#dialog-bar-stack');
const linePosition = $('#line-position');

const LIMIT = 100;
let fraction = { n: 3, d: 4 };
let lineScale = 2;
let exerciseIndex = 0;

function readFraction(nEl, dEl, maxN = LIMIT, maxD = LIMIT) {
  const nRaw = nEl.value.trim();
  const dRaw = dEl.value.trim();
  const n = Number(nRaw);
  const d = Number(dRaw);
  if (nRaw === '' || dRaw === '' || !Number.isInteger(n) || n < 0 || n > maxN || !Number.isInteger(d) || d < 1 || d > maxD) {
    throw new RangeError(`Use numerador entre 0 e ${maxN} e denominador entre 1 e ${maxD}.`);
  }
  return { n, d };
}

function numberName(value) {
  const names = { 0: 'zero', 1: 'um', 2: 'dois', 3: 'três', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 8: 'oito', 9: 'nove', 10: 'dez', 11: 'onze', 12: 'doze', 13: 'treze', 14: 'quatorze', 15: 'quinze', 16: 'dezesseis', 17: 'dezessete', 18: 'dezoito', 19: 'dezenove', 20: 'vinte', 25: 'vinte e cinco', 50: 'cinquenta', 100: 'cem' };
  return names[value] || String(value);
}

function denominatorName(d) {
  const names = { 1: 'inteiro', 2: 'meio', 3: 'terço', 4: 'quarto', 5: 'quinto', 6: 'sexto', 7: 'sétimo', 8: 'oitavo', 9: 'nono', 10: 'décimo', 11: 'onze avos', 12: 'doze avos', 100: 'centésimo' };
  return names[d] || `${numberName(d)} avos`;
}

function fractionWords(n, d) {
  if (n === 0) return 'zero';
  const whole = Math.floor(n / d);
  const remainder = n % d;
  const denominator = denominatorName(d);
  const part = remainder ? `${numberName(remainder)} ${denominator}${remainder > 1 && (d < 11 || d === 100) ? 's' : ''}` : '';
  if (whole && remainder) return `${whole} ${whole === 1 ? 'inteiro' : 'inteiros'} e ${part}`;
  if (whole) return `${whole} ${whole === 1 ? 'inteiro' : 'inteiros'}`;
  return part;
}

function columnsFor(d) {
  if (d <= 12) return d;
  let best = 1;
  for (let columns = 2; columns <= 10; columns += 1) {
    if (d % columns === 0 && columns <= Math.sqrt(d)) best = columns;
  }
  if (best > 1) return d / best;
  return d;
}

function makeUnits(target, n, d, prefix) {
  target.replaceChildren();
  const unitCount = Math.max(1, Math.ceil(n / d));
  const columns = columnsFor(d);
  for (let unit = 0; unit < unitCount; unit += 1) {
    const whole = document.createElement('div');
    whole.className = 'fraction-whole';
    const label = document.createElement('span');
    label.className = 'fraction-whole-label';
    label.textContent = `Inteiro ${unit + 1}`;
    const row = document.createElement('div');
    row.className = 'fraction-unit';
    row.style.setProperty('--columns', String(columns));
    row.setAttribute('aria-hidden', 'true');
    for (let part = 0; part < d; part += 1) {
      const cell = document.createElement('span');
      cell.className = 'fraction-segment';
      if (unit * d + part < n) cell.classList.add('is-filled');
      row.append(cell);
    }
    whole.append(label, row);
    target.append(whole);
  }
  target.setAttribute('aria-label', `${prefix} ${n}/${d}: ${unitCount} ${unitCount === 1 ? 'retângulo' : 'retângulos'} inteiros, cada um dividido em ${d} partes iguais; ${n} parte${n === 1 ? '' : 's'} colorida${n === 1 ? '' : 's'}.`);
}

function visualText(n, d) {
  if (n === 0) return `0 de ${d} partes iguais de uma unidade; nenhuma parte foi escolhida.`;
  const whole = Math.floor(n / d);
  const remainder = n % d;
  if (n < d) return `${n} de ${d} partes iguais de uma unidade.`;
  if (remainder === 0) return `${whole} ${whole === 1 ? 'unidade inteira' : 'unidades inteiras'}, cada ${whole === 1 ? 'uma' : 'uma'} dividida em ${d} partes iguais.`;
  return `${whole} ${whole === 1 ? 'unidade inteira' : 'unidades inteiras'} e ${remainder} de ${d} partes iguais da próxima unidade.`;
}

function fractionText(n, d) {
  const value = rational(n, d);
  return value.d === 1n ? String(value.n) : `${value.n}/${value.d}`;
}

function updateLine(n, d) {
  lineScale = Math.max(2, Math.ceil(n / d));
  const maxPosition = d * lineScale;
  linePosition.min = '0';
  linePosition.max = String(maxPosition);
  linePosition.step = '1';
  linePosition.value = String(Math.min(n, maxPosition));
  $('#line-scale-label').textContent = `(escala de 0 a ${lineScale})`;
  const ticks = $('#line-ticks');
  ticks.replaceChildren();
  const tickValues = lineScale <= 10
    ? Array.from({ length: lineScale + 1 }, (_, index) => index)
    : [...new Set([0, Math.floor(lineScale / 2), lineScale])];
  tickValues.forEach((tick) => {
    const label = document.createElement('span');
    label.className = 'line-tick-label';
    label.style.left = `${(tick / lineScale) * 100}%`;
    label.textContent = String(tick);
    ticks.append(label);
  });
  renderLinePoint();
}

function renderLinePoint() {
  const d = fraction.d;
  const value = Number(linePosition.value);
  const max = Number(linePosition.max) || d * lineScale;
  const percentage = max === 0 ? 0 : (value / max) * 100;
  $('#line-marker').style.left = `${percentage}%`;
  $('#line-fill').style.width = `${percentage}%`;
  const exact = fractionText(value, d);
  const spokenValue = fractionWords(value, d);
  $('#line-fraction').textContent = `${value}/${d}`;
  $('#line-value-description').textContent = `O ponto está em ${spokenValue} (${exact}), a ${value} passo${value === 1 ? '' : 's'} de ${d} por unidade, a partir do zero.`;
  $('#number-line-visual').setAttribute('aria-label', `Reta numérica de zero a ${lineScale}; ponto em ${spokenValue}, que corresponde a ${exact}.`);
}

function renderMainModel() {
  $('#shown-n').textContent = String(fraction.n);
  $('#shown-d').textContent = String(fraction.d);
  $('#mixed-number').textContent = fractionWords(fraction.n, fraction.d);
  visualDescription.textContent = visualText(fraction.n, fraction.d);
  makeUnits(barStack, fraction.n, fraction.d, 'Representação de');
  const reduced = rational(fraction.n, fraction.d);
  const reducedText = reduced.d === 1n ? `${reduced.n}` : `${reduced.n}/${reduced.d}`;
  const note = $('#simplified-note');
  note.replaceChildren();
  note.append(document.createTextNode(reduced.n === BigInt(fraction.n) && reduced.d === BigInt(fraction.d) ? 'A forma simplificada já é ' : 'A forma simplificada é '));
  const strong = document.createElement('strong');
  strong.textContent = reducedText;
  note.append(strong, document.createTextNode('.'));
  renderDialogModel();
  updateLine(fraction.n, fraction.d);
}

function renderDialogModel() {
  $('#dialog-n').textContent = String(fraction.n);
  $('#dialog-d').textContent = String(fraction.d);
  $('#dialog-mixed').textContent = fractionWords(fraction.n, fraction.d);
  makeUnits(dialogBarStack, fraction.n, fraction.d, 'Desenho ampliado de');
  const units = Math.max(1, Math.ceil(fraction.n / fraction.d));
  $('#dialog-description').textContent = `${fraction.n}/${fraction.d}: ${units} ${units === 1 ? 'retângulo' : 'retângulos'} inteiros, cada um dividido em ${fraction.d} partes iguais. ${fraction.n} parte${fraction.n === 1 ? '' : 's'} estão colorida${fraction.n === 1 ? '' : 's'}.`;
}

function applyFractionFromFields(changedField) {
  try {
    const next = readFraction(numerator, denominator);
    fraction = next;
    numerator.removeAttribute('aria-invalid');
    denominator.removeAttribute('aria-invalid');
    errorBox.hidden = true;
    renderMainModel();
  } catch (error) {
    numerator.value = String(fraction.n);
    denominator.value = String(fraction.d);
    changedField.setAttribute('aria-invalid', 'true');
    errorBox.textContent = `${error.message} Mantivemos no desenho a última fração válida.`;
    errorBox.hidden = false;
    window.setTimeout(() => changedField.removeAttribute('aria-invalid'), 1800);
  }
}

function renderComparison() {
  const fields = [$('#left-n'), $('#left-d'), $('#right-n'), $('#right-d')];
  try {
    const left = readFraction(fields[0], fields[1]);
    const right = readFraction(fields[2], fields[3]);
    const outcome = compareFractions(left.n, left.d, right.n, right.d);
    const leftDenominator = BigInt(left.d);
    const rightDenominator = BigInt(right.d);
    const common = (leftDenominator / gcd(leftDenominator, rightDenominator)) * rightDenominator;
    const leftScaled = BigInt(left.n) * (common / BigInt(left.d));
    const rightScaled = BigInt(right.n) * (common / BigInt(right.d));
    const leftText = `${left.n}/${left.d}`;
    const rightText = `${right.n}/${right.d}`;
    $('#compare-result').textContent = outcome === 0 ? `${leftText} é igual a ${rightText}` : `${leftText} é ${outcome < 0 ? 'menor' : 'maior'} que ${rightText}`;
    $('#compare-explanation').textContent = outcome === 0
      ? `As duas representam o mesmo valor: ${leftText} = ${leftScaled}/${common} e ${rightText} = ${rightScaled}/${common}.`
      : `Com denominador ${common}: ${leftText} = ${leftScaled}/${common} e ${rightText} = ${rightScaled}/${common}.`;
  } catch (error) {
    $('#compare-result').textContent = 'Confira os valores inseridos';
    $('#compare-explanation').textContent = error.message;
  }
}

numerator.addEventListener('input', () => applyFractionFromFields(numerator));
denominator.addEventListener('input', () => applyFractionFromFields(denominator));
[$('#left-n'), $('#left-d'), $('#right-n'), $('#right-d')].forEach((input) => input.addEventListener('input', renderComparison));
document.querySelectorAll('.preset').forEach((button) => button.addEventListener('click', () => {
  numerator.value = button.dataset.n;
  denominator.value = button.dataset.d;
  fraction = { n: Number(button.dataset.n), d: Number(button.dataset.d) };
  errorBox.hidden = true;
  renderMainModel();
  numerator.focus();
}));

$('#enlarge-button').addEventListener('click', () => {
  renderDialogModel();
  dialog.showModal();
  $('#close-dialog').focus();
});
$('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => $('#enlarge-button').focus());
linePosition.addEventListener('input', renderLinePoint);

const exercises = [
  { question: 'Qual fração é maior?', options: ['3/5', '2/3', 'São iguais'], correct: 1, hint: 'Pense em quinze partes iguais: quantas partes representam cada fração?', explanation: 'Com denominador 15, 3/5 = 9/15 e 2/3 = 10/15. Como 10/15 é maior que 9/15, 2/3 representa a maior quantidade.' },
  { question: 'Qual fração representa a maior quantidade?', options: ['5/8', '3/4', 'São iguais'], correct: 1, hint: 'Transforme 3/4 em oitavos. Quantos oitavos equivalem a três quartos?', explanation: '3/4 equivale a 6/8. Como 6/8 é maior que 5/8, a fração maior é 3/4.' },
  { question: 'Como se relacionam 4/6 e 2/3?', options: ['4/6 é maior', '2/3 é maior', 'São iguais'], correct: 2, hint: 'Divida o numerador e o denominador de 4/6 pelo mesmo número.', explanation: '4/6 simplifica para 2/3: dividir o numerador e o denominador por 2 preserva o valor da fração.' }
];
const answerOptions = $('#answer-options');
const feedback = $('#feedback');
const hintText = $('#hint-text');
const nextButton = $('#next-button');
const hintButton = $('#hint-button');

function showExercise() {
  const exercise = exercises[exerciseIndex];
  $('#exercise-question').textContent = exercise.question;
  $('#exercise-count').textContent = `ATIVIDADE ${exerciseIndex + 1} DE ${exercises.length}`;
  document.querySelectorAll('.progress-dot').forEach((dot, index) => {
    dot.classList.toggle('active', index === exerciseIndex);
    dot.setAttribute('aria-current', index === exerciseIndex ? 'step' : 'false');
  });
  answerOptions.replaceChildren();
  exercise.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer-option';
    button.textContent = option;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => selectAnswer(index));
    answerOptions.append(button);
  });
  feedback.hidden = true;
  feedback.className = 'feedback';
  feedback.textContent = '';
  hintText.hidden = true;
  hintText.textContent = '';
  hintButton.hidden = false;
  nextButton.hidden = true;
}

function selectAnswer(index) {
  const exercise = exercises[exerciseIndex];
  const isCorrect = index === exercise.correct;
  const buttons = [...answerOptions.querySelectorAll('button')];
  buttons.forEach((button, buttonIndex) => {
    button.setAttribute('aria-pressed', String(buttonIndex === index));
    button.disabled = isCorrect;
  });
  feedback.hidden = false;
  feedback.className = `feedback${isCorrect ? '' : ' is-wrong'}`;
  feedback.replaceChildren();
  const title = document.createElement('strong');
  title.textContent = isCorrect ? 'Boa observação.' : 'Vamos investigar essa tentativa.';
  feedback.append(title, document.createTextNode(isCorrect ? exercise.explanation : `${exercise.hint} Você pode escolher outra resposta ou pedir uma pista.`));
  hintButton.hidden = isCorrect;
  nextButton.hidden = !isCorrect;
  if (!isCorrect) hintText.hidden = true;
  nextButton.textContent = exerciseIndex === exercises.length - 1 ? 'Recomeçar a prática →' : 'Próxima pergunta →';
}

hintButton.addEventListener('click', () => {
  hintText.textContent = exercises[exerciseIndex].hint;
  hintText.hidden = false;
  hintButton.hidden = true;
});
nextButton.addEventListener('click', () => {
  exerciseIndex = (exerciseIndex + 1) % exercises.length;
  showExercise();
  $('#exercise-question').focus();
});

renderMainModel();
renderComparison();
showExercise();
