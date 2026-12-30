import './shadow/shadow-inherited.mate';
import './shadow/shadow-open.mate';
import './shadow/shadow-none.mate';
import './shadow/shadow-closed.mate';

document.querySelector('#closed').onCount = value => {
  document.querySelector('#closed-result').textContent = String(value);
};
