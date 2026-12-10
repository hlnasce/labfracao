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
    throw new RangeError(`Digite um numerador de 0 a ${maxN} e um denominador de 1 a ${maxD}.`);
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

function mixedForm(n, d) {
  if (n < d) return '';
  const whole = Math.floor(n / d);
  const remainder = n % d;
  return remainder ? `${whole} ${remainder}/${d}` : String(whole);
}

function columnsFor(d) {
  return d <= 12 ? d : Math.ceil(Math.sqrt(d));
}

function makeUnits(target, n, d, prefix = 'Representação de') {
  target.replaceChildren();
  const unitCount = Math.max(1, Math.ceil(n / d));
  const columns = columnsFor(d);
  for (let unit = 0; unit < unitCount; unit += 1) {
    const whole = document.createElement('div');
    whole.className = 'fraction-whole';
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
    whole.append(row);
    target.append(whole);
  }
  target.setAttribute('aria-label', `${prefix} ${n}/${d}: ${unitCount} retângulo${unitCount === 1 ? '' : 's'} delimitado${unitCount === 1 ? '' : 's'}, cada um dividido em ${d} partes iguais; ${n} parte${n === 1 ? '' : 's'} colorida${n === 1 ? '' : 's'}.`);
}

function visualText(n, d) {
  if (n === 0) return `0 de ${d} partes iguais de uma unidade; nenhuma parte foi escolhida.`;
  const whole = Math.floor(n / d);
  const remainder = n % d;
  if (n < d) return `${n} de ${d} partes iguais de uma unidade.`;
  if (remainder === 0) return `${whole} ${whole === 1 ? 'unidade inteira' : 'unidades inteiras'}, cada uma dividida em ${d} partes iguais.`;
  return `${whole} ${whole === 1 ? 'unidade inteira' : 'unidades inteiras'} e ${remainder} de ${d} partes iguais da próxima unidade.`;
}

function fractionText(n, d) {
  const value = rational(n, d);
  return value.d === 1n ? String(value.n) : `${value.n}/${value.d}`;
}

function buildNumberLineTicks(scale, denominatorValue) {
  const ticks = $('#line-ticks');
  ticks.replaceChildren();
  const divisions = denominatorValue <= 12 ? denominatorValue : 10;
  const maxPosition = scale * denominatorValue;
  const positions = new Set();
  for (let whole = 0; whole <= scale; whole += 1) {
    for (let sub = 0; sub <= divisions; sub += 1) {
      if (whole === scale && sub > 0) continue;
      const position = whole * denominatorValue + Math.round(sub * denominatorValue / divisions);
      positions.add(position);
    }
  }
  [...positions].sort((a, b) => a - b).forEach((position) => {
    const tick = document.createElement('i');
    const isWhole = position % denominatorValue === 0;
    tick.className = `line-tick${isWhole ? ' is-whole' : ''}`;
    tick.style.left = `${(position / maxPosition) * 100}%`;
    ticks.append(tick);
  });
  const labelValues = scale <= 10
    ? Array.from({ length: scale + 1 }, (_, index) => index)
    : [...new Set([0, Math.round(scale / 2), scale])];
  labelValues.forEach((value) => {
    const label = document.createElement('span');
    label.className = 'line-tick-label';
    label.style.left = `${(value / scale) * 100}%`;
    label.textContent = String(value);
    ticks.append(label);
  });
  $('.line-keyboard-help').textContent = denominatorValue <= 12
    ? `Marcas menores mostram as partes de cada unidade; cada movimento vale 1/${denominatorValue}.`
    : `As marcas menores destacam décimos; cada movimento do ponto vale 1/${denominatorValue}.`;
}

