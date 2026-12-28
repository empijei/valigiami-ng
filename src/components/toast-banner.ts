import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('toast-banner')
export class ToastBanner extends LitElement {
  static override styles = css`
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    :host {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%);
      z-index: 1000;
      pointer-events: none;
    }

    .toast {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 16px;
      border-radius: var(--radius-md, 12px);
      border: 1px solid var(--color-toast-border, transparent);
      background: var(--color-toast-bg, #0f172a);
      color: var(--color-toast-text, #ffffff);
      font-size: 0.875rem;
      font-weight: 500;
      box-shadow: var(--shadow-lg, 0 12px 32px rgba(15, 23, 42, 0.14));
      opacity: 0;
      transform: translateY(12px);
      transition: opacity 180ms ease, transform 180ms ease;
      pointer-events: none;
    }

    .toast.open {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .dismiss {
      border: none;
      background: transparent;
      color: var(--color-toast-action, #5eead4);
      font-family: inherit;
      font-size: 0.825rem;
      font-weight: 700;
      cursor: pointer;
      padding: 2px 4px;
    }

    .dismiss:hover {
      text-decoration: underline;
    }
  `;

  @property({ type: String })
  message = '';

  @property({ type: Boolean })
  open = false;

  private dismiss(): void {
    this.dispatchEvent(
      new CustomEvent('dismiss', {
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    return html`
      <div
        class="toast ${this.open ? 'open' : ''}"
        role="status"
        aria-live="polite"
      >
        <span>${this.message}</span>
        ${this.open
          ? html`
              <button
                type="button"
                class="dismiss"
                @click=${this.dismiss}
              >
                Dismiss
              </button>
            `
          : null}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'toast-banner': ToastBanner;
  }
}
