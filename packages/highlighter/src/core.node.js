const { getMateCaptures } = require('@getmate/tree-sitter-mate');

const getCaptures = async (code) => {
  return getMateCaptures(code);
};

module.exports = {
  getCaptures,
}
