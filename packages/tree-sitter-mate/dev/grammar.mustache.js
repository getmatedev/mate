module.exports = {
  conflicts: $ => [
    [$.start_tag, $.self_closing_tag]
  ],

  rules: {
    html_block: $ => choice(
      seq(
        $.start_tag,
        repeat($._node),
        $.end_tag,
      ),
      $.self_closing_tag,
    ),

    _node: $ => choice(
      $.entity,
      $.text,
      alias($.html_block, $.element),
      $.mustache_statement,
      $.mustache_block_if,
      $.mustache_block_for_of,
      $.snippet_render,
      $.mustache_comment,
    ),

    entity: _ => /&(#([xX][0-9a-fA-F]{1,6}|[0-9]{1,5})|[A-Za-z]{1,30});?/,

    text: _ => token(/[^<>{}&\s]+(?:\s[^<>{}&]*)?/),

    _start_tag_name: _ => /[a-zA-Z][a-zA-Z0-9\-]*/,

    start_tag: $ => seq(
      '<',
      field('tag_name', alias($._start_tag_name, $.tag_name)),
      repeat(
        choice(
          field("attribute", $.attribute),
          field("mustache_statement", $.mustache_statement),
          $.mustache_comment,
        ),
      ),
      '>',
    ),

    attribute: $ => seq(
      field("attribute_name", $.attribute_name),
      optional(seq(
        '=',
        choice(
          field("attribute_value", $.attribute_value),
          field("quoted_attribute_value", $.quoted_attribute_value),
          field("mustache_statement", $.mustache_statement)
        ),
      )),
    ),

    attribute_value: _ => /[^<>"'=\s{}]+/,

    attribute_name: _ => /[^<>"'/=\s{}]+/,

    quoted_attribute_value: $ => choice(
      field("quoted_attribute_value", seq('\'', optional(alias(/[^']+/, $.attribute_value)), '\'')),
      field("quoted_attribute_value", seq('"', optional(alias(/[^"]+/, $.attribute_value)), '"')),
    ),

    _end_tag_name: _ => /[a-zA-Z][a-zA-Z0-9\-]*/,

    end_tag: $ => seq(
      '</',
      field('tag_name', alias($._end_tag_name, $.tag_name)),
      '>',
    ),

    self_closing_tag: $ => seq(
      '<',
      field("tag_name", alias($._start_tag_name, $.tag_name)),
      repeat($.attribute),
      '/>',
    ),

    mustache_statement: ($) =>
      seq(
        "{",
        $.mustache_javascript_expression,
        "}",
      ),

    mustache_comment: _ => seq('{!', /[^}]+/, '}'),

    snippet_declaration: $ => seq(
      '{#snippet',
      field('name', $.identifier),
      field('parameters', $.snippet_parameters),
      '}',
      repeat(field('body', $._node)),
      '{/snippet}',
    ),

    snippet_parameters: $ => seq(
      '(',
      optional(seq($.identifier, repeat(seq(',', $.identifier)), optional(','))),
      ')',
    ),

    snippet_render: $ => seq(
      '{@render',
      field('call', $.call_expression),
      '}',
    ),

    mustache_if_open_block: _ => "{#if",
    mustache_for_open_block: _ => "{#for",
    mustache_else_if_open_block: _ => choice("{else if", "{:else if"),
    mustache_close_block: _ => "}",
    mustache_javascript_expression: $ => $.expression,
    mustache_javascript_variable: $ => field("variable", $.identifier),
    mustache_javascript_iterable: $ => field("iterable", $.identifier),
   
    mustache_block_if_start: $ => seq(
      $.mustache_if_open_block,
      $.mustache_javascript_expression,
      alias('}', $.mustache_close_block)
    ),

    mustache_block_if: ($) =>
      seq(
        $.mustache_block_if_start,
        repeat($._node),
        repeat(seq($.mustache_block_else_if, repeat($._node))),
        optional(seq($.mustache_block_else, repeat($._node))),
        $.mustache_block_if_end
      ),

    mustache_block_if_end: ($) => "{/if}",

    mustache_block_else: ($) => choice("{else}", "{:else}"),

    mustache_block_else_if: ($) =>
      seq(
        $.mustache_else_if_open_block,
        $.mustache_javascript_expression,
        $.mustache_close_block
      ),
    
    mustache_block_for_of: ($) =>
      seq(
        $.mustache_block_for_of_start,
        repeat($._node),
        $.mustache_block_for_of_end
      ),

    mustache_block_for_of_start: ($) =>
      seq(
        $.mustache_for_open_block,
        $.mustache_javascript_variable,
        "of",
        $.mustache_javascript_iterable,
        $.mustache_close_block
      ),

    mustache_block_for_of_end: ($) => "{/for}",
  },
};
