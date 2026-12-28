import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import {
  CLOTHES_STYLE_OPTIONS,
  ClothesStyle,
  MODIFIER_GROUPS,
  TEMPERATURE_OPTIONS,
  Temperature,
} from '../data/packing-data.js';
import {
  DEFAULT_TRIP_CONFIG,
  TripConfig,
  addDaysToDateString,
  formatLocalDate,
} from '../utils/url-state.js';
import './chips-select.js';

const QUICK_DURATIONS = [
  { label: 'Weekend (2d)', days: 2 },
  { label: '5 days', days: 5 },
  { label: '1 week', days: 7 },
  { label: '2 weeks', days: 14 },
] as const;

@customElement('trip-config-form')
export class TripConfigForm extends LitElement {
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
      display: flex;
      flex-direction: column;
      gap: 22px;
    }

    .card-header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--color-border, #e2e8f0);
    }

    .card-title {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--color-text, #0f172a);
    }

    .duration-pill {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-primary-text, #115e59);
      background: var(--color-primary-soft, #ccfbf1);
      padding: 3px 10px;
      border-radius: var(--radius-pill, 999px);
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .field-label {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--color-text, #0f172a);
    }

    .field-sub {
      font-size: 0.8rem;
      color: var(--color-text-subtle, #64748b);
    }

    .date-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .date-input-wrap {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }

    .date-input-wrap label {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--color-text-subtle, #64748b);
    }

    input[type='date'] {
      width: 100%;
      min-width: 0;
      max-width: 100%;
      padding: 8px 8px;
      border: 1px solid var(--color-border-strong, #cbd5e1);
      border-radius: var(--radius-sm, 8px);
      background: var(--color-input-bg, var(--color-surface, #ffffff));
      color: var(--color-text, #0f172a);
      font-family: inherit;
      font-size: 0.85rem;
      transition: border-color 140ms ease, box-shadow 140ms ease;
    }

    input[type='date']:focus {
      outline: none;
      border-color: var(--color-primary, #0f766e);
      box-shadow: 0 0 0 3px var(--color-focus-ring, rgba(15, 118, 110, 0.14));
    }

    .quick-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 2px;
    }

    .quick-btn {
      padding: 4px 10px;
      border-radius: var(--radius-pill, 999px);
      border: 1px dashed var(--color-border-strong, #cbd5e1);
      background: var(--color-surface-subtle, #f8fafc);
      color: var(--color-text-muted, #475569);
      font-family: inherit;
      font-size: 0.75rem;
      font-weight: 500;
      cursor: pointer;
      transition: border-color 140ms ease, color 140ms ease, background 140ms ease;
    }

    .quick-btn:hover {
      border-style: solid;
      border-color: var(--color-primary, #0f766e);
      color: var(--color-primary-text, #115e59);
      background: var(--color-primary-tint, #f0fdfa);
    }

    .validation-msg {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--color-danger, #dc2626);
      background: var(--color-danger-soft, #fef2f2);
      border-radius: var(--radius-sm, 8px);
      padding: 7px 10px;
    }

    .segmented {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
    }

    .segmented.three {
      grid-template-columns: repeat(3, 1fr);
    }

    .seg-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      padding: 9px 10px;
      border-radius: var(--radius-sm, 8px);
      border: 1px solid var(--color-border-strong, #cbd5e1);
      background: var(--color-surface, #ffffff);
      color: var(--color-text-muted, #475569);
      font-family: inherit;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition:
        background-color 140ms ease,
        border-color 140ms ease,
        color 140ms ease;
      text-align: center;
    }

    .seg-btn:hover {
      border-color: var(--color-primary, #0f766e);
      color: var(--color-text, #0f172a);
    }

    .seg-btn:focus-visible {
      outline: 2px solid var(--color-primary, #0f766e);
      outline-offset: 2px;
    }

    .seg-btn[aria-pressed='true'] {
      background: var(--color-primary, #0f766e);
      border-color: var(--color-primary, #0f766e);
      color: var(--color-primary-on, #ffffff);
    }

    .seg-hint {
      font-size: 0.7rem;
      font-weight: 400;
      opacity: 0.85;
    }

    .switch-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 11px 14px;
      border-radius: var(--radius-md, 12px);
      border: 1px solid var(--color-border, #e2e8f0);
      background: var(--color-surface-subtle, #f8fafc);
      cursor: pointer;
      user-select: none;
    }

    .switch-label-group {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--color-text, #0f172a);
    }

    .weather-icon {
      width: 20px;
      height: 20px;
      color: var(--color-primary, #0f766e);
      flex-shrink: 0;
    }

    .switch-btn {
      position: relative;
      width: 44px;
      height: 24px;
      padding: 0;
      border: none;
      border-radius: var(--radius-pill, 999px);
      background: var(--color-border-strong, #cbd5e1);
      cursor: pointer;
      transition: background-color 160ms ease;
      flex-shrink: 0;
    }

    .switch-btn:focus-visible {
      outline: 2px solid var(--color-primary, #0f766e);
      outline-offset: 2px;
    }

    .switch-btn[aria-checked='true'] {
      background: var(--color-primary, #0f766e);
    }

    .switch-thumb {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #ffffff;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.25);
      transition: transform 160ms ease;
    }

    .switch-btn[aria-checked='true'] .switch-thumb {
      transform: translateX(20px);
    }

    @media (max-width: 520px) {
      .date-grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `;

  @property({ attribute: false })
  config: TripConfig = { ...DEFAULT_TRIP_CONFIG };

  @property({ type: Number })
  days = -1;

  private emitChange(patch: Partial<TripConfig>): void {
    const next: TripConfig = { ...this.config, ...patch };
    this.dispatchEvent(
      new CustomEvent<{ config: TripConfig }>('config-change', {
        detail: { config: next },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onTemperatureSelect(temperature: Temperature): void {
    this.emitChange({ temperature });
  }

  private onClothesStyleSelect(clothesStyle: ClothesStyle): void {
    this.emitChange({ clothesStyle });
  }

  private onRainToggle(): void {
    this.emitChange({ rain: !this.config.rain });
  }

  private onStartDateChange(event: Event): void {
    const startDate = (event.target as HTMLInputElement).value;
    this.emitChange({ startDate });
  }

  private onEndDateChange(event: Event): void {
    const endDate = (event.target as HTMLInputElement).value;
    this.emitChange({ endDate });
  }

  private applyQuickDuration(days: number): void {
    const startDate = this.config.startDate || formatLocalDate(new Date());
    const endDate = addDaysToDateString(startDate, days);
    this.emitChange({ startDate, endDate });
  }

  private onModifiersChange(event: CustomEvent<{ value: string[] }>): void {
    this.emitChange({ modifiers: event.detail.value });
  }

  override render() {
    const hasBothDates = Boolean(this.config.startDate && this.config.endDate);
    const invalidRange = hasBothDates && this.days <= 0;

    return html`
      <section class="card" aria-label="Trip configuration">
        <div class="card-header">
          <h2 class="card-title">Trip Details</h2>
          ${this.days > 0
            ? html`<span class="duration-pill">
                ${this.days} ${this.days === 1 ? 'day' : 'days'}
              </span>`
            : null}
        </div>

        <div class="field">
          <span class="field-label">Travel dates</span>
          <div class="date-grid">
            <div class="date-input-wrap">
              <label for="trip-start">Departure</label>
              <input
                id="trip-start"
                type="date"
                .value=${this.config.startDate}
                @change=${this.onStartDateChange}
              />
            </div>
            <div class="date-input-wrap">
              <label for="trip-end">Return</label>
              <input
                id="trip-end"
                type="date"
                .value=${this.config.endDate}
                .min=${this.config.startDate}
                @change=${this.onEndDateChange}
              />
            </div>
          </div>

          <div class="quick-row" aria-label="Quick trip length presets">
            ${QUICK_DURATIONS.map(
              (preset) => html`
                <button
                  type="button"
                  class="quick-btn"
                  @click=${() => this.applyQuickDuration(preset.days)}
                >
                  ${preset.label}
                </button>
              `,
            )}
          </div>

          ${invalidRange
            ? html`<div class="validation-msg" role="alert">
                Return date must be after departure date.
              </div>`
            : !hasBothDates
              ? html`<span class="field-sub">
                  Pick departure and return dates (or a quick duration) to build
                  your list.
                </span>`
              : null}
        </div>

        <div class="field">
          <span class="field-label">Expected temperature</span>
          <div
            class="segmented"
            role="group"
            aria-label="Expected temperature"
          >
            ${TEMPERATURE_OPTIONS.map(
              (opt) => html`
                <button
                  type="button"
                  class="seg-btn"
                  aria-pressed=${this.config.temperature === opt.value
                    ? 'true'
                    : 'false'}
                  @click=${() => this.onTemperatureSelect(opt.value)}
                >
                  <span>${opt.label}</span>
                  <span class="seg-hint">${opt.hint}</span>
                </button>
              `,
            )}
          </div>
        </div>

        <div class="field">
          <div class="switch-row" @click=${this.onRainToggle}>
            <span class="switch-label-group">
              ${this.config.rain
                ? html`
                    <svg
                      class="weather-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" />
                      <path d="M8 19v2M12 17v4M16 19v2" />
                    </svg>
                  `
                : html`
                    <svg
                      class="weather-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="4" />
                      <path
                        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
                      />
                    </svg>
                  `}
              <span>
                ${this.config.rain ? 'Rain expected' : 'No rain expected'}
              </span>
            </span>
            <button
              type="button"
              role="switch"
              class="switch-btn"
              aria-label="Rain expected"
              aria-checked=${this.config.rain ? 'true' : 'false'}
              @click=${(e: Event) => {
                e.stopPropagation();
                this.onRainToggle();
              }}
            >
              <span class="switch-thumb"></span>
            </button>
          </div>
        </div>

        <div class="field">
          <span class="field-label">Clothes style</span>
          <div
            class="segmented three"
            role="group"
            aria-label="Clothes style"
          >
            ${CLOTHES_STYLE_OPTIONS.map(
              (opt) => html`
                <button
                  type="button"
                  class="seg-btn"
                  aria-pressed=${this.config.clothesStyle === opt.value
                    ? 'true'
                    : 'false'}
                  @click=${() => this.onClothesStyleSelect(opt.value)}
                >
                  ${opt.label}
                </button>
              `,
            )}
          </div>
        </div>

        <div class="field">
          <span class="field-label">Activities &amp; travel style</span>
          <chips-select
            .groups=${MODIFIER_GROUPS}
            .selected=${this.config.modifiers}
            @selection-change=${this.onModifiersChange}
          ></chips-select>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'trip-config-form': TripConfigForm;
  }
}
