import ms from 'ms';

export function parseDurationToMs(duration: string) {
  const result = ms(duration as ms.StringValue);
  if (typeof result !== 'number') throw new Error(`Sai định dạng: ${duration}`);
  return result;
}
