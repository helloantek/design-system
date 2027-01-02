/** The stories' pretend microphone: level `n` of someone talking, syllables swelling and fading in phrases with a short pause. */
export function sampleVoice(n: number): number {
  const at = n % 32;
  if (at >= 28) return 0;
  const phrase = 0.5 + 0.5 * Math.sin((Math.PI * at) / 28);
  const syllable = 0.35 + 0.65 * Math.abs(Math.sin(n * 0.55));
  return Math.max(0.25, Math.min(1, phrase * syllable + 0.1 * Math.sin(n * 2.3)));
}
