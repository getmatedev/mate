export const Mate = async () => {
  const { Language } = require('web-tree-sitter')
  const Mate = await Language.load('./tree-sitter-mate.wasm')
  parser.setLanguage(Mate)

  return {
    parser,
    getLanguage: () => Mate,
  }
}
