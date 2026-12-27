import { describe, expect, test } from 'bun:test';
import { dailyTemperatures, dailyTemperatureScale } from '../src/daily-temperature';

const datetime = new Date(2026, 11, 5, 20, 30).toISOString();

describe('daily temperatures', () => {
  test('keeps the overnight low when Environment Canada stops sending a high', () => {
    const today = { datetime, temperature: null, templow: 4 };
    expect(dailyTemperatures(today)).toEqual({ high: null, low: 4 });
    expect(dailyTemperatureScale([today, { datetime, temperature: 9, templow: 6 }], null))
      .toEqual({ min: 4, max: 9 });
  });

  test('keeps real zeroes and never substitutes the high for a missing low', () => {
    const day = { datetime, temperature: 0, temp: 7, templow: null };
    expect(dailyTemperatures(day)).toEqual({ high: 0, low: null });
    expect(dailyTemperatures({ datetime, templow: 0 })).toEqual({ high: null, low: 0 });
    expect(dailyTemperatureScale([day, { datetime, templow: -4 }], null)).toEqual({ min: -4, max: 0 });
  });

  test('rounds alternate provider fields and includes the current reading in the scale', () => {
    const day = { datetime, temperature: null, native_temperature: 6.8, native_templow: 3.2 };
    expect(dailyTemperatures(day)).toEqual({ high: 7, low: 3 });
    expect(dailyTemperatureScale([day], 0)).toEqual({ min: 0, max: 7 });
  });

  test('returns no scale when all readings are missing', () => {
    expect(dailyTemperatureScale([{ datetime }, { datetime, temperature: null, templow: null }], null)).toBeNull();
  });
});
