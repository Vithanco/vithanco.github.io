// <compendium-converter> takes an export, by click or drop, and offers the VGL.
// The page's own text colour and `--accent` give it its look, in light and dark.

import { compendiumToVGL } from './compendium2vgl.js';

const TEMPLATE = `
<style>
  :host { display: block; }
  .frame { padding: 1.5em 0; } /* inside, where the page's own styles do not reach */
  [hidden] { display: none !important; }
  label { display: block; padding: 2.2em 1em; text-align: center; cursor: pointer; border-radius: 8px;
    border: 2px dashed color-mix(in srgb, currentColor 35%, transparent); }
  label:hover, label.over, label:focus-within { border-color: var(--accent, #ea580c); }
  input { position: absolute; width: 1px; height: 1px; opacity: 0; }
  strong { display: block; margin-bottom: .3em; }
  .error { margin: 1em 0; padding: .6em .8em; border-left: 4px solid #d03048; }
  .done { margin-top: 1em; }
  button { font: inherit; padding: .5em 1.1em; margin: 0 .5em .5em 0; cursor: pointer; border-radius: 6px;
    border: 1px solid var(--accent, #ea580c); background: transparent; color: inherit; }
  button.main { background: #c2410c; border-color: #c2410c; color: #fff; }
  textarea { box-sizing: border-box; width: 100%; height: 20em; padding: .8em; resize: vertical; white-space: pre; tab-size: 4;
    font: 13px/1.5 ui-monospace, Menlo, Consolas, monospace; color: inherit; border-radius: 6px;
    background: color-mix(in srgb, currentColor 5%, transparent); border: 1px solid color-mix(in srgb, currentColor 25%, transparent); }
  li { margin: .3em 0; overflow-wrap: anywhere; }
</style>
<div class="frame">
<label><strong>Drop the .xml file from Compendium here</strong><span>or click to choose it</span>
  <input type="file" accept=".xml,text/xml,application/xml"></label>
<p class="error" role="alert" hidden></p>
<div class="done" hidden>
  <p class="summary" role="status"></p>
  <button class="main save">Save VGL</button><button class="copy">Copy</button>
  <textarea readonly spellcheck="false" aria-label="The VGL"></textarea>
  <details class="changed"><summary></summary><ul></ul></details>
</div>
</div>`;

class CompendiumConverter extends HTMLElement {
  #root = this.attachShadow({ mode: 'open' });
  #name = '';
  #latest = 0;

  connectedCallback() {
    if (this.#root.firstChild) return;
    this.#root.innerHTML = TEMPLATE;
    const input = this.#find('input');
    input.addEventListener('change', () => {
      this.#convert(input.files[0]);
      input.value = ''; // so that choosing the same file again converts it again
    });
    const label = this.#find('label');
    for (const type of ['dragenter', 'dragover', 'dragleave', 'drop']) {
      label.addEventListener(type, (event) => {
        event.preventDefault();
        label.classList.toggle('over', type === 'dragenter' || type === 'dragover');
        if (type === 'drop') this.#convert(event.dataTransfer.files[0]);
      });
    }
    this.#find('.save').addEventListener('click', () => this.#save());
    this.#find('.copy').addEventListener('click', () => this.#copy());
  }

  #find(selector) {
    return this.#root.querySelector(selector);
  }

  async #convert(file) {
    if (!file) return;
    const turn = ++this.#latest;
    this.#find('.error').hidden = true;
    this.#find('.done').hidden = true;
    this.#name = file.name.replace(/\.[^.]*$/, '');
    try {
      const result = await compendiumToVGL(new Uint8Array(await file.arrayBuffer()), this.#name);
      if (turn === this.#latest) this.#show(file.name, result);
    } catch (error) {
      if (turn !== this.#latest) return;
      const failed = error instanceof WebAssembly.RuntimeError;
      this.#find('.error').textContent = failed ? 'The converter crashed on this file.' : error.message;
      this.#find('.error').hidden = false;
    }
  }

  #show(name, { vgl, notes }) {
    this.#find('.summary').textContent = `${name} is converted.`;
    this.#find('textarea').value = vgl;
    this.#find('.copy').textContent = 'Copy';
    this.#find('.changed').hidden = notes.length === 0;
    this.#find('.changed summary').textContent = `What had to change (${notes.length})`;
    this.#find('.changed ul').replaceChildren(
      ...notes.map((note) => Object.assign(document.createElement('li'), { textContent: note })));
    this.#find('.done').hidden = false;
  }

  #save() {
    const url = URL.createObjectURL(new Blob([this.#find('textarea').value], { type: 'text/plain' }));
    Object.assign(document.createElement('a'), { href: url, download: `${this.#name}.vgl` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  async #copy() {
    const text = this.#find('textarea');
    try {
      await navigator.clipboard.writeText(text.value);
      this.#find('.copy').textContent = 'Copied';
    } catch {
      text.select(); // for the user to copy
    }
  }
}

customElements.define('compendium-converter', CompendiumConverter);
