import { LitElement, css, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { computeByCategory } from '../data/packing-data.js';
import {
  DEFAULT_TRIP_CONFIG,
  TripConfig,
  calculateTripDays,
  decodeTripConfig,
  encodeTripConfig,
} from '../utils/url-state.js';
import './trip-config-form.js';
import './packing-list.js';
import './toast-banner.js';
import type { CustomPackingItem } from './packing-list.js';

const PACKED_STORAGE_KEY = 'valigiami:packed';
const CUSTOM_STORAGE_KEY = 'valigiami:custom-items';

@customElement('valigiami-app')
export class ValigiamiApp extends LitElement {
  static override styles = css`
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: var(--color-surface, #ffffff);
      border-bottom: 1px solid var(--color-border, #e2e8f0);
    }

    .toolbar {
      max-width: 1120px;
      margin: 0 auto;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--color-text, #0f172a);
    }

    .brand-icon {
      width: 32px;
      height: 32px;
      flex-shrink: 0;
    }

    .brand-text {
      display: flex;
      flex-direction: column;
    }

    .brand-name {
      font-size: 1.15rem;
      font-weight: 800;
      letter-spacing: -0.02em;
      line-height: 1.1;
    }

    .brand-tagline {
      font-size: 0.72rem;
      color: var(--color-text-subtle, #64748b);
    }

    .toolbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .share-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 14px;
      border: none;
      border-radius: var(--radius-pill, 999px);
      background: var(--color-primary, #0f766e);
      color: var(--color-primary-on, #ffffff);
      font-family: inherit;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 140ms ease, transform 100ms ease;
    }

    .share-btn:hover {
      background: var(--color-primary-hover, #115e59);
    }

    .share-btn:active {
      transform: scale(0.97);
    }

    .share-btn svg {
      width: 16px;
      height: 16px;
    }

    main {
      flex: 1;
      width: 100%;
      max-width: 1120px;
      margin: 0 auto;
      padding: 24px 20px 48px;
      display: grid;
      grid-template-columns: minmax(320px, 410px) minmax(0, 1fr);
      gap: 24px;
      align-items: start;
    }

    .config-col {
      position: sticky;
      top: 76px;
      min-width: 0;
    }

    .list-col {
      min-width: 0;
    }

    @media (max-width: 860px) {
      main {
        grid-template-columns: minmax(0, 1fr);
        padding: 16px 14px 40px;
        gap: 18px;
      }

      .config-col {
        position: static;
      }
    }

    @media print {
      header,
      .config-col {
        display: none;
      }

      main {
        display: block;
        max-width: none;
        padding: 0;
      }
    }
  `;

  @state()
  private config: TripConfig = { ...DEFAULT_TRIP_CONFIG };

  @state()
  private packedIds = new Set<string>();

  @state()
  private customItems: CustomPackingItem[] = [];

  @state()
  private toastMessage = '';

  @state()
  private toastOpen = false;

  private toastTimer?: number;

  private readonly onHashChange = (): void => {
    this.config = decodeTripConfig(window.location.hash);
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.config = decodeTripConfig(window.location.hash);
    this.loadLocalState();
    window.addEventListener('hashchange', this.onHashChange);
  }

  override disconnectedCallback(): void {
    window.removeEventListener('hashchange', this.onHashChange);
    if (this.toastTimer !== undefined) {
      window.clearTimeout(this.toastTimer);
    }
    super.disconnectedCallback();
  }

  private loadLocalState(): void {
    try {
      const savedPacked = localStorage.getItem(PACKED_STORAGE_KEY);
      if (savedPacked) {
        const parsed = JSON.parse(savedPacked);
        if (Array.isArray(parsed)) {
          this.packedIds = new Set(
            parsed.filter((v): v is string => typeof v === 'string'),
          );
        }
      }
      const savedCustom = localStorage.getItem(CUSTOM_STORAGE_KEY);
      if (savedCustom) {
        const parsed = JSON.parse(savedCustom);
        if (Array.isArray(parsed)) {
          this.customItems = parsed.filter(
            (item): item is CustomPackingItem =>
              typeof item === 'object' &&
              item !== null &&
              typeof item.id === 'string' &&
              typeof item.name === 'string' &&
              typeof item.quantity === 'number',
          );
        }
      }
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  }

  private persistPacked(): void {
    try {
      localStorage.setItem(
        PACKED_STORAGE_KEY,
        JSON.stringify(Array.from(this.packedIds)),
      );
    } catch {
      // Ignore storage errors
    }
  }

  private persistCustomItems(): void {
    try {
      localStorage.setItem(
        CUSTOM_STORAGE_KEY,
        JSON.stringify(this.customItems),
      );
    } catch {
      // Ignore storage errors
    }
  }

  private syncHash(config: TripConfig): void {
    const encoded = encodeTripConfig(config);
    const nextHash = `#${encoded}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }

  private handleConfigChange(event: CustomEvent<{ config: TripConfig }>): void {
    this.config = event.detail.config;
    this.syncHash(this.config);
  }

  private handleTogglePacked(event: CustomEvent<{ id: string }>): void {
    const next = new Set(this.packedIds);
    if (next.has(event.detail.id)) {
      next.delete(event.detail.id);
    } else {
      next.add(event.detail.id);
    }
    this.packedIds = next;
    this.persistPacked();
  }

  private handleResetPacked(): void {
    this.packedIds = new Set();
    this.persistPacked();
  }

  private handleAddCustomItem(
    event: CustomEvent<{ name: string; quantity: number }>,
  ): void {
    const { name, quantity } = event.detail;
    const id = `custom::${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    this.customItems = [...this.customItems, { id, name, quantity }];
    this.persistCustomItems();
  }

  private handleRemoveCustomItem(event: CustomEvent<{ id: string }>): void {
    const id = event.detail.id;
    this.customItems = this.customItems.filter((item) => item.id !== id);
    if (this.packedIds.has(id)) {
      const next = new Set(this.packedIds);
      next.delete(id);
      this.packedIds = next;
      this.persistPacked();
    }
    this.persistCustomItems();
  }

  private async handleShare(): Promise<void> {
    this.syncHash(this.config);
    const url = window.location.href;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        copied = document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }

    this.showToast(
      copied ? 'Copied to clipboard!' : 'Share link ready in address bar',
    );
  }

  private showToast(message: string): void {
    this.toastMessage = message;
    this.toastOpen = true;
    if (this.toastTimer !== undefined) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastOpen = false;
    }, 2500);
  }

  override render() {
    const days = calculateTripDays(this.config.startDate, this.config.endDate);
    const canShare = days > 0;
    const categories = canShare
      ? computeByCategory(
          this.config.temperature,
          this.config.rain,
          this.config.clothesStyle,
          days,
          new Set(this.config.modifiers),
        )
      : [];

    return html`
      <header>
        <div class="toolbar">
          <div class="brand">
            <svg
              class="brand-icon"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <rect width="64" height="64" rx="16" fill="#0f766e" />
              <path
                d="M24 19v-3a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v3"
                stroke="#f0fdfa"
                stroke-width="3.5"
                stroke-linecap="round"
              />
              <rect
                x="14"
                y="19"
                width="36"
                height="31"
                rx="6"
                fill="#f0fdfa"
              />
              <path d="M24 19v31M40 19v31" stroke="#0f766e" stroke-width="3" />
              <circle cx="21" cy="53" r="2.5" fill="#99f6e4" />
              <circle cx="43" cy="53" r="2.5" fill="#99f6e4" />
            </svg>
            <div class="brand-text">
              <span class="brand-name">ValigiaMi</span>
              <span class="brand-tagline">Smart travel packing list</span>
            </div>
          </div>

          <div class="toolbar-actions">
            ${canShare
              ? html`
                  <button
                    type="button"
                    class="share-btn"
                    title="Copy shareable link to this packing list"
                    @click=${this.handleShare}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
                    </svg>
                    <span>Share luggage</span>
                  </button>
                `
              : null}
          </div>
        </div>
      </header>

      <main>
        <div class="config-col">
          <trip-config-form
            .config=${this.config}
            .days=${days}
            @config-change=${this.handleConfigChange}
          ></trip-config-form>
        </div>

        <div class="list-col">
          <packing-list
            .categories=${categories}
            .days=${days}
            .packedIds=${this.packedIds}
            .customItems=${this.customItems}
            @toggle-packed=${this.handleTogglePacked}
            @reset-packed=${this.handleResetPacked}
            @add-custom-item=${this.handleAddCustomItem}
            @remove-custom-item=${this.handleRemoveCustomItem}
          ></packing-list>
        </div>
      </main>

      <toast-banner
        .message=${this.toastMessage}
        .open=${this.toastOpen}
        @dismiss=${() => {
          this.toastOpen = false;
        }}
      ></toast-banner>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'valigiami-app': ValigiamiApp;
  }
}
