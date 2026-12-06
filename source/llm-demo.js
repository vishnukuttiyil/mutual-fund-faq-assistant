const {spawnSync} = require('node:child_process');
const readline = require('node:readline/promises');
const {lookup} = require('./engine.js');

async function main() {
  const args = process.argv.slice(2);
  const model = args[0] === '--model' && /^[a-z0-9][a-z0-9._:/-]*$/i.test(args[1] ?? '') ? args[1] : null;
  const terminal = readline.createInterface({input:process.stdin, output:process.stdout, historySize:0});
  const question = await terminal.question('Ask a factual question. Leave personal details out.\n> ');
  terminal.close();
  const result = lookup(question);
  let answer = result.answer;
  if (model && result.type === 'Published fact') {
    const prompt = [
      'You render a single public-source mutual fund fact. Use only the retrieved answer supplied below.',
      'Echo it exactly as plain text. Do not add recommendations, returns, guesses, links, headings, or commentary.',
      'If you cannot render it as supplied, return UNKNOWN.',
      '', 'Retrieved answer:', result.answer,
    ].join('\n');
    const output = spawnSync('ollama', ['run', model], {input:prompt, encoding:'utf8', timeout:45000});
    const candidate = output.stdout?.trim();
    if (output.status === 0 && candidate === result.answer) answer = candidate;
  }
  console.log(answer);
  console.log('Source: ' + result.source[1]);
  console.log('Last updated from sources: ' + result.checked);
}
main().catch(() => { process.exitCode = 1; });
