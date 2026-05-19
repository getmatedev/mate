import { html, LitElement } from 'lit';

class XToggle extends LitElement {
    static get properties() {
        return {
            toggle: { type: Object, attribute: false },

        };
    }

    constructor() {
        super();
        this.toggle = false

    }

    connectedCallback() {
        super.connectedCallback();
        
    }

    updated(changedProperties) {
       
    }

    

    render() {
        return html`
            <div><button @click=${() => this.toggle = !this.toggle}>Change toggle</button>${this.toggle ? html`<p>toggle is true 1</p><p>toggle is true 2</p><p>toggle is false 1</p><p>toggle is false 2</p>` : null}</div>
        `;
    }
}

customElements.define('x-toggle', XToggle);
          