import type { WindUnitSetting } from './utils';

export type ClockSize = 'small' | 'medium' | 'large';
export type ClockWeight = 'thin' | 'regular' | 'bold';
/** Daily forecast day heading: weekday+month+day, weekday+day, or weekday only */
export type DailyForecastLabel = 'full' | 'day' | 'weekday';

/**
 * Type definitions for Home Assistant and Weather Card
 */

import type { SupportedLanguage } from './internationalization/locales.generated';

// Home Assistant Entity State
export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: WeatherEntityAttributes;
  last_changed: string;
  last_updated: string;
  context: {
    id: string;
    parent_id?: string;
    user_id?: string;
  };
}

// Weather Entity Attributes
export interface WeatherEntityAttributes {
  temperature?: number;
  temperature_unit?: string;
  humidity?: number;
  pressure?: number;
  pressure_unit?: string;
  // Forecast precipitation is reported in this unit (mm or in)
  precipitation_unit?: string;
  uv_index?: number;
  dew_point?: number;
  wind_speed?: number;
  wind_speed_unit?: string;
  wind_bearing?: number;
  wind_gust_speed?: number;
  wind_gust?: number;
  visibility?: number;
  forecast?: WeatherForecast[];
  forecast_hourly?: WeatherForecast[];
  attribution?: string;
  friendly_name?: string;
  condition?: string;
  apparent_temperature?: number;
  wind_direction?: string;
  // Additional attributes for minimum temperature
  templow?: number;
  temperature_low?: number;
  temp_low?: number;
  min_temp?: number;
  yandex_pogoda_minimal_forecast_temperature?: number;
  // Sun data
  next_rising?: string;
  next_setting?: string;
  // Index signature for dynamic attributes
  [key: string]: unknown;
}

// Weather Forecast
export interface WeatherForecast {
  datetime: string;
  temperature?: number;
  templow?: number;
  native_templow?: number;
  condition?: string;
  precipitation?: number;
  precipitation_probability?: number;
  wind_speed?: number;
  wind_gust_speed?: number;
  wind_bearing?: number;
  // Text forecast for the period (e.g. the US National Weather Service)
  detailed_description?: string;
  // Alternative temperature property names from various providers
  temp?: number;
  native_temperature?: number;
}

// Forecast Event from subscription
export interface ForecastEvent {
  type: 'hourly' | 'daily' | 'twice_daily';
  forecast: WeatherForecast[];
}

// Home Assistant Interface
export interface HomeAssistant {
  states: { [entity_id: string]: HassEntity };
  language: string;
  locale: {
    language: string;
    number_format: string;
    time_format: string;
  };
  themes: Record<string, unknown>;
  selectedTheme: Record<string, unknown> | null;
  config: {
    latitude: number;
    longitude: number;
    elevation: number;
    unit_system: {
      length: string;
      mass: string;
      temperature: string;
      volume: string;
    };
    location_name: string;
    time_zone: string;
    version: string;
  };
  callService: (_domain: string, _service: string, _data?: Record<string, unknown>) => Promise<void>;
  callWS: (_msg: Record<string, unknown>) => Promise<unknown>;
  connection: {
    addEventListener?: (event: 'ready', listener: () => void) => void;
    removeEventListener?: (event: 'ready', listener: () => void) => void;
    subscribeMessage: <T>(
      callback: (event: T) => void,
      subscribeMessage: Record<string, unknown>,
      options?: { resubscribe: boolean }
    ) => Promise<() => void>;
  };
}

// Graphics style: modern (sky/clouds/particles) or classic (the original simple graphics)
export type VisualStyle = 'modern' | 'classic';

// Animation detail/performance level
export type AnimationQuality = 'high' | 'medium' | 'low';

