import { Parser, Language }  from 'web-tree-sitter';
import treeSitterMateWasm from '@getmate/tree-sitter-mate/tree-sitter-mate.wasm?url';
import Clusterize from 'clusterize.js';

let tree = null;
let isRendering = 0;
let parseCount = 0;
let treeRows = null;
let treeRowHighlightedIndex = -1;
let currentlyHighlightedNode = null;
let isUpdatingFromTree = false;

export const TreeSitter = async (container) => {
  container.innerHTML = `
     <div id="output-container-scroll">
     <div id="output-container"></div>
  `;

  const outputContainer = container.querySelector('#output-container');
  const outputContainerScroll = container.querySelector('#output-container-scroll');

  const cluster = new Clusterize({
    rows: [],
    noDataText: null,
    contentElem: outputContainer,
    scrollElem: outputContainerScroll
  });
  await Parser.init()
  const mate = await Language.load(treeSitterMateWasm);

  const parser = new Parser();
  parser.setLanguage(mate);

  async function renderTree() {
    isRendering++;
    const cursor = tree.walk();

    let currentRenderCount = parseCount;
    let row = '';
    let rows = [];
    let finishedRow = false;
    let visitedChildren = false;
    let indentLevel = 0;

    for (let i = 0;; i++) {
      if (i > 0 && i % 10000 === 0) {
        await new Promise(r => setTimeout(r, 0));
        if (parseCount !== currentRenderCount) {
          cursor.delete();
          isRendering--;
          return;
        }
      }

      let displayName;
      if (cursor.nodeIsMissing) {
        displayName = `MISSING ${cursor.nodeType}`
      } else if (cursor.nodeIsNamed) {
        displayName = cursor.nodeType;
      }

      if (cursor.nodeType === 'ERROR') {
        displayName = `<span class="tree-error">ERROR</span>`;
      }

      if (visitedChildren) {
        if (displayName) {
          finishedRow = true;
        }

        if (cursor.gotoNextSibling()) {
          visitedChildren = false;
        } else if (cursor.gotoParent()) {
          visitedChildren = true;
          indentLevel--;
        } else {
          break;
        }
      } else {
        if (displayName) {
          if (finishedRow) {
            row += '</div>';
            rows.push(row);
            finishedRow = false;
          }
          const start = cursor.startPosition;
          const end = cursor.endPosition;
          const id = cursor.nodeId;
          
          let fieldName = cursor.currentFieldName
          if (fieldName) {
            fieldName += ': ';
          } else {
            fieldName = '';
          }
          row = `<div style="margin-left: ${indentLevel * 20}px; padding: 0 4px;">${fieldName}<a class='plain' href="#" data-id="${id}" data-range="${start.row},${start.column},${end.row},${end.column}">${displayName}</a> [${start.row}, ${start.column}] - [${end.row}, ${end.column}]</div>`;

          finishedRow = true;
        }

        if (cursor.gotoFirstChild()) {
          visitedChildren = false;
          indentLevel++;
        } else {
          visitedChildren = true;
        }
      }
    }
    if (finishedRow) {
      row += '</div>';
      rows.push(row);
    }

    cursor.delete();
    cluster.update(rows);
    treeRows = rows;
    isRendering--;
  }

  function highlightNodeById(nodeId) {
    const container = outputContainer;
    const newTarget = container.querySelector(`[data-id="${nodeId}"]`);

    if (newTarget.querySelector('.tree-error')) {
      currentlyHighlightedNode.classList.remove('highlighted');
      currentlyHighlightedNode.classList.remove('plain');
      return 
    }
  
    if (newTarget && newTarget !== currentlyHighlightedNode) {
      if (currentlyHighlightedNode) {
        currentlyHighlightedNode.classList.remove('highlighted');
        currentlyHighlightedNode.classList.add('plain');
      }
      currentlyHighlightedNode = newTarget;
      currentlyHighlightedNode.classList.remove('plain');
      currentlyHighlightedNode.classList.add('highlighted');
    }
  }

  function handleTreeClick(event, callback) {
    if (event.target.tagName === 'A') {
      event.preventDefault();
  
      if (currentlyHighlightedNode) {
        currentlyHighlightedNode.classList.remove('highlighted');
        currentlyHighlightedNode.classList.add('plain');
      }
  
      currentlyHighlightedNode = event.target;
      currentlyHighlightedNode.classList.remove('plain');
      currentlyHighlightedNode.classList.add('highlighted');
  
      const [startRow, startColumn, endRow, endColumn] = event.target.dataset.range
        .split(',')
        .map(n => parseInt(n));
      
      isUpdatingFromTree = true;
      callback({ startRow, startColumn, endRow, endColumn })
      setTimeout(() => {
        isUpdatingFromTree = false;
      }
      , 0);
    }
  }

  return {
    onSelectNode: (callback) => {
      outputContainer.addEventListener('click', () => handleTreeClick(event, callback));
    },
    highlightNodeAtPosition(startRow, startColumn) {
      if (isUpdatingFromTree || !tree) return;
      const node = tree.rootNode.namedDescendantForPosition({ row: startRow, column: startColumn });
      highlightNodeById(node.id);
    },
    loadCode(code) {
      const newTree = parser.parse(code);

      if (tree) tree.delete();
      tree = newTree;
      currentlyHighlightedNode = null;
      renderTree();
    }
  }
}
