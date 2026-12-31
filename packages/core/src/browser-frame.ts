// Browser Frame (Sort UI 2.0 Patterns, stage 12): the parts both adapters need. Who drives the page, what the address
// bar badge says, and where the agent pointer sits over what it clicks.

/** Who has the page: the agent drives it (`live`), it loads, you took over (`paused`), or it did not load. */
export type BrowserFrameStatus = 'live' | 'loading' | 'paused' | 'failed';

/** The address bar's badge: Live while the agent has the page, You once you took over, none when it failed. */
export function browserFrameBadge(status: BrowserFrameStatus): 'live' | 'you' | null {
  if (status === 'live' || status === 'loading') return 'live';
  return status === 'paused' ? 'you' : null;
}

/** Whether the page takes no input: while the agent drives it or it loads, only Take over works. */
export const browserFrameInert = (status: BrowserFrameStatus) => status === 'live' || status === 'loading';

export interface FrameRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Where the agent pointer goes, relative to the page: its tip a little up and left of the target's centre (Figma: 8 px
 * left, 6 px up), kept inside the page so its tag shows (the tag is `tag` wide and tall, below and right of the tip).
 */
export function pointerAt(page: FrameRect, target: FrameRect, tag = { width: 64, height: 40 }): { x: number; y: number } {
  const x = target.left - page.left + target.width / 2 - 8;
  const y = target.top - page.top + target.height / 2 - 6;
  const clamp = (v: number, max: number) => Math.round(Math.min(Math.max(v, 0), Math.max(max, 0)));
  return { x: clamp(x, page.width - tag.width), y: clamp(y, page.height - tag.height) };
}
