package tree_sitter_mate_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
    tree_sitter_mate "github.com/tree-sitter/tree-sitter-mate/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
    language := tree_sitter.NewLanguage(tree_sitter_mate.Language())
	if language == nil {
        t.Errorf("Error loading Mate grammar")
	}
}
