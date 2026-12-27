import type { WeatherForecast } from './types.js';

function rounded(value: number | null | undefined): number | null {
  return value != null && Number.isFinite(value) ? Math.round(value) : null;
}

export function dailyTemperatures(item: WeatherForecast): { high: number | null; low: number | null } {
  return {
    high: rounded(item.temperature ?? item.temp ?? item.native_temperature),
    low: rounded(item.templow ?? item.native_templow)
  };
}

// A single reported high or low still contributes to the scale shared by all days.
export function dailyTemperatureScale(forecast: WeatherForecast[], current: number | null): { min: number; max: number } | null {
  const values: number[] = [];
  for (const item of forecast) {
    const { high, low } = dailyTemperatures(item);
    if (high !== null) values.push(high);
    if (low !== null) values.push(low);
  }
  const now = rounded(current);
  if (now !== null) values.push(now);
  if (values.length === 0) return null;
  return { min: Math.min(...values), max: Math.max(...values) };
}
