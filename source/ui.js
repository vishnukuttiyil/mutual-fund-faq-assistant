const input = document.querySelector('#question');
const result = document.querySelector('#result');
const inputAlert = document.querySelector('#input-alert');

function renderAnswer(question) {
  const item = lookup(question);
  input.value = '';
  inputAlert.textContent = '';
  const title = document.createElement('h2');
  title.textContent = item.type;
  const answer = document.createElement('p');
  answer.textContent = item.answer;
  const citation = document.createElement('a');
  citation.href = item.source[1];
  citation.textContent = 'Source: ' + item.source[0];
  citation.target = '_blank';
  citation.rel = 'noopener noreferrer';
  const timestamp = document.createElement('small');
  timestamp.textContent = 'Last updated from sources: ' + item.checked;
  result.replaceChildren(title, answer, citation, timestamp);
  result.hidden = false;
  result.focus();
}

input.addEventListener('input', () => {
  if (includesPrivateData(input.value)) {
    renderAnswer(input.value);
    input.focus();
    inputAlert.textContent = 'Personal details were cleared.';
  }
});
document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  if (input.value.trim()) renderAnswer(input.value.trim());
});
for (const example of examples) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = example;
  button.addEventListener('click', () => renderAnswer(example));
  document.querySelector('#examples').append(button);
}
