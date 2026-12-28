import { LitElement, css, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { ComputedCategory, ComputedItem } from '../data/packing-data.js';

export interface CustomPackingItem {
  id: string;
  name: string;
  quantity: number;
}

@customElement('packing-list')
export class PackingList extends LitElement {
  static override styles = css`
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    :host {
      display: block;
      min-width: 0;
    }

    .card {
      background: var(--color-surface, #ffffff);
      border: 1px solid var(--color-border, #e2e8f0);
      border-radius: var(--radius-lg, 16px);
      padding: 22px;
      box-shadow: var(--shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.06));
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 56px 24px;
      gap: 12px;
      color: var(--color-text-muted, #475569);
    }

    .empty-icon {
      width: 64px;
      height: 64px;
      color: var(--color-primary, #0f766e);
      opacity: 0.85;
    }

    .empty-state h2 {
      margin: 0;
      font-size: 1.2rem;
      color: var(--color-text, #0f172a);
    }

    .empty-state p {
      margin: 0;
      max-width: 360px;
      font-size: 0.925rem;
      line-height: 1.5;
    }

    .list-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
    }

    .list-title-group {
      display: flex;
      align-items: baseline;
      gap: 10px;
    }

    .list-title {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--color-text, #0f172a);
    }

    .packed-summary {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--color-primary-text, #115e59);
    }

    .list-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .action-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 11px;
      border-radius: var(--radius-sm, 8px);
      border: 1px solid var(--color-border-strong, #cbd5e1);
      background: var(--color-surface, #ffffff);
      color: var(--color-text-muted, #475569);
      font-family: inherit;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      transition: border-color 140ms ease, color 140ms ease, background 140ms ease;
    }

    .action-btn:hover {
      border-color: var(--color-primary, #0f766e);
      color: var(--color-text, #0f172a);
      background: var(--color-surface-subtle, #f8fafc);
    }

    .action-btn[aria-pressed='true'] {
      background: var(--color-primary-tint, #f0fdfa);
      border-color: var(--color-primary, #0f766e);
      color: var(--color-primary-text, #115e59);
    }

    .progress-track {
      width: 100%;
      height: 8px;
      border-radius: var(--radius-pill, 999px);
      background: var(--color-border, #e2e8f0);
      overflow: hidden;
      margin-bottom: 16px;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(
        90deg,
        var(--color-primary, #0f766e),
        var(--color-success, #059669)
      );
      border-radius: var(--radius-pill, 999px);
      transition: width 220ms ease;
    }

    .note {
      font-size: 0.825rem;
      line-height: 1.45;
      color: var(--color-text-muted, #475569);
      background: var(--color-surface-subtle, #f8fafc);
      border: 1px solid var(--color-border, #e2e8f0);
      border-left: 3px solid var(--color-primary, #0f766e);
      border-radius: var(--radius-sm, 8px);
      padding: 10px 12px;
      margin: 0 0 18px 0;
    }

    .categories {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .category {
      border: 1px solid var(--color-border, #e2e8f0);
      border-radius: var(--radius-md, 12px);
      overflow: hidden;
    }

    .category-header {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 11px 14px;
      border: none;
      background: var(--color-surface-subtle, #f8fafc);
      color: var(--color-text, #0f172a);
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 700;
      cursor: pointer;
      text-align: left;
    }

    .category-header:hover {
      background: var(--color-surface-hover, #f1f5f9);
    }

    .category-header-left {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .chevron {
      width: 16px;
      height: 16px;
      color: var(--color-text-subtle, #64748b);
      transition: transform 160ms ease;
    }

    .chevron.collapsed {
      transform: rotate(-90deg);
    }

    .category-count {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--color-text-subtle, #64748b);
      background: var(--color-surface, #ffffff);
      border: 1px solid var(--color-border, #e2e8f0);
      padding: 2px 8px;
      border-radius: var(--radius-pill, 999px);
    }

    .category-count.complete {
      color: var(--color-success-text, #059669);
      border-color: var(--color-success-border, #a7f3d0);
      background: var(--color-success-soft, #ecfdf5);
    }

    .item-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .item-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      border-top: 1px solid var(--color-border, #e2e8f0);
      transition: background-color 120ms ease;
    }

    .item-row:hover {
      background: var(--color-surface-subtle, #f8fafc);
    }

    .item-row.packed {
      background: var(--color-surface-packed, #fafbfc);
    }

    .item-label {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
      min-width: 0;
      cursor: pointer;
      user-select: none;
    }

    .item-checkbox {
      width: 18px;
      height: 18px;
      accent-color: var(--color-primary, #0f766e);
      cursor: pointer;
      flex-shrink: 0;
      margin: 0;
    }

    .item-name {
      font-size: 0.925rem;
      color: var(--color-text, #0f172a);
      overflow-wrap: anywhere;
    }

    .item-row.packed .item-name {
      text-decoration: line-through;
      color: var(--color-text-subtle, #64748b);
    }

    .item-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .qty-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 30px;
      padding: 2px 8px;
      border-radius: var(--radius-pill, 999px);
      background: var(--color-primary-tint, #f0fdfa);
      border: 1px solid var(--color-primary-border, #99f6e4);
      color: var(--color-primary-text, #115e59);
      font-size: 0.8rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .qty-badge.reminder {
      background: var(--color-surface-subtle, #f8fafc);
      border-color: var(--color-border, #e2e8f0);
      color: var(--color-text-subtle, #64748b);
      font-weight: 600;
    }

    .remove-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 26px;
      height: 26px;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: var(--color-text-subtle, #64748b);
      cursor: pointer;
    }

    .remove-btn:hover {
      background: var(--color-danger-soft, #fef2f2);
      color: var(--color-danger, #dc2626);
    }

    .custom-form {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px solid var(--color-border, #e2e8f0);
    }

    .custom-name {
      flex: 1 1 180px;
      min-width: 0;
      padding: 9px 12px;
      border: 1px solid var(--color-border-strong, #cbd5e1);
      border-radius: var(--radius-sm, 8px);
      background: var(--color-input-bg, var(--color-surface, #ffffff));
      font-family: inherit;
      font-size: 0.875rem;
      color: var(--color-text, #0f172a);
    }

    .custom-name::placeholder {
      color: var(--color-text-subtle, #64748b);
    }

    .custom-qty {
      width: 68px;
      padding: 9px 8px;
      border: 1px solid var(--color-border-strong, #cbd5e1);
      border-radius: var(--radius-sm, 8px);
      background: var(--color-input-bg, var(--color-surface, #ffffff));
      font-family: inherit;
      font-size: 0.875rem;
      text-align: center;
      color: var(--color-text, #0f172a);
    }

    .custom-name:focus,
    .custom-qty:focus {
      outline: none;
      border-color: var(--color-primary, #0f766e);
      box-shadow: 0 0 0 3px var(--color-focus-ring, rgba(15, 118, 110, 0.14));
    }

    .add-btn {
      padding: 9px 14px;
      border: none;
      border-radius: var(--radius-sm, 8px);
      background: var(--color-primary, #0f766e);
      color: var(--color-primary-on, #ffffff);
      font-family: inherit;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 140ms ease;
    }

    .add-btn:hover {
      background: var(--color-primary-hover, #115e59);
    }

    .all-packed-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      border-radius: var(--radius-md, 12px);
      background: var(--color-success-soft, #ecfdf5);
      border: 1px solid var(--color-success-border, #a7f3d0);
      color: var(--color-success-text, #065f46);
      font-size: 0.9rem;
      font-weight: 600;
      margin-bottom: 16px;
    }

    @media print {
      .card {
        border: none;
        box-shadow: none;
        padding: 0;
      }

      .list-actions,
      .custom-form,
      .remove-btn,
      .progress-track {
        display: none;
      }

      .category {
        break-inside: avoid;
      }
    }
  `;

  @property({ attribute: false })
  categories: readonly ComputedCategory[] = [];

  @property({ type: Number })
  days = -1;

  @property({ attribute: false })
  packedIds: ReadonlySet<string> = new Set();

  @property({ attribute: false })
  customItems: readonly CustomPackingItem[] = [];

  @state()
  private hidePacked = false;

  @state()
  private collapsedCategories = new Set<string>();

  @state()
  private newItemName = '';

  @state()
  private newItemQty = 1;

  private toggleItem(id: string): void {
    this.dispatchEvent(
      new CustomEvent<{ id: string }>('toggle-packed', {
        detail: { id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private resetPacked(): void {
    this.dispatchEvent(
      new CustomEvent('reset-packed', {
        bubbles: true,
        composed: true,
      }),
    );
  }

  private removeCustomItem(id: string): void {
    this.dispatchEvent(
      new CustomEvent<{ id: string }>('remove-custom-item', {
        detail: { id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private handleAddCustom(event: Event): void {
    event.preventDefault();
    const name = this.newItemName.trim();
    if (!name) {
      return;
    }
    const quantity = Math.max(1, Math.min(99, Math.round(this.newItemQty || 1)));
    this.dispatchEvent(
      new CustomEvent<{ name: string; quantity: number }>('add-custom-item', {
        detail: { name, quantity },
        bubbles: true,
        composed: true,
      }),
    );
    this.newItemName = '';
    this.newItemQty = 1;
  }

  private toggleCategoryCollapse(name: string): void {
    const next = new Set(this.collapsedCategories);
    if (next.has(name)) {
      next.delete(name);
    } else {
      next.add(name);
    }
    this.collapsedCategories = next;
  }

  private printList(): void {
    window.print();
  }

  private getAllCategories(): ComputedCategory[] {
    const list: ComputedCategory[] = [...this.categories];
    if (this.customItems.length > 0) {
      list.push({
        name: 'Custom items',
        items: this.customItems.map(
          (item): ComputedItem => ({
            id: item.id,
            name: item.name,
            category: 'Custom items',
            quantity: item.quantity,
            rawQuantity: item.quantity,
            isReminder: false,
          }),
        ),
      });
    }
    return list;
  }

  override render() {
    if (this.days <= 0) {
      return html`
        <section class="card empty-state" aria-label="Packing list">
          <svg
            class="empty-icon"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M23 19v-3.5A4.5 4.5 0 0 1 27.5 11h9A4.5 4.5 0 0 1 41 15.5V19"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
            />
            <rect
              x="12"
              y="19"
              width="40"
              height="33"
              rx="6"
              stroke="currentColor"
              stroke-width="3"
            />
            <path
              d="M23 19v33M41 19v33"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-dasharray="4 4"
            />
          </svg>
          <h2>Ready to pack?</h2>
          <p>
            Choose your travel dates, weather, and trip activities to generate a
            tailored packing list.
          </p>
        </section>
      `;
    }

    const allCategories = this.getAllCategories();
    const allItems = allCategories.flatMap((c) => c.items);
    const totalCount = allItems.length;
    const packedCount = allItems.filter((item) =>
      this.packedIds.has(item.id),
    ).length;
    const progressPct =
      totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

    return html`
      <section class="card" aria-label="Packing list">
        <div class="list-header">
          <div class="list-title-group">
            <h2 class="list-title">Your Packing List</h2>
            <span class="packed-summary">
              ${packedCount} / ${totalCount} packed
            </span>
          </div>

          <div class="list-actions">
            <button
              type="button"
              class="action-btn"
              aria-pressed=${this.hidePacked ? 'true' : 'false'}
              @click=${() => {
                this.hidePacked = !this.hidePacked;
              }}
            >
              ${this.hidePacked ? 'Show packed' : 'Hide packed'}
            </button>
            ${packedCount > 0
              ? html`
                  <button
                    type="button"
                    class="action-btn"
                    @click=${this.resetPacked}
                  >
                    Uncheck all
                  </button>
                `
              : null}
            <button
              type="button"
              class="action-btn"
              @click=${this.printList}
            >
              Print
            </button>
          </div>
        </div>

        <div
          class="progress-track"
          role="progressbar"
          aria-label="Packing progress"
          aria-valuenow=${progressPct}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div class="progress-fill" style="width: ${progressPct}%"></div>
        </div>

        ${totalCount > 0 && packedCount === totalCount
          ? html`
              <div class="all-packed-banner" role="status">
                <span>All ${totalCount} items packed — have a great trip!</span>
              </div>
            `
          : null}

        <p class="note">
          Note: some items are listed as 1, but it's intended to just be a
          reminder to bring enough (e.g. contact lenses might be monthly or
          daily, and we don't know that).
        </p>

        <div class="categories">
          ${allCategories.map((category) => {
            const catPacked = category.items.filter((i) =>
              this.packedIds.has(i.id),
            ).length;
            const visibleItems = this.hidePacked
              ? category.items.filter((i) => !this.packedIds.has(i.id))
              : category.items;

            if (this.hidePacked && visibleItems.length === 0) {
              return null;
            }

            const isCollapsed = this.collapsedCategories.has(category.name);
            const isComplete = catPacked === category.items.length;
            const isCustom = category.name === 'Custom items';

            return html`
              <div class="category">
                <button
                  type="button"
                  class="category-header"
                  aria-expanded=${isCollapsed ? 'false' : 'true'}
                  @click=${() => this.toggleCategoryCollapse(category.name)}
                >
                  <span class="category-header-left">
                    <svg
                      class="chevron ${isCollapsed ? 'collapsed' : ''}"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 6l4 4 4-4"
                        stroke="currentColor"
                        stroke-width="1.8"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                    <span>${category.name}</span>
                  </span>
                  <span class="category-count ${isComplete ? 'complete' : ''}">
                    ${catPacked}/${category.items.length}
                  </span>
                </button>

                ${isCollapsed
                  ? null
                  : html`
                      <ul class="item-list">
                        ${visibleItems.map((item) => {
                          const isPacked = this.packedIds.has(item.id);
                          return html`
                            <li class="item-row ${isPacked ? 'packed' : ''}">
                              <label class="item-label">
                                <input
                                  type="checkbox"
                                  class="item-checkbox"
                                  .checked=${isPacked}
                                  @change=${() => this.toggleItem(item.id)}
                                />
                                <span class="item-name">${item.name}</span>
                              </label>
                              <div class="item-right">
                                <span
                                  class="qty-badge ${item.isReminder
                                    ? 'reminder'
                                    : ''}"
                                  title=${item.isReminder
                                    ? 'Reminder to bring enough'
                                    : `Suggested quantity: ${item.quantity}`}
                                >
                                  ${item.quantity}
                                </span>
                                ${isCustom
                                  ? html`
                                      <button
                                        type="button"
                                        class="remove-btn"
                                        aria-label="Remove ${item.name}"
                                        @click=${() =>
                                          this.removeCustomItem(item.id)}
                                      >
                                        ×
                                      </button>
                                    `
                                  : null}
                              </div>
                            </li>
                          `;
                        })}
                      </ul>
                    `}
              </div>
            `;
          })}
        </div>

        <form class="custom-form" @submit=${this.handleAddCustom}>
          <input
            type="text"
            class="custom-name"
            placeholder="Add a custom item (e.g. Camera, Travel pillow)..."
            aria-label="Custom item name"
            .value=${this.newItemName}
            @input=${(e: Event) => {
              this.newItemName = (e.target as HTMLInputElement).value;
            }}
          />
          <input
            type="number"
            class="custom-qty"
            min="1"
            max="99"
            aria-label="Custom item quantity"
            .value=${String(this.newItemQty)}
            @input=${(e: Event) => {
              this.newItemQty = Number((e.target as HTMLInputElement).value);
            }}
          />
          <button type="submit" class="add-btn">Add item</button>
        </form>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'packing-list': PackingList;
  }
}
