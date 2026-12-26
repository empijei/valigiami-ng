import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { ModifierGroup } from '../data/packing-data.js';

function formatOptionLabel(option: string): string {
  return option.charAt(0).toUpperCase() + option.slice(1);
}

@customElement('chips-select')
export class ChipsSelect extends LitElement {
  static override styles = css`
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    :host {
      display: block;
    }

    .groups {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .group-label {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-text-subtle, #64748b);
      margin-bottom: 6px;
    }

    .chip-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: var(--radius-pill, 999px);
      border: 1px solid var(--color-border-strong, #cbd5e1);
      background: var(--color-surface, #ffffff);
      color: var(--color-text-muted, #475569);
      font-family: inherit;
      font-size: 0.875rem;
      font-weight: 500;
      line-height: 1.2;
      cursor: pointer;
      transition:
        background-color 140ms ease,
        border-color 140ms ease,
        color 140ms ease,
        transform 100ms ease;
      user-select: none;
    }

    .chip:hover {
      border-color: var(--color-primary, #0f766e);
      color: var(--color-text, #0f172a);
      background: var(--color-surface-subtle, #f8fafc);
    }

    .chip:active {
      transform: scale(0.97);
    }

    .chip:focus-visible {
      outline: 2px solid var(--color-primary, #0f766e);
      outline-offset: 2px;
    }

    .chip[aria-pressed='true'] {
      background: var(--color-primary-tint, #f0fdfa);
      border-color: var(--color-primary, #0f766e);
      color: var(--color-primary-hover, #115e59);
    }

    .check-icon {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
    }
  `;

  @property({ attribute: false })
  options: readonly string[] = [];

  @property({ attribute: false })
  groups: readonly ModifierGroup[] = [];

  @property({ attribute: false })
  selected: readonly string[] = [];

  private toggleOption(option: string): void {
    const next = new Set(this.selected);
    if (next.has(option)) {
      next.delete(option);
    } else {
      next.add(option);
    }
    this.dispatchEvent(
      new CustomEvent<{ value: string[] }>('selection-change', {
        detail: { value: Array.from(next) },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private renderChip(option: string) {
    const isSelected = this.selected.includes(option);
    return html`
      <button
        type="button"
        class="chip"
        aria-pressed=${isSelected ? 'true' : 'false'}
        @click=${() => this.toggleOption(option)}
      >
        ${isSelected
          ? html`
              <svg
                class="check-icon"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.2 8.4 6.4 11.6 12.8 4.8"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            `
          : null}
        <span>${formatOptionLabel(option)}</span>
      </button>
    `;
  }

  override render() {
    if (this.groups.length > 0) {
      return html`
        <div class="groups" role="group" aria-label="Trip modifiers">
          ${this.groups.map(
            (group) => html`
              <div>
                <div class="group-label">${group.label}</div>
                <div class="chip-list">
                  ${group.options.map((option) => this.renderChip(option))}
                </div>
              </div>
            `,
          )}
        </div>
      `;
    }

    return html`
      <div class="chip-list" role="group" aria-label="Trip modifiers">
        ${this.options.map((option) => this.renderChip(option))}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'chips-select': ChipsSelect;
  }
}
