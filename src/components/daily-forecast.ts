import { LitElement, html, TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { getWeatherConditionIcon } from '../icons/svg-icons.js';
import { formatForecastDay, setupHorizontalScroll } from '../utils.js';
import { i18n } from '../internationalization/index.js';
import { forecastStyles } from './forecast-styles.js';
import { renderForecastWind, type ForecastWindOptions } from './forecast-wind-row.js';
import { dailyTemperatures, dailyTemperatureScale } from '../daily-temperature.js';
import { temperatureColor } from '../temperature-color.js';
import { formatDailyPrecipitation } from '../forecast-precipitation.js';
import { applyUserStyles } from '../user-styles.js';
import type { DailyForecastLabel, WeatherForecast } from '../types.js';

function temperatureLabel(value: number | null): string {
  return value !== null ? `${value}°` : '—';
}

function isToday(datetime: string): boolean {
  const date = new Date(datetime);
  return date.toDateString() === new Date().toDateString();
}

export class DailyForecast extends LitElement {
  @property({ type: Array }) forecast: WeatherForecast[] = [];
  // Custom section title: null = default (translated), '' = hidden
  @property({ type: String }) forecastTitle: string | null = null;
  @property({ type: String }) lang: string = 'en';
  // Weekday heading style for each day
  @property({ attribute: false }) labelFormat: DailyForecastLabel = 'full';
  // Wind row under each item (null = off)
  @property({ attribute: false }) wind: ForecastWindOptions | null = null;
  // The card's `styles` option, added to this part's own styles
  @property({ attribute: false }) userStyles: string | null = null;
  // Temperature range bars: each day's low..high on a scale shared by all shown days
  @property({ type: Boolean }) showBars = false;
  // Current temperature, marked on today's bar
  @property({ type: Number }) currentTemperature: number | null = null;
  @property({ type: String }) temperatureUnit: string = '°C';
  // Unit of the forecast's precipitation (mm or in). Empty when the entity doesn't report one.
  @property({ type: String }) precipitationUnit: string | null = null;

  static styles = forecastStyles;

  private _cleanup: (() => void) | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    this.updateComplete.then(() => {
      this._cleanup = setupHorizontalScroll(this.shadowRoot, '.forecast-scroll');
    });
  }

  updated(changedProperties: Map<string, unknown>): void {
    super.updated(changedProperties);
    if (changedProperties.has('userStyles')) applyUserStyles(this.shadowRoot, this.userStyles);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._cleanup?.();
    this._cleanup = null;
  }

  private getPrecipitationProbability(item: WeatherForecast): number | null {
    const probability = item.precipitation_probability;
    return probability != null && probability > 0 ? Math.round(probability) : null;
  }

  // Chance of precipitation, and the day's rainfall next to it when the amount is above zero
  private renderPrecipitation(item: WeatherForecast): TemplateResult | string {
    const probability = this.getPrecipitationProbability(item);
    const amount = formatDailyPrecipitation(item.precipitation, this.precipitationUnit);
    if (probability === null && amount === null) return '';
    return html`
      <div class="forecast-precipitation">
        ${probability !== null ? `${probability}%` : ''}
        ${amount !== null ? html`<span class="forecast-precip-amount">${amount}</span>` : ''}
      </div>
    `;
  }

  private renderBarItem(item: WeatherForecast, scale: { min: number; max: number } | null): TemplateResult {
    const { high, low } = dailyTemperatures(item);
    let fill: TemplateResult | string = '';
    let marker: TemplateResult | string = '';

    if (scale) {
      const range = Math.max(1, scale.max - scale.min);
      if (high !== null && low !== null) {
        // Distance from the top/bottom of the track, in %
        const top = ((scale.max - high) / range) * 100;
        const bottom = ((low - scale.min) / range) * 100;
        const style = `top: ${top}%; bottom: ${bottom}%; background: linear-gradient(to top, ${temperatureColor(low, this.temperatureUnit)}, ${temperatureColor(high, this.temperatureUnit)});`;
        fill = html`<div class="temp-bar-fill" style="${style}"></div>`;
      }

      if (this.currentTemperature != null && Number.isFinite(this.currentTemperature) && isToday(item.datetime)) {
        const current = Math.max(scale.min, Math.min(scale.max, this.currentTemperature));
        marker = html`<div class="temp-bar-now" style="bottom: ${((current - scale.min) / range) * 100}%"></div>`;
      }
    }

    return html`
      <div class="forecast-item">
        <div class="forecast-time">${formatForecastDay(item.datetime, this.lang, this.labelFormat)}</div>
        <div class="forecast-icon">${getWeatherConditionIcon(item.condition || 'sunny')}</div>
        <div class="forecast-temp">${temperatureLabel(high)}</div>
        <div class="temp-bar">
          ${fill}
          ${marker}
        </div>
        <div class="forecast-temp forecast-temp-low-bar">${temperatureLabel(low)}</div>
        ${renderForecastWind(item, this.wind)}
        ${this.renderPrecipitation(item)}
      </div>
    `;
  }

  private renderItem(item: WeatherForecast): TemplateResult {
    const { high, low } = dailyTemperatures(item);

    return html`
      <div class="forecast-item">
        <div class="forecast-time">${formatForecastDay(item.datetime, this.lang, this.labelFormat)}</div>
        <div class="forecast-icon">${getWeatherConditionIcon(item.condition || 'sunny')}</div>
        <div class="forecast-temp">
          ${temperatureLabel(high)}${low !== null ? html`<span class="forecast-temp-low">${low}°</span>` : ''}
        </div>
        ${renderForecastWind(item, this.wind)}
        ${this.renderPrecipitation(item)}
      </div>
    `;
  }

  private renderItems(): TemplateResult[] {
    if (!this.showBars) return this.forecast.map(item => this.renderItem(item));

    const current = this.forecast.some(item => isToday(item.datetime)) ? this.currentTemperature : null;
    const scale = dailyTemperatureScale(this.forecast, current);
    return this.forecast.map(item => this.renderBarItem(item, scale));
  }

  render(): TemplateResult {
    if (this.forecast.length === 0) return html``;

    return html`
      <div class="forecast-container">
        ${this.forecastTitle !== '' ? html`<div class="forecast-title">${this.forecastTitle ?? i18n.t('daily_forecast_title')}</div>` : ''}
        <div class="forecast-scroll">
          ${this.renderItems()}
        </div>
      </div>
    `;
  }
}

customElements.define('daily-forecast', DailyForecast);
