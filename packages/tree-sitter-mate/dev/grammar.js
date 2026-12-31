const mustache = require('./grammar.mustache');
const javascript = require('./grammar.javascript');

module.exports = grammar({
  name: "mate",
  fileExtensions: ['mate'], 

  extras: $ => [
    ...javascript.extras($)
  ],

  externals: $ => [
    ...javascript.externals($)
  ],

  supertypes: $ => [
    ...javascript.supertypes($)
  ],

  inline: $ => [
    ...javascript.inline($)
  ],

  precedences: $ => [
    ...javascript.precedences($)
  ],

  conflicts: $ => [
    ...javascript.conflicts($),
    ...mustache.conflicts($)
  ],
  
  word: $ => javascript.word($),

  rules: {
    program: $ => seq(
      repeat($.shadow_directive),
      optional($.server_block),
      $.client_block,
      repeat($.shadow_directive)
    ),

    shadow_directive: _ => token(/<!--\s*mate:shadow=\s*[A-Za-z]+\s*-->/),

    client_block: $ => seq(
      optional($.javascript_block),
      repeat($.snippet_declaration),
      $.html_block
    ),

    server_block: $ => seq(
      $.javascript_block,
      '---'
    ),

    html_block: $ => mustache.rules.element($),
    javascript_block: $ => repeat1(javascript.rules.statement($)),

    ...mustache.rules,
    ...javascript.rules,
  }
});
