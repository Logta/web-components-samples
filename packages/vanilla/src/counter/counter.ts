import styles from './counter.css?inline';

class MyCounter extends HTMLElement {
  private _count: number = 0;
  declare shadowRoot: ShadowRoot;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // 付け直しで重複しないよう、接続時ではなく生成時に1回だけ登録（イベント委譲）
    this.shadowRoot.addEventListener('click', this.handleClick.bind(this));
  }

  static get observedAttributes(): string[] {
    return ['count'];
  }

  connectedCallback(): void {
    this.render();
  }

  private handleClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (target.classList.contains('increment')) {
      this.count++;
    } else if (target.classList.contains('decrement')) {
      this.count--;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (name === 'count' && oldValue !== newValue) {
      this._count = parseInt(newValue || '0', 10) || 0;
      this.render();
    }
  }

  get count(): number {
    return this._count;
  }

  set count(value: number) {
    this._count = value;
    this.setAttribute('count', value.toString());
    this.render();
  }

  render(): void {
    this.shadowRoot.innerHTML = `
      <style>${styles}</style>
      <div class="counter">
        <div class="label">Vanilla JS Counter:</div>
        <button class="decrement">-</button>
        <span class="count">${this._count}</span>
        <button class="increment">+</button>
      </div>
    `;
  }
}

customElements.define('my-counter', MyCounter);

export default MyCounter;
