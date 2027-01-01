import { getCaptures } from '@getmate/highlighter/browser';

let currentlyHighlightedNode = null;
let isUpdatingFromTree = false;
let currentCode = '';

export const TreeSitterCaptures = (capturesContainer) => {
  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  

  const box = (name, items) => {
    return `
      <div class="capture-box">
        <div class="capture-box-text">
          <span><code>${escapeHtml(name)}</code></span>
        </div>
        <div class="capture-box-name">
          ${items.map(item => `
            <a 
              class="capture-box-name-item plain"
              data-start="${item.start}" 
              data-end="${item.end}" 
              data-line="${item.line}" 
              data-column="${item.column}"      
            >${`@${item.start}-${item.end} (L${item.line}:C${item.column})`}</a>
          `).join('')}
        </div>
      </div>
    `
  }

  async function loadCode(code) {
    currentCode = code;
    capturesContainer.innerHTML = '';
    const captures = await getCaptures(code)
  
    const data = Object.groupBy(captures, (item) => item.name);
  
    for (const [group, itemsByName] of Object.entries(data)) {
      const div = document.createElement("div");
      div.className = "capture-group";
      const p = document.createElement("p");
      p.textContent = group;
      p.className = "capture-group-name";
      div.appendChild(p);
      const ul = document.createElement("ul");
  
      const groupedItems = Object.groupBy(itemsByName, (item) => item.text);
      for (const [text, itemsByText] of Object.entries(groupedItems)) {
        const li = document.createElement("li");
        li.innerHTML = box(text, itemsByText);
        ul.appendChild(li);
      }
      
      div.appendChild(ul);
      capturesContainer.appendChild(div);
    }
  }

  const removeAllHighlights = () => {
    const all = capturesContainer.querySelectorAll('.capture-box-name-item');
    all.forEach(el => {
      el.classList.remove('highlighted');
      el.classList.add('plain');
    });
  }

  const handleClick = (event, callback) => {
    if (event.target.tagName === 'A') {
      event.preventDefault();

      removeAllHighlights()
  
      currentlyHighlightedNode = event.target;
      currentlyHighlightedNode.classList.remove('plain');
      currentlyHighlightedNode.classList.add('highlighted');
  
      const el = event.target.closest('.capture-box-name-item');
      if (!el) return;
  
      const start = Number(el.dataset.start);
      const end = Number(el.dataset.end);
      const line = Number(el.dataset.line);
      const column = Number(el.dataset.column);
  
      isUpdatingFromTree = true;
      callback({ start, end, line, column });
      setTimeout(() => {
        isUpdatingFromTree = false;
      }
      , 0);
    }
  }

  function positionToOffset(code, lineNumber, column) {
    const lines = code.split('\n');
    let offset = 0;
  
    for (let i = 0; i < lineNumber - 1; i++) {
      offset += lines[i].length + 1; // +1 for '\n'
    }
  
    offset += column - 1; // Monaco is 1-based
    return offset;
  }

  return {
    loadCode,
    onSelectNode: (callback) => {
      capturesContainer.addEventListener('click', (event) => handleClick(event, callback));
    },
    highlightNodeAtPosition(line, column) {
      if (isUpdatingFromTree || !currentCode) return;

      const offset = positionToOffset(currentCode, line + 1, column + 1);
    
      const items = capturesContainer.querySelectorAll('.capture-box-name-item');
      for (const el of items) {
        const start = Number(el.dataset.start);
        const end = Number(el.dataset.end);
        if (start <= offset && offset <= end) {
          el.classList.add('highlighted');
        } else {
          el.classList.remove('highlighted');
          el.classList.add('plain');
        }
      }
    }
  }
}
