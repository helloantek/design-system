// Prompt Playground: one try of a prompt with real values. The template's lines, the variables still empty and the
// stats of a run.

/** A piece of a template: words, or a {variable} by name. */
export type PromptPiece = string | { name: string };

/** The template line by line, each split into words and {variables}. */
export function promptLines(template: string): PromptPiece[][] {
  return template.split('\n').map((line) =>
    line
      .split(/(\{[^{}]+\})/)
      .filter((part) => part !== '')
      .map((part) => (/^\{[^{}]+\}$/.test(part) ? { name: part.slice(1, -1) } : part)),
  );
}

/** The variables without a value, in the template's order. */
export const promptMissing = (names: readonly string[], values: Readonly<Record<string, string>>) => names.filter((name) => (values[name] ?? '').trim() === '');

export type PromptRunStatus = 'thinking' | 'streaming' | 'done';

/** Tokens a second, rounded; undefined until both are known. */
export const tokensPerSecond = (tokens: number | undefined, seconds: number) => (tokens === undefined || seconds <= 0 ? undefined : Math.round(tokens / seconds));

/** What a run cost, with a third decimal under a cent: "$0.002", "$1.20". */
export const formatRunCost = (cost: number, currency = 'USD') => cost.toLocaleString('en-US', { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: cost < 0.01 ? 3 : 2 });
