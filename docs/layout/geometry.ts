export type Request = { shell: number; navigation: number; inspector: number };

export const presets: Record<string, Request> = {
  Default: { shell: 1440, navigation: 260, inspector: 360 },
  '12 → 6': { shell: 1315, navigation: 260, inspector: 360 },
  '6 + 6': { shell: 1440, navigation: 260, inspector: 520 },
  '4 → 6': { shell: 1440, navigation: 260, inspector: 480 },
  'Wide panels': { shell: 1440, navigation: 380, inspector: 560 },
  Thread: { shell: 1440, navigation: 380, inspector: 640 },
  Rail: { shell: 1039, navigation: 260, inspector: 360 },
  'Last docked': { shell: 828, navigation: 260, inspector: 360 },
  Overlay: { shell: 827, navigation: 260, inspector: 360 },
  Phone: { shell: 390, navigation: 260, inspector: 360 },
};

const rail = 48;
const minCenter = 420;
export const minPanel = 280;
export const maxPanel = 640;

export function resolve({ shell, navigation, inspector }: Request) {
  // Start from the user's preferences on every pass so growing the shell restores both panels.
  const limit = Math.min(maxPanel, shell - rail - minCenter);
  const left = shell - navigation - inspector < minCenter ? rail : navigation;
  const right = inspector <= limit ? inspector : 0;
  return { left, right, center: shell - left - right, limit };
}

export function grid(width: number, panel = false) {
  const count = panel ? (width >= 480 ? 6 : 4) : (width >= 696 ? 12 : 6);
  const pad = panel || width < minCenter ? 16 : 24;
  const track = (width - 2 * pad - 16 * (count - 1)) / count;
  return { count, pad, track };
}

// Captured shell allocations include insets that sit outside the colored surfaces.
export const screens = {
  analytics: 'Analytics · Revenue',
  'app-shell': 'App Shell · Inset',
  'agent-thread': 'Agent · Thread',
  'agent-chat-rail': 'AI Chat · Double Sidebar',
  'settings-general': 'Settings · General',
};
export type Screen = keyof typeof screens;
export function captures(screen: Screen) {
  if (screen === 'analytics') return ['1440', '901', '900', '500'];
  if (screen === 'settings-general') return ['1440', '500'];
  return ['1440', '500', '500left', '500right'];
}

export function reference(screen: Screen, capture: string) {
  const shell = Number.parseInt(capture);
  const narrow = shell <= 900;
  const inset = shell === 500 ? 6 : 8;
  const double = screen === 'agent-chat-rail';
  const side = narrow ? 0 : double ? 324 : 272;
  const slot = narrow ? 0 : screen === 'app-shell' ? 360 : screen.startsWith('agent') ? 420 : 0;
  const x = side || inset;
  const center = shell - x - (slot || inset);
  const left = capture.endsWith('left') ? (double ? 320 : 264) : side;
  const right = capture.endsWith('right') ? 360 : Math.max(0, slot - 12);
  return { shell, x, center, left, right, inset, edge: slot ? 8 : 0, height: screen === 'app-shell' ? 900 : 848 };
}
