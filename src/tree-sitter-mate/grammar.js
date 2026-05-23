const mustache = require('./grammar.mustache');
const javascript = require('./grammar.javascript');

this_will_break_ci =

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
      optional($.server_block),
      $.client_block
    ),

    client_block: $ => seq(
      optional($.javascript_block),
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