// Weather Card Configuration
export interface WeatherCardConfig {
  type: string;
  entity: string;
  showFeelsLike?: boolean;
  showWind?: boolean;
  showWindGust?: boolean;
  showWindDirection?: boolean;
  showHumidity?: boolean;
  showPressure?: boolean;
  showUvIndex?: boolean;
  showDewPoint?: boolean;
  showMinTemp?: boolean;
  // Decimal places of the current temperature. 0 rounds to a whole degree.
  temperatureDecimals?: number;
  showPrecipitationOutlook?: boolean;
  showTemperatureBars?: boolean;
  showForecastWind?: boolean;
  showAurora?: boolean;
  showRaindrops?: boolean;
  showWindEffects?: boolean;
  showForecast?: boolean;
  showHourlyForecast?: boolean;
  showDailyForecast?: boolean;
  hourlyForecastHours?: number;
  hourlyForecastStep?: number;
  hourlyForecastChart?: boolean;
  showForecastDescription?: boolean;
  // Custom CSS for the card and all its parts
  styles?: string | null;
  dailyForecastDays?: number;
  dailyForecastLabel?: DailyForecastLabel;
  hourlyForecastTitle?: string | null;
  dailyForecastTitle?: string | null;
  showSunriseSunset?: boolean;
  showClock?: boolean;
  showClockSeconds?: boolean;
  showDate?: boolean;
  clockPosition?: 'top' | 'details';
  clockFormat?: '12h' | '24h';
  clockSize?: ClockSize;
  clockWeight?: ClockWeight;
  overlayOpacity?: number;
  cardOpacity?: number;
  textShadow?: number;
  language?: 'auto' | SupportedLanguage;
  height?: number | null;
  borderRadius?: number | null;
  sunPositionX?: number | null;
  sunPositionY?: number | null;
  textColor?: string | null;
  windSpeedUnit?: WindUnitSetting;
  showAnimations?: boolean;
  layout?: 'default' | 'minimal';
  visualStyle?: VisualStyle;
  animationQuality?: AnimationQuality;
  // 1 is the full animation. Lower (down to 0.25) draws fewer particles and calmer lightning.
  animationIntensity?: number;
  // 1 is today's pace. Lower (down to 0.25) slows motion. Lightning flash length stays.
  animationSpeed?: number;
  // 1 keeps today's flashes. Lower (down to 0.25) skips some without stretching them.
  lightningFrequency?: number;
  // 1 is today's bolt and white flash. Lower (down to 0.25) dims them.
  lightningBrightness?: number;
  // false removes flashes and bolts. Clouds and rain stay.
  showLightning?: boolean;
}

// Time of Day
export interface TimeOfDay {
  type: 'sunrise' | 'day' | 'sunset' | 'night';
  progress: number;
}

// Position
export interface Position {
  x: number;
  y: number;
}

// Fixed sun/moon position in percent of card width/height; null keeps the automatic position
export interface PositionOverride {
  x?: number | null;
  y?: number | null;
}

// RGB Color
export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

// Background Gradient
export interface BackgroundGradient {
  start: RGBColor;
  end: RGBColor;
}

// Sun/Moon Data
export interface SunMoonData {
  sunrise: Date | null;
  sunset: Date | null;
}

// Sun Data with hasSunData flag (used by components)
export interface SunData {
  sunrise: Date | null;
  sunset: Date | null;
  hasSunData: boolean;
}

// Weather Data (processed from entity)
export interface WeatherData {
  condition: string;
  temperature: number | null;
  apparentTemperature: number | null;
  humidity: number | null;
  windSpeed: number | null;
  windGust: number | null;
  windBearing: number | null;
  windDirection: string | null;
  pressure: number | null;
  pressureUnit: string | null;
  uvIndex: number | null;
  dewPoint: number | null;
  aqi: number | null;
  forecast: WeatherForecast[];
  friendlyName: string;
  templow: number | null;
  // Unit of windSpeed/windGust when they come from a sensor (null = weather entity's unit)
  windSpeedUnit: string | null;
  precipitation: number | null;
  precipitationUnit: string | null;
}

// Action Configuration
export interface ActionConfig {
  action: 'more-info' | 'toggle' | 'call-service' | 'navigate' | 'url' | 'none';
  entity?: string;
  service?: string;
  service_data?: Record<string, unknown>;
  navigation_path?: string;
  url_path?: string;
}

