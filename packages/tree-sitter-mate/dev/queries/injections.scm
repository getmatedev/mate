;; Javascript
((javascript_block) @injection.content
  (#set! injection.language "javascript"))

;; Mustache
((mustache_javascript_expression) @injection.content
  (#set! injection.language "javascript"))

((mustache_javascript_iterable) @injection.content
  (#set! injection.language "javascript"))

((mustache_javascript_variable) @injection.content
  (#set! injection.language "javascript"))

((snippet_render call: (call_expression) @injection.content)
  (#set! injection.language "javascript"))