function updateLine(n, d) {
  lineScale = Math.max(2, Math.ceil(n / d));
  const maxPosition = d * lineScale;
  linePosition.min = '0';
  linePosition.max = String(maxPosition);
  linePosition.step = '1';
  linePosition.value = String(Math.min(n, maxPosition));
  $('#line-scale-label').textContent = `(escala de 0 a ${lineScale})`;
  buildNumberLineTicks(lineScale, d);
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

function updateMixedNotation(n, d) {
  const mixed = mixedForm(n, d);
  const equals = $('#model-equals');
  const value = $('#mixed-number');
  equals.hidden = !mixed;
  value.hidden = !mixed;
  value.textContent = mixed;
  $('#fraction-words').textContent = fractionWords(n, d);
}

function renderMainModel() {
  $('#shown-n').textContent = String(fraction.n);
  $('#shown-d').textContent = String(fraction.d);
  updateMixedNotation(fraction.n, fraction.d);
  visualDescription.textContent = visualText(fraction.n, fraction.d);
  makeUnits(barStack, fraction.n, fraction.d);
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
  const mixed = mixedForm(fraction.n, fraction.d);
  const dialogMixed = $('#dialog-mixed');
  dialogMixed.hidden = !mixed;
  dialogMixed.textContent = mixed;
  $('#dialog-words').textContent = fractionWords(fraction.n, fraction.d);
  makeUnits(dialogBarStack, fraction.n, fraction.d, 'Desenho ampliado de');
  const units = Math.max(1, Math.ceil(fraction.n / fraction.d));
  $('#dialog-description').textContent = `${fraction.n}/${fraction.d}: ${units} retângulo${units === 1 ? '' : 's'} delimitado${units === 1 ? '' : 's'}, cada um dividido em ${fraction.d} partes iguais. ${fraction.n} parte${fraction.n === 1 ? '' : 's'} estão colorida${fraction.n === 1 ? '' : 's'}.`;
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
    changedField.setAttribute('aria-invalid', 'true');
    errorBox.textContent = `${error.message} O desenho mantém a última fração válida até os dois campos terem valores válidos.`;
    errorBox.hidden = false;
  }
}

function renderComparison() {
  const fields = [$('#left-n'), $('#left-d'), $('#right-n'), $('#right-d')];
  try {
    const left = readFraction(fields[0], fields[1]);
    const right = readFraction(fields[2], fields[3]);
    fields.forEach((field) => field.removeAttribute('aria-invalid'));
    const outcome = compareFractions(left.n, left.d, right.n, right.d);
    const leftDenominator = BigInt(left.d);
    const rightDenominator = BigInt(right.d);
    const common = (leftDenominator / gcd(leftDenominator, rightDenominator)) * rightDenominator;
    const leftScaled = BigInt(left.n) * (common / BigInt(left.d));
    const rightScaled = BigInt(right.n) * (common / BigInt(right.d));
    const leftText = `${left.n}/${left.d}`;
    const rightText = `${right.n}/${right.d}`;
    $('#left-visual-label').textContent = leftText;
    $('#right-visual-label').textContent = rightText;
    makeUnits($('#left-visual'), left.n, left.d, 'Desenho da primeira fração');
    makeUnits($('#right-visual'), right.n, right.d, 'Desenho da segunda fração');
    $('#compare-result').textContent = outcome === 0 ? `${leftText} é igual a ${rightText}` : `${leftText} é ${outcome < 0 ? 'menor' : 'maior'} que ${rightText}`;
    $('#compare-explanation').textContent = outcome === 0
      ? `As duas representam o mesmo valor: ${leftText} = ${leftScaled}/${common} e ${rightText} = ${rightScaled}/${common}.`
      : `Com denominador ${common}: ${leftText} = ${leftScaled}/${common} e ${rightText} = ${rightScaled}/${common}.`;
  } catch (error) {
    fields.forEach((field) => field.setAttribute('aria-invalid', 'true'));
    $('#compare-result').textContent = 'Confira os valores inseridos';
    $('#compare-explanation').textContent = `${error.message} Os desenhos mantêm a última comparação válida.`;
  }
}

