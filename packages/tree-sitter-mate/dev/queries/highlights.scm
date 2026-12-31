;; ===== HTML Tags and Attributes =====

(tag_name) @tag
(attribute_name) @attribute
(attribute_value) @string
(comment) @comment
(shadow_directive) @comment

[
  "<"
  ">"
  "</"
  "/>"
] @punctuation.bracket

(mustache_statement
  "{" @punctuation.bracket
  "}" @punctuation.bracket)


;; ===== Mustache control blocks =====

(mustache_close_block) @keyword
(mustache_if_open_block) @keyword
(mustache_for_open_block) @keyword
(mustache_else_if_open_block) @keyword

(mustache_block_else) @keyword
(mustache_block_if_end) @keyword
(mustache_block_for_of_end) @keyword

(mustache_block_for_of_start
  "of" @keyword)

;; ===== Snippet composition =====

["{#snippet" "{/snippet}" "{@render"] @keyword

(snippet_declaration name: (identifier) @function)
(snippet_parameters (identifier) @variable.parameter)
