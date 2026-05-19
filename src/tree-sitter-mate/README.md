# 🌐 `tree-sitter-mate`

**Tree-sitter grammar and semantic highlighter for the Mate language.**  
This repository provides a reusable parser and highlighting query to enable semantic syntax highlighting in **Monaco**, **VSCode**, and other modern editors like **Neovim** or **Zed**.

---

## 📦 Package Overview

- ✅ `grammar.js` – Mate Tree-sitter grammar definition.
- ✅ `mate.wasm` – Compiled parser for browser/WebAssembly environments.
- ✅ `queries/highlights.scm` – Semantic highlighting rules.
- ✅ `getHighlights()` – Utility function to extract token data (Monaco/VSCode compatible).

---

## 📁 Suggested Folder Structure

```
tree-sitter-mate/
├── grammar.js
├── src/
│   └── getHighlights.ts      # Exports a helper to map Tree-sitter captures
├── queries/
│   └── highlights.scm        # Highlighting rules
├── wasm/
│   └── tree-sitter-mate.wasm # WebAssembly parser
├── README.md
├── package.json
```

---

## ⚙️ Installation

```bash
bun add @getmate/tree-sitter-mate
```

---

## 🧠 How It Works

This package uses `tree-sitter` to parse `.mate` files and expose meaningful syntax nodes through semantic highlighting. The grammar includes JavaScript, HTML, and Mustache-style blocks.

---

## 🧪 Usage in Monaco (Web Playground)

### 1. Load the WASM parser

```ts
import Parser from 'web-tree-sitter'
import wasm from '@getmate/tree-sitter-mate/wasm/tree-sitter-mate.wasm'

await Parser.init()
const lang = await Parser.Language.load(wasm)
const parser = new Parser()
parser.setLanguage(lang)
```

### 2. Parse code and extract highlights

```ts
import { getHighlights } from '@getmate/tree-sitter-mate'

const tree = parser.parse(code)
const highlights = getHighlights(tree) // [{ name: 'keyword', node }]
```

### 3. Apply Monaco decorations

```ts
const decorations = highlights.map(({ name, node }) => ({
  range: new monaco.Range(
    node.startPosition.row + 1,
    node.startPosition.column + 1,
    node.endPosition.row + 1,
    node.endPosition.column + 1
  ),
  options: { inlineClassName: `highlight-${name}` }
}))

editor.deltaDecorations([], decorations)
```

### 4. Add custom styles

```css
.highlight-keyword    { color: #C792EA; }
.highlight-function   { color: #82AAFF; }
.highlight-variable   { color: #C3E88D; }
.highlight-tag        { color: #FFCB6B; }
.highlight-string     { color: #F78C6C; }
.highlight-embedded   { color: #89DDFF; font-style: italic; }
```

---

## 💡 Prepare for VSCode Extension

If you plan to integrate Mate into VSCode later:

- ✅ Keep using `highlights.scm` as your canonical token mapping.
- ✅ Implement a `DocumentSemanticTokensProvider` using the same `getHighlights()` function.
- ❌ Do not rely on TextMate (`tmLanguage`) unless for fallback support.

### Example Semantic Tokens Provider

```ts
const provider = {
  provideDocumentSemanticTokens(document) {
    const tree = parser.parse(document.getText())
    const highlights = getHighlights(tree)

    const builder = new vscode.SemanticTokensBuilder(legend)
    for (const { name, node } of highlights) {
      builder.push(
        new vscode.Range(
          new vscode.Position(node.startPosition.row, node.startPosition.column),
          new vscode.Position(node.endPosition.row, node.endPosition.column)
        ),
        name
      )
    }

    return builder.build()
  }
}
```

---

## 🔗 Roadmap

- [x] Tree-sitter grammar for Mate
- [x] WASM-compatible build
- [x] `highlights.scm` for semantic tokens
- [x] Monaco integration
- [ ] VSCode plugin using semantic token provider
- [ ] Language server for completions and linting
