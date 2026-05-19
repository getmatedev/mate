const { Parser, Language, Query } = require('web-tree-sitter');
const fs = require('fs');
const path = require('path');
const kleur = require('kleur');
const { getCaptures } = require('./core.node');

const colorForType = {
  keyword: kleur.blue().bold,
  function: kleur.cyan,
  'function.call': kleur.cyan,
  variable: kleur.magenta,
  'variable.parameter': kleur.magenta.italic,
  tag: kleur.yellow,
  attribute: kleur.green,
  string: kleur.gray,
  number: kleur.red,
  operator: kleur.white,
  comment: kleur.dim,
  'punctuation.bracket': kleur.yellow,
  tag: kleur.yellow,
  attribute: kleur.green,
  string: kleur.gray,
  comment: kleur.dim,
  string: kleur.white,
  property: kleur.cyan,
  'property.name': kleur.cyan.italic,
  constant: kleur.red,
  'constant.builtin': kleur.red,
  'function.method': kleur.blue,
  'variable.builtin': kleur.magenta,
  'punctuation.delimiter': kleur.gray,
  embedded: kleur.yellow,
  'punctuation.special': kleur.white,
};

(async () => {
  const filePath = process.argv[2];

if (!filePath) {
  console.error('should use relative path to a .mate');
  process.exit(1);
}

const absolutePath = path.resolve(process.cwd(), filePath);

if (!fs.existsSync(absolutePath)) {
  console.error(`the file does not exits.`);
  process.exit(1);
}

const code = fs.readFileSync(absolutePath, 'utf8');
  const captures = await getCaptures(code);

  const globalTokens = [];

  for (const { name, start, end } of captures) {
    const color = colorForType[name];
    const text = code.slice(start, end);

    if (!color) {
      console.log(`🟥 Missing color [${name}]: "${text}"`);
    }

    globalTokens.push({
      start,
      end,
      color: color || ((x) => kleur.bgRed().white(`[${name}]${x}`)),
    });
  }

  globalTokens.sort((a, b) => a.start - b.start);
  let i = 0;
  let output = '';
  while (i < code.length) {
    const token = globalTokens.find((t) => t.start === i);
    if (token) {
      output += token.color(code.slice(token.start, token.end));
      i = token.end;
    } else {
      output += code[i];
      i++;
    }
  }

  console.log('\n' + output);
})();
