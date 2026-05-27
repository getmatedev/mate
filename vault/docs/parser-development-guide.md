# Parser Development Guide

This document explains how to develop and test the Mate parser. Mate is a domain-specific language (DSL) designed to generate Web Components using a custom grammar defined with [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) and compiled via [Rust](https://www.rust-lang.org/).

## Overview

The Mate parser is responsible for transforming `.mate` source files into JavaScript Web Components. The compilation strategy is modular and supports different output formats (e.g., native Web Components or Lit-based components). The compiler itself is written in Rust and lives under the `./packages/compiler` directory.

## Quickstart

To begin working on new features or syntactic structures in the parser, follow this step-by-step guide.

### 1. Create a Mate Source File

Create a new test component file under:

```
./tests/src/<new-component>.mate
```

This file will contain the new language feature or syntax you intend to support.

### 2. Compile in Development Mode

Use the following command to compile the `.mate` file in watch mode:

```bash
bun run parser:dev <new-component-absolute-path>.mate
```

Automatically launch a dedicated playground instance to preview the compiled component.
The playground will run on http://localhost:5173/ and also you will able to see the file compiled to JS on <new-component-absolute-path>.tmp.js

## Parser Architecture

The parser is implemented in Rust and resides in:

```
./packages/compiler
```

## Contribution Tips

* Use small `.mate` files in `tests/src/` to isolate and test new features.
* Always validate the output `.tmp.js` against expected HTML/JS structure.
* When changing grammar rules, verify the corresponding `Tree-sitter` AST and update tests accordingly.
* Keep in mind that `.tmp.js` files are temporary and should not be committed.
