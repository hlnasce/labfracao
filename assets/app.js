import { rational, compareFractions, gcd } from './fraction-engine.js';


const $ = (selector) => document.querySelector(selector);
const numerator = $('#numerator');
const denominator = $('#denominator');
const barStack = $('#bar-stack');
const visualDescription = $('#visual-description');
const errorBox = $('#input-error');

function readFraction(nEl, dEl, maxN = 24, maxD = 12) {
  const n = Number(nEl.value);
  const d = Number(dEl.value);
  if (!Number.isInteger(n) || n < 0 || n > maxN || !Number.isInteger(d) || d < 1 || d > maxD) {
    throw new RangeError(`Use numerador entre 0 e ${maxN} e denominador entre 1 e ${maxD}.`);
  }
  return { n, d };
}

function spellFraction(n, d) {
  const names = { 1: 'um', 2: 'dois', 3: 'três', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 8: 'oito', 9: 'nove', 10: 'dez', 11: 'onze', 12: 'doze' };
  const denoms = { 2: 'meio', 3: 'terço', 4: 'quarto', 5: 'quinto', 6: 'sexto', 7: 'sétimo', 8: 'oitavo', 9: 'nono', 10: 'décimo', 11: 'onze avos', 12: 'doze avos' };
  if (n === 0) return 'zero';
  const whole = Math.floor(n / d);
  const rest = n % d;
  const unitLabel = d === 1 ? 'inteiro' : denoms[d];
  const plural = d > 1 && rest !== 1 && d < 11 ? 's' : '';
  const part = rest ? `${names[rest] || rest} ${unitLabel}${plural}` : '';
  if (whole && rest) return `${whole} inteiro${whole > 1 ? 's' : ''} e ${part}`;
  if (whole) return `${whole} inteiro${whole > 1 ? 's' : ''}`;
  return part;
}

function renderMainModel() {
  try {
    const { n, d } = readFraction(numerator, denominator);
    errorBox.hidden = true;
    $('#shown-n').textContent = String(n);
    $('#shown-d').textContent = String(d);
    $('#mixed-number').textContent = spellFraction(n, d);
    barStack.replaceChildren();
    const numberOfUnits = Math.max(1, Math.ceil(n / d));
    for (let unit = 0; unit < numberOfUnits; unit += 1) {
      const row = document.createElement('div');
      row.className = 'fraction-unit';
      row.style.gridTemplateColumns = `repeat(${d}, minmax(0, 1fr))`;
      for (let part = 0; part < d; part += 1) {
        const cell = document.createElement('span');
        cell.className = 'fraction-segment';
        if (unit * d + part < n) cell.classList.add('is-filled');
        row.append(cell);
      }
      barStack.append(row);
    }
    if (n === 0) visualDescription.textContent = `0 de ${d} partes iguais de uma unidade; nenhuma parte foi escolhida.`;
    else if (n < d) visualDescription.textContent = `${n} de ${d} partes iguais de uma unidade.`;
    else if (n % d === 0) visualDescription.textContent = `${n / d} unidades inteiras, cada uma dividida em ${d} partes iguais.`;
    else visualDescription.textContent = `${Math.floor(n / d)} unidade${Math.floor(n / d) > 1 ? 's' : ''} inteira${Math.floor(n / d) > 1 ? 's' : ''} e ${n % d} de ${d} partes da próxima unidade.`;
    const reduced = rational(n, d);
    const reducedText = reduced.d === 1n ? `${reduced.n}` : `${reduced.n}/${reduced.d}`;
    $('#simplified-note').innerHTML = reduced.n === BigInt(n) && reduced.d === BigInt(d)
      ? `A forma simplificada já é <strong>${reducedText}</strong>.`
      : `A forma simplificada é <strong>${reducedText}</strong>.`; 
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.hidden = false;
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
    const result = outcome === 0 ? `${leftText} é igual a ${rightText}` : `${leftText} é ${outcome < 0 ? 'menor' : 'maior'} que ${rightText}`;
    $('#compare-result').textContent = result;
    $('#compare-explanation').textContent = outcome === 0
      ? `As duas representam o mesmo valor: ${leftText} = ${leftScaled}/${common} e ${rightText} = ${rightScaled}/${common}.`
      : `Com denominador ${common}: ${leftText} = ${leftScaled}/${common} e ${rightText} = ${rightScaled}/${common}.`;
  } catch (error) {
    $('#compare-result').textContent = 'Confira os valores inseridos';
    $('#compare-explanation').textContent = error.message;
  }
}

numerator.addEventListener('input', renderMainModel);
denominator.addEventListener('input', renderMainModel);
[$('#left-n'), $('#left-d'), $('#right-n'), $('#right-d')].forEach((input) => input.addEventListener('input', renderComparison));
document.querySelectorAll('.preset').forEach((button) => button.addEventListener('click', () => {
  numerator.value = button.dataset.n;
  denominator.value = button.dataset.d;
  renderMainModel();
  numerator.focus();
}));

const exercises = [
  { question: 'Qual fração é maior?', options: ['3/5', '2/3', 'São iguais'], correct: 1, hint: 'Pense em quinze partes iguais: quantas partes representam cada fração?', explanation: 'Com denominador 15, 3/5 = 9/15 e 2/3 = 10/15. Como 10/15 é maior que 9/15, 2/3 representa a maior quantidade.' },
  { question: 'Qual fração representa a maior quantidade?', options: ['5/8', '3/4', 'São iguais'], correct: 1, hint: 'Transforme 3/4 em oitavos. Quantos oitavos equivalem a três quartos?', explanation: '3/4 equivale a 6/8. Como 6/8 é maior que 5/8, a fração maior é 3/4.' },
  { question: 'Como se relacionam 4/6 e 2/3?', options: ['4/6 é maior', '2/3 é maior', 'São iguais'], correct: 2, hint: 'Divida o numerador e o denominador de 4/6 pelo mesmo número.', explanation: '4/6 simplifica para 2/3: dividir o numerador e o denominador por 2 preserva o valor da fração.' }
];
let exerciseIndex = 0;
const answerOptions = $('#answer-options');
const feedback = $('#feedback');
const hintText = $('#hint-text');
const nextButton = $('#next-button');
const hintButton = $('#hint-button');

function showExercise() {
  const exercise = exercises[exerciseIndex];
  $('#exercise-question').textContent = exercise.question;
  $('#exercise-count').textContent = `ATIVIDADE ${exerciseIndex + 1} DE ${exercises.length}`;
  document.querySelectorAll('.progress-dot').forEach((dot, index) => dot.classList.toggle('active', index === exerciseIndex));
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
    button.disabled = true;
    button.setAttribute('aria-pressed', String(buttonIndex === index));
  });
  feedback.hidden = false;
  feedback.classList.toggle('is-wrong', !isCorrect);
  const title = isCorrect ? 'Boa observação.' : 'Essa é uma hipótese útil para investigar.';
  feedback.innerHTML = `<strong>${title}</strong>${exercise.explanation}`;
  hintButton.hidden = true;
  nextButton.hidden = false;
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
  $('#exercise-question').focus?.();
});

renderMainModel();
renderComparison();
showExercise();