// Config Input (from user YAML)
export interface ConfigInput {
  type?: string;
  entity: string;
  name?: string;
  height?: number;
  show_feels_like?: boolean;
  show_wind?: boolean;
  show_wind_gust?: boolean;
  show_wind_direction?: boolean;
  show_humidity?: boolean;
  show_pressure?: boolean;
  show_uv_index?: boolean;
  show_dew_point?: boolean;
  show_min_temp?: boolean;
  // Decimal places of the current temperature. 0 rounds to a whole degree.
  temperature_decimals?: number;
  show_precipitation_outlook?: boolean;
  show_temperature_bars?: boolean;
  show_forecast_wind?: boolean;
  show_aurora?: boolean;
  show_raindrops?: boolean;
  show_wind_effects?: boolean;
  show_forecast?: boolean;
  show_hourly_forecast?: boolean;
  show_daily_forecast?: boolean;
  hourly_forecast_hours?: number;
  hourly_forecast_step?: number;
  hourly_forecast_chart?: boolean;
  show_forecast_description?: boolean;
  styles?: string;
  daily_forecast_days?: number;
  daily_forecast_label?: DailyForecastLabel;
  hourly_forecast_title?: string;
  daily_forecast_title?: string;
  show_sunrise_sunset?: boolean;
  show_clock?: boolean;
  show_clock_seconds?: boolean;
  show_date?: boolean;
  clock_position?: 'top' | 'details';
  clock_format?: '12h' | '24h';
  clock_size?: ClockSize;
  clock_weight?: ClockWeight;
  overlay_opacity?: number;
  card_opacity?: number;
  text_shadow?: number;
  border_radius?: number;
  sun_position_x?: number;
  sun_position_y?: number;
  text_color?: string;
  language?: 'auto' | SupportedLanguage;
  wind_speed_unit?: WindUnitSetting;
  show_animations?: boolean;
  layout?: 'default' | 'minimal';
  visual_style?: VisualStyle;
  animation_quality?: AnimationQuality;
  animation_intensity?: number;
  animation_speed?: number;
  lightning_frequency?: number;
  lightning_brightness?: number;
  show_lightning?: boolean;
  sunrise_entity?: string;
  sunset_entity?: string;
  templow_attribute?: string;
  temperature_entity?: string;
  feels_like_entity?: string;
  humidity_entity?: string;
  wind_speed_entity?: string;
  wind_gust_entity?: string;
  wind_bearing_entity?: string;
  precipitation_entity?: string;
  pressure_entity?: string;
  uv_index_entity?: string;
  dew_point_entity?: string;
  aqi_entity?: string;
  forecast_description_entity?: string;
  forecast_description_detail_entity?: string;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
  double_tap_action?: ActionConfig;
}

// Optional sensors that override values from the weather entity (e.g. a personal weather station)
export interface SensorEntities {
  temperature?: string | null;
  feelsLike?: string | null;
  humidity?: string | null;
  windSpeed?: string | null;
  windGust?: string | null;
  windBearing?: string | null;
  precipitation?: string | null;
  pressure?: string | null;
  uvIndex?: string | null;
  dewPoint?: string | null;
  aqi?: string | null;
  forecastDescription?: string | null;
  forecastDescriptionDetail?: string | null;
}

// Internal Card Configuration (normalized)
export interface WeatherCardConfigInternal extends WeatherCardConfig {
  name?: string;
  sunriseEntity?: string | null;
  sunsetEntity?: string | null;
  templowAttribute?: string | null;
  sensorEntities?: SensorEntities;
  tapAction?: ActionConfig;
  holdAction?: ActionConfig;
  doubleTapAction?: ActionConfig;
}

// Details Component Configuration
export interface DetailsConfig {
  showHumidity: boolean;
  showPressure: boolean;
  showUvIndex: boolean;
  showDewPoint: boolean;
  showWind: boolean;
  showWindGust: boolean;
  showWindDirection: boolean;
  showSunriseSunset: boolean;
  clockFormat: '12h' | '24h';
  windSpeedUnit: WindUnitSetting;
}

// Custom Card Registration
export interface CustomCardRegistration {
  type: string;
  name: string;
  description: string;
  preview: boolean;
  documentationURL: string;
}

declare global {
  interface Window {
    customCards?: CustomCardRegistration[];
  }
}
