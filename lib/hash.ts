export function hashString(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function pick<T>(seed: string, salt: string, values: readonly T[]): T {
  if (values.length === 0) {
    throw new Error(`No values to pick for ${salt}`);
  }
  return values[hashString(`${salt}:${seed}`) % values.length];
}
