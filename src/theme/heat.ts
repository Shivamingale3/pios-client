const COOL = [255, 230, 218] as const;
const HOT = [255, 106, 60] as const;
/** °C: from here on it gets warmer in colour, and here it can't get any warmer. */
const FROM = 30;
const TO = 62;

/** From pale to red, as in the mock-up. Grey when it isn't known. */
export function heatColor(celsius: number | null): string {
  if (celsius === null) return '#c9d2d0';
  const share = Math.min(1, Math.max(0, (celsius - FROM) / (TO - FROM)));
  const [red, green, blue] = COOL.map((cool, index) => Math.round(cool + ((HOT[index] ?? cool) - cool) * share));
  return `rgb(${red}, ${green}, ${blue})`;
}
