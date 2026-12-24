import { toggleReaction } from '@helloantek/ds-core';
import { RiChat3Line, RiHeart3Fill, RiHeart3Line, RiRepeat2Line } from '@remixicon/react';
import { useState } from 'react';
import { Avatar } from '../Avatar';
import { ReactionBar, type Reaction } from './ReactionBar';

// Figma's Reaction Bar sample (6757:12888): the reactions under Lena's post. One component drives every state, so
// the stories, the visual check and the Angular build show the same bar.

const reactions = (counts: [number, number, number]): Reaction[] => [
  { id: 'like', label: 'Like', icon: <RiHeart3Line />, pressedIcon: <RiHeart3Fill />, count: counts[0] },
  { id: 'comment', label: 'Comment', icon: <RiChat3Line />, count: counts[1] },
  { id: 'repost', label: 'Repost', icon: <RiRepeat2Line />, count: counts[2] },
];

export interface PostReactionsProps {
  /** Figma's state: nothing chosen yet, liked, or the compact bar of a dense feed. */
  start?: 'default' | 'liked' | 'compact';
}

/** The bar of every state; pressing a reaction gives it or takes it back. */
export function PostReactions({ start = 'default' }: PostReactionsProps) {
  const [list, setList] = useState(() => {
    const base = reactions(start === 'compact' ? [1200, 86, 14] : [24, 8, 3]);
    return start === 'liked' ? toggleReaction(base, 'like') : base;
  });
  return <ReactionBar reactions={list} onToggle={(id) => setList(toggleReaction(list, id))} onShare={() => undefined} compact={start === 'compact'} />;
}

/** Figma's "In a post": the bar at the bottom of a post card, liked. */
export function ReactionPost() {
  return (
    <article className="ds-reaction-bar__post">
      <div className="ds-reaction-bar__author">
        <Avatar size="sm" initials="LK" aria-hidden />
        <div className="ds-reaction-bar__byline">
          <span className="ds-reaction-bar__name">Lena Kowal</span>
          <span className="ds-reaction-bar__time">2 h ago</span>
        </div>
      </div>
      <p className="ds-reaction-bar__text">We moved the design review to Thursdays. Same time, same room – bring the prototypes you want feedback on.</p>
      <PostReactions start="liked" />
    </article>
  );
}
