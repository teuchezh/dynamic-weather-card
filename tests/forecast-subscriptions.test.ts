import { afterEach, beforeEach, expect, jest, test } from 'bun:test';
import { ForecastService } from '../src/components/forecast-service';
import type { ForecastEvent, HomeAssistant } from '../src/types';

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

const options = { daily: true, twiceDaily: true };

function weatherServer() {
  const calls: string[] = [];
  const connection = Object.assign(new EventTarget(), {
    available: false,
    async subscribeMessage(send: (event: ForecastEvent) => void, message: { forecast_type: ForecastEvent['type'] }) {
      const type = message.forecast_type;
      calls.push(type);
      if (type === 'twice_daily') throw { code: 'forecast_not_supported' };
      if (type === 'daily' && !connection.available) throw { code: 'invalid_entity_id' };
      send({ type, forecast: [{ datetime: new Date().toISOString(), temperature: 12 }] });
      return () => {};
    }
  });
  return { connection, calls, hass: { connection } as unknown as HomeAssistant };
}

test('only the missing forecast retries when the weather integration finishes loading', async () => {
  const { connection, calls, hass } = weatherServer();
  const service = new ForecastService(() => {});
  service.subscribe(hass, 'weather.home', options);
  await Promise.resolve();
  expect(service.getDailyData()).toEqual([]);
  connection.available = true;
  jest.advanceTimersByTime(10000);
  expect(service.getDailyData()[0]?.temperature).toBe(12);
  expect(calls).toEqual(['hourly', 'daily', 'twice_daily', 'daily']);
  service.unsubscribe();
});

test('a reconnect can recover even after the original subscriptions succeeded', async () => {
  const { connection, calls, hass } = weatherServer();
  const service = new ForecastService(() => {});
  connection.available = true;
  service.subscribe(hass, 'weather.home', options);
  await Promise.resolve();
  connection.available = false;
  connection.dispatchEvent(new Event('ready'));
  await Promise.resolve(); // finish dispatch before replacing the subscriptions
  await Promise.resolve(); // handle the rejection
  connection.available = true;
  jest.advanceTimersByTime(10000);
  expect(calls.filter(type => type === 'daily')).toHaveLength(3);
  expect(service.getDailyData()[0]?.temperature).toBe(12);
  service.unsubscribe();
});

test('removing a card cancels pending retries and reconnects', async () => {
  const { connection, calls, hass } = weatherServer();
  const service = new ForecastService(() => {});
  service.subscribe(hass, 'weather.home', options);
  await Promise.resolve();
  service.unsubscribe();
  connection.dispatchEvent(new Event('ready'));
  jest.advanceTimersByTime(60000);
  expect(calls).toEqual(['hourly', 'daily', 'twice_daily']);
});

test('a permanently missing entity stops retrying', async () => {
  const { calls, hass } = weatherServer();
  const service = new ForecastService(() => {});
  service.subscribe(hass, 'weather.missing', options);
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
    jest.advanceTimersByTime(120000);
  }
  expect(calls.filter(type => type === 'daily')).toHaveLength(7);
  service.unsubscribe();
});

test('a late rejection for the previous entity cannot schedule a retry', async () => {
  const { connection, calls, hass } = weatherServer();
  const service = new ForecastService(() => {});
  service.subscribe(hass, 'weather.old', options);
  connection.available = true;
  service.subscribe(hass, 'weather.new', options);
  await Promise.resolve();
  jest.advanceTimersByTime(10000);
  expect(calls.filter(type => type === 'daily')).toHaveLength(2);
  expect(service.getDailyData()[0]?.temperature).toBe(12);
  service.unsubscribe();
});