numerator.addEventListener('input', () => applyFractionFromFields(numerator));
denominator.addEventListener('input', () => applyFractionFromFields(denominator));
[$('#left-n'), $('#left-d'), $('#right-n'), $('#right-d')].forEach((input) => input.addEventListener('input', renderComparison));
document.querySelectorAll('.preset').forEach((button) => button.addEventListener('click', () => {
  numerator.value = button.dataset.n;
  denominator.value = button.dataset.d;
  fraction = { n: Number(button.dataset.n), d: Number(button.dataset.d) };
  numerator.removeAttribute('aria-invalid');
  denominator.removeAttribute('aria-invalid');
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

// Tutor guiado, local e determinístico: não usa API e não persiste o texto do estudante.
const tutorProblem = $('#tutor-problem');
const tutorMode = $('#tutor-mode');
const tutorReasoning = $('#tutor-reasoning');
const tutorResponse = $('#tutor-response');
const tutorMore = $('#tutor-more');
let tutorHintIndex = 0;
let tutorHintSteps = [];
let tutorFractions = [];

function parseTutorFractions(text) {
  const matches = [...text.matchAll(/(\d{1,3})\s*(?:\/|\bsobre\b)\s*(\d{1,3})/gi)];
  return matches.map((match) => ({ n: Number(match[1]), d: Number(match[2]) }));
}

function tutorPairInfo(pair) {
  const [left, right] = pair;
  const common = left.d / gcdNumber(left.d, right.d) * right.d;
  const leftNum = left.n * (common / left.d);
  const rightNum = right.n * (common / right.d);
  const result = compareFractions(left.n, left.d, right.n, right.d);
  const relation = result === 0 ? 'são iguais' : result < 0 ? `${left.n}/${left.d} é menor que ${right.n}/${right.d}` : `${left.n}/${left.d} é maior que ${right.n}/${right.d}`;
  return { left, right, common, leftNum, rightNum, relation };
}

function gcdNumber(a, b) {
  while (b) [a, b] = [b, a % b];
  return Math.abs(a);
}

function showTutorParagraphs(paragraphs) {
  tutorResponse.replaceChildren();
  paragraphs.forEach((text) => {
    const p = document.createElement('p');
    p.textContent = text;
    tutorResponse.append(p);
  });
  tutorResponse.hidden = false;
}

function prepareHints(fractions) {
  if (fractions.length >= 2) {
    const info = tutorPairInfo(fractions);
    const equalDenominators = info.left.d === info.right.d;
    return [
      'Leia primeiro os denominadores: eles dizem em quantas partes iguais cada inteiro foi dividido.',
      equalDenominators ? 'Os denominadores são iguais. Nesse caso, observe os numeradores: ambos contam partes do mesmo tamanho.' : 'Os denominadores são diferentes. Antes de comparar, transforme as frações em partes do mesmo tamanho.',
      `Um denominador comum é ${info.common}. Escreva cada fração em ${info.common} avos.`,
      `As frações equivalentes são ${info.left.n}/${info.left.d} = ${info.leftNum}/${info.common} e ${info.right.n}/${info.right.d} = ${info.rightNum}/${info.common}. Compare ${info.leftNum} com ${info.rightNum}.`,
      `Conclusão: ${info.relation}. A comparação exata é entre ${info.leftNum}/${info.common} e ${info.rightNum}/${info.common}.`
    ];
  }
  const { n, d } = fractions[0];
  const whole = Math.floor(n / d);
  const remainder = n % d;
  return [
    `Em ${n}/${d}, o denominador ${d} indica em quantas partes iguais o inteiro foi dividido.`,
    `O numerador ${n} conta quantas dessas partes estão sendo consideradas.`,
    n < d ? `Como ${n} é menor que ${d}, a quantidade é menor que um inteiro.` : `Agrupe as partes em grupos de ${d}; cada grupo completo forma um inteiro.`,
    remainder ? `Você pode separar ${n}/${d} em ${whole} inteiro${whole === 1 ? '' : 's'} e ${remainder}/${d}.` : `${n}/${d} corresponde exatamente a ${whole} inteiro${whole === 1 ? '' : 's'}.`,
    `Em palavras, ${n}/${d} representa ${fractionWords(n, d)}.`
  ];
}

function fullExplanation(fractions) {
  if (fractions.length >= 2) {
    const info = tutorPairInfo(fractions);
    const equalDenominators = info.left.d === info.right.d;
    const start = equalDenominators
      ? `As duas frações já estão divididas em ${info.common} partes por inteiro, então podemos comparar os numeradores.`
      : `Para comparar diretamente, usamos o denominador comum ${info.common}, o mínimo múltiplo comum de ${info.left.d} e ${info.right.d}.`;
    return [start, `${info.left.n}/${info.left.d} = ${info.leftNum}/${info.common}; ${info.right.n}/${info.right.d} = ${info.rightNum}/${info.common}.`, `Como ${info.leftNum} ${info.leftNum === info.rightNum ? 'é igual a' : info.leftNum < info.rightNum ? 'é menor que' : 'é maior que'} ${info.rightNum}, ${info.relation}.`];
  }
  const { n, d } = fractions[0];
  const whole = Math.floor(n / d);
  const remainder = n % d;
  const notation = mixedForm(n, d);
  return [`Em ${n}/${d}, o denominador mostra que cada inteiro foi dividido em ${d} partes iguais, e o numerador conta ${n} dessas partes.`, remainder ? `Ao agrupar ${n} partes em grupos de ${d}, formamos ${whole} inteiro${whole === 1 ? '' : 's'} e sobram ${remainder} partes: ${n}/${d} = ${notation}.` : `Os ${n} pedaços formam ${whole} inteiro${whole === 1 ? '' : 's'} completo${whole === 1 ? '' : 's'}: ${n}/${d} = ${notation || whole}.`, `Portanto, ${n}/${d} representa ${fractionWords(n, d)}.`];
}

function tutorSubmit() {
  const text = tutorProblem.value.trim();
  const matches = parseTutorFractions(text);
  tutorMore.hidden = true;
  tutorHintIndex = 0;
  tutorHintSteps = [];
  tutorFractions = [];
  if (!text) {
    showTutorParagraphs(['Escreva o enunciado ou a dúvida, incluindo a fração (por exemplo, 3/4). Aí escolhemos juntos um próximo passo.']);
    return;
  }
  if (!matches.length) {
    showTutorParagraphs(['Não encontrei uma fração escrita como 3/4 ou “3 sobre 4”. Digite até duas frações nesse formato para eu ajudar com segurança.']);
    return;
  }
  const invalid = matches.find(({ n, d }) => n > LIMIT || d < 1 || d > LIMIT);
  if (invalid) {
    showTutorParagraphs([`A fração ${invalid.n}/${invalid.d} está fora dos limites deste tutor: numerador de 0 a 100 e denominador de 1 a 100. Ajuste os valores e tente novamente.`]);
    return;
  }
  tutorFractions = matches.slice(0, 2);
  const extraNote = matches.length > 2 ? ' Vou considerar as duas primeiras frações encontradas; envie menos frações se quiser analisar outras.' : '';
  const mode = tutorMode.value;
  if (mode === 'hint') {
    tutorHintSteps = prepareHints(tutorFractions);
    showTutorParagraphs([tutorHintSteps[0], ...(extraNote ? [extraNote] : [])]);
    tutorHintIndex = 1;
    tutorMore.hidden = tutorHintIndex >= tutorHintSteps.length;
    return;
  }
  if (mode === 'understand') {
    const promptKind = /maior|menor|compar|igual/.test(text.toLocaleLowerCase('pt-BR')) ? 'A pergunta pede para comparar os valores, não apenas contar os pedaços.' : 'A fração escrita informa uma quantidade em relação a um inteiro dividido em partes iguais.';
    showTutorParagraphs([promptKind, `Neste texto, as frações identificadas são ${tutorFractions.map(({ n, d }) => `${n}/${d}`).join(' e ')}. Pense: o que o enunciado quer que você descubra sobre elas?`]);
    return;
  }
  if (mode === 'steps' || mode === 'full') {
    showTutorParagraphs(fullExplanation(tutorFractions));
    return;
  }
  if (mode === 'stuck') {
    const { n, d } = tutorFractions[0];
    showTutorParagraphs([`Tudo bem ficar em dúvida. Comece só por ${n}/${d}: o que o denominador ${d} diz sobre o tamanho das partes?`, 'Se houver uma segunda fração, depois vamos olhar se os pedaços têm o mesmo tamanho. Não precisa resolver tudo de uma vez.']);
    return;
  }
  if (mode === 'check') {
    const reasoning = tutorReasoning.value.trim();
    if (!reasoning) {
      showTutorParagraphs(['Escreva seu raciocínio no campo que apareceu acima. Não precisa estar completo — vou conferir a ideia matemática, não a forma de escrever.']);
      tutorReasoning.focus();
      return;
    }
    if (tutorFractions.length >= 2) {
      const info = tutorPairInfo(tutorFractions);
      showTutorParagraphs([`Você escreveu: “${reasoning}”.`, `Conferindo os valores exatamente: ${info.left.n}/${info.left.d} = ${info.leftNum}/${info.common} e ${info.right.n}/${info.right.d} = ${info.rightNum}/${info.common}; portanto, ${info.relation}.`, 'Compare esse resultado com o seu caminho. Se quiser, conte qual etapa gostaria de revisar.']);
    } else {
      showTutorParagraphs([`Você escreveu: “${reasoning}”.`, ...fullExplanation(tutorFractions), 'Compare a explicação com o seu caminho e veja qual etapa coincide ou precisa de revisão.']);
    }
  }
}

$('#tutor-submit').addEventListener('click', tutorSubmit);
tutorMore.addEventListener('click', () => {
  if (tutorHintIndex >= tutorHintSteps.length) return;
  showTutorParagraphs([tutorHintSteps[tutorHintIndex]]);
  tutorHintIndex += 1;
  tutorMore.hidden = tutorHintIndex >= tutorHintSteps.length;
});
tutorMode.addEventListener('change', () => {
  $('#reasoning-wrap').hidden = tutorMode.value !== 'check';
  tutorMore.hidden = true;
  tutorResponse.hidden = true;
});
tutorProblem.addEventListener('input', () => {
  tutorMore.hidden = true;
  tutorResponse.hidden = true;
});
tutorReasoning.addEventListener('input', () => {
  if (!tutorResponse.hidden && tutorMode.value === 'check') tutorResponse.hidden = true;
});

renderMainModel();
renderComparison();
showExercise();
