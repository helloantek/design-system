import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsAvatar } from '../avatar/avatar';
import { DsButton } from '../button/button';
import { DsCard, DsCardAction, DsCardContent, DsCardHeader } from '../card/card';
import { DsIcon } from '../slots/slots';
import { remix } from '../fixtures';
import { riArrowLeftSLineIcon, riArrowRightSLineIcon } from '../internal/remix';
import { DsCarousel, DsCarouselSlide, type CarouselOrientation } from './carousel';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=329-2';

const meta = {
  title: 'Components/Carousel',
  decorators: [moduleMetadata({ imports: [DsCarousel, DsCarouselSlide, DsButton, DsIcon, DsCard, DsCardHeader, DsCardContent, DsCardAction, DsAvatar] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Carousel** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsCarousel>\` with the same markup and \`ds-carousel\` classes as the React Carousel. Its slides are elements marked \`*dsCarouselSlide\`, shown one at a time (or \`perView\`) and moved with Previous / Next, \`indicators\`, the arrow keys on the focused viewport or a swipe. \`orientation\` (\`horizontal\` · \`vertical\`, with \`slideSize\`), \`gap\`, \`controls\` (\`outside\` · \`overlay\` · \`none\` to drive it with \`[(index)]\` from elsewhere). A region with \`aria-roledescription="carousel"\`; each slide is a group named "n of total", and slides out of view leave the Tab order.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// React's inline styles, as the CSSOM serialises them.
const TEXT = 'font-family: var(--ds-font-sans); letter-spacing: -0.005em; margin: 0px;';
const width = (px: number) => `width: min(${px}px, -32px + 100vw);`;
const big = (svg: string, size = 32) => svg.replace('width="24" height="24"', `width="${size}" height="${size}"`);

// Figma's sample slides: fill-2, radius 16, the title and meta at the bottom.
const samples = [
  ['Token inspector', '6 participants'],
  ['Release checklist', '5 participants'],
  ['Adoption dashboard', '8 participants'],
];
const sampleSlides = `@for (s of samples; track s[0]) {<div *dsCarouselSlide style="display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; min-height: 192px; padding: 20px; border-radius: 16px; background: var(--ds-fill-2);"><p style="${TEXT} font-size: 14px; line-height: 20px; font-weight: 500; color: var(--ds-foreground);">{{ s[0] }}</p><p style="${TEXT} font-size: 12px; line-height: 16px; color: var(--ds-muted-foreground);">{{ s[1] }}</p></div>}`;

// Placeholder photos: soft greyscale gradients standing in for the demo's blurred picture.
// Grey, light, black and light: the overlay controls are dark on the first, second and fourth and white on the black one.
const photos = [
  'radial-gradient(120% 90% at 30% 40%, #8a8a8a, #1f1f1f 70%)',
  'radial-gradient(100% 80% at 70% 30%, #ffffff, #d4d4d4 75%)',
  'linear-gradient(135deg, #1c1c1c, #050505)',
  'radial-gradient(90% 90% at 50% 60%, #f5f5f5, #c8c8c8 70%)',
];
// A photo slide for overlay controls: the text at the top, the bottom left free for the controls. No data-tone: the
// carousel reads the gradient under each control.
const photoSlides = `@for (s of samples; track s[0]; let i = $index) {<div *dsCarouselSlide style="display: flex; flex-direction: column; gap: 4px; min-height: 192px; padding: 20px; border-radius: 20px;" [style.background]="photos[i]"><p style="${TEXT} font-size: 14px; line-height: 20px; font-weight: 500;" [style.color]="'var(--ds-alpha-' + (i % 2 === 1 ? 'black' : 'white') + '-90)'">{{ s[0] }}</p><p style="${TEXT} font-size: 12px; line-height: 16px;" [style.color]="'var(--ds-alpha-' + (i % 2 === 1 ? 'black' : 'white') + '-70)'">{{ s[1] }}</p></div>}`;

type PlaygroundArgs = { orientation: CarouselOrientation; perView: number; indicators: boolean; controls: 'outside' | 'overlay' | 'none' };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { orientation: 'horizontal', perView: 1, indicators: false, controls: 'outside' },
  argTypes: {
    orientation: { name: 'Orientation', control: 'inline-radio', options: ['horizontal', 'vertical'] },
    perView: { name: 'Slides in view', control: { type: 'range', min: 1, max: 2 } },
    indicators: { name: 'Indicators', control: 'boolean' },
    controls: { name: 'Controls', control: 'inline-radio', options: ['outside', 'overlay', 'none'] },
  },
  // Overlay controls cover the bottom of the slides, so with them the slides are photos with the text at the top.
  render: (args) => ({
    props: { ...args, samples, photos },
    template: `<div style="${width(448)}">
      <section dsCarousel aria-label="Projects" [orientation]="orientation" [perView]="perView" [indicators]="indicators" [controls]="controls" [slideSize]="orientation === 'vertical' ? 200 : undefined">
        @if (controls === 'overlay') {${photoSlides}} @else {${sampleSlides}}
      </section>
    </div>`,
  }),
};

const cities = [
  { name: 'Lisbon', meta: 'Portugal · 248 stays', hue: 'orange', icon: 'sun' },
  { name: 'Kyoto', meta: 'Japan · 186 stays', hue: 'fuchsia', icon: 'flower' },
  { name: 'Cape Town', meta: 'South Africa · 132 stays', hue: 'cyan', icon: 'landscape' },
];

/** Figma demo "Carousel": one destination at a time between Previous and Next. */
export const Demo: StoryObj = {
  render: () => ({
    props: { cities },
    template: `<div style="${width(448)}">
      <section dsCarousel aria-label="Destinations">
        @for (c of cities; track c.name) {
          <div *dsCarouselSlide style="display: flex; flex-direction: column; justify-content: space-between; min-height: 192px; padding: 20px; border-radius: 16px;" [style.background]="'var(--ds-palette-' + c.hue + '-tint)'" [style.color]="'var(--ds-palette-' + c.hue + '-text)'">
            <span style="display: flex;" [style.color]="'var(--ds-palette-' + c.hue + '-solid)'" aria-hidden="true">
              @switch (c.icon) {
                @case ('sun') {${big(remix('sun'))}}
                @case ('flower') {${big(remix('flower'))}}
                @default {${big(remix('landscape'))}}
              }
            </span>
            <div style="display: grid; gap: 4px;">
              <h3 style="${TEXT} font-size: 20px; line-height: 28px; font-weight: 600;">{{ c.name }}</h3>
              <p style="${TEXT} font-size: 14px; line-height: 20px;">{{ c.meta }}</p>
            </div>
          </div>
        }
      </section>
    </div>`,
  }),
};

/** Figma demo "Image Carousel": photos with the controls and a dot pill over them, and actions at the top. */
export const ImageCarousel: StoryObj = {
  render: () => ({
    props: { photos },
    template: `<div style="${width(384)} position: relative; border-radius: 20px; overflow: hidden;">
      <section dsCarousel aria-label="Photos" controls="overlay" indicators [gap]="0">
        @for (background of photos; track $index; let i = $index) {
          <div *dsCarouselSlide role="img" [attr.aria-label]="'Photo ' + (i + 1)" style="height: 256px;" [style.background]="background">
            <div style="height: 100%; background: linear-gradient(rgba(0, 0, 0, 0.3), transparent 25%, transparent 75%, rgba(0, 0, 0, 0.3));"></div>
          </div>
        }
      </section>
      <div style="position: absolute; top: 12px; left: 12px; right: 12px; display: flex; justify-content: space-between; pointer-events: none;">
        <button type="button" class="ds-carousel__control" aria-label="Download" style="pointer-events: auto;">${remix('download', 'aria-hidden="true"')}</button>
        <button type="button" class="ds-carousel__control" aria-label="More" style="pointer-events: auto;">${remix('more2Fill', 'aria-hidden="true"')}</button>
      </div>
    </div>`,
  }),
};

// Pictures as <img>, drawn as SVG data URLs: a night sky, snow, and a dusk with a light top and a dark bottom.
const svg = (body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="768" height="512">${body}</svg>`)}`;
const pictures = [
  { alt: 'Night sky over a dark hill', src: svg('<rect width="768" height="512" fill="#0f172a"/><circle cx="560" cy="120" r="48" fill="#e2e8f0"/><path d="M0 420 Q 300 300 768 400 V512 H0Z" fill="#020617"/>') },
  { alt: 'Snowy field under a pale sky', src: svg('<rect width="768" height="512" fill="#f1f5f9"/><path d="M0 330 Q 380 260 768 340 V512 H0Z" fill="#ffffff"/><circle cx="180" cy="110" r="40" fill="#fde68a"/>') },
  { alt: 'Dusk: a bright sky over a dark shore', src: svg('<rect width="768" height="300" fill="#fed7aa"/><rect y="300" width="768" height="212" fill="#1c1917"/>') },
  { alt: 'Fog over grey rocks', src: svg('<rect width="768" height="512" fill="#9ca3af"/><path d="M0 380 Q 260 320 768 390 V512 H0Z" fill="#6b7280"/>') },
];

/** Overlay controls that adapt: each button and the dot pill read what lies under them (here the pixels of an <img>): white with a black arrow on near-black pictures, dark with a white arrow on grey and light ones. */
export const AdaptiveControls: StoryObj = {
  render: () => ({
    props: { pictures },
    template: `<div style="${width(384)} border-radius: 20px; overflow: hidden;">
      <section dsCarousel aria-label="Pictures" controls="overlay" indicators [gap]="0">
        @for (p of pictures; track p.alt) {
          <div *dsCarouselSlide><img [src]="p.src" [alt]="p.alt" style="display: block; width: 100%; height: 256px; object-fit: cover;" /></div>
        }
      </section>
    </div>`,
  }),
};

const albums = [
  { title: 'Blue Hour', artist: 'Nora Vale', hue: 'blue' },
  { title: 'Paper Lanterns', artist: 'The Kites', hue: 'orange' },
  { title: 'Slow Tide', artist: 'Mika Sol', hue: 'green' },
  { title: 'Night Drive', artist: 'Aurel', hue: 'fuchsia' },
  { title: 'Lowlight', artist: 'Juniper Lane', hue: 'cyan' },
];

/** Figma demo "Multiple items": three albums in view, stepping one at a time. */
export const MultipleItems: StoryObj = {
  render: () => ({
    props: { albums },
    template: `<div style="${width(448)}">
      <section dsCarousel aria-label="New albums" [perView]="3" [gap]="8">
        @for (a of albums; track a.title) {
          <div *dsCarouselSlide style="display: grid; gap: 8px;">
            <div style="display: flex; align-items: center; justify-content: center; aspect-ratio: 1; border-radius: 12px;" [style.background]="'var(--ds-palette-' + a.hue + '-tint)'" [style.color]="'var(--ds-palette-' + a.hue + '-solid)'" aria-hidden="true">${big(remix('disc'))}</div>
            <div>
              <p style="${TEXT} font-size: 14px; line-height: 20px; font-weight: 500; color: var(--ds-foreground); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">{{ a.title }}</p>
              <p style="${TEXT} font-size: 12px; line-height: 16px; color: var(--ds-muted-foreground);">{{ a.artist }}</p>
            </div>
          </div>
        }
      </section>
    </div>`,
  }),
};

const events = [
  { day: '4', title: 'Sunset yoga in the park', meta: 'Sat · 7:00 PM · Parque Eduardo VII' },
  { day: '9', title: 'Food market night', meta: 'Thu · 6:30 PM · Time Out Market' },
  { day: '12', title: 'River cruise at dusk', meta: 'Sun · 5:45 PM · Cais do Sodré' },
  { day: '18', title: 'Fado evening', meta: 'Sat · 9:00 PM · Alfama' },
];

/** Figma demo "Vertical": two events in view, moving up and down. */
export const Vertical: StoryObj = {
  render: () => ({
    props: { events },
    template: `<div style="${width(448)}">
      <section dsCarousel aria-label="Upcoming events" orientation="vertical" [perView]="2" [gap]="8" [slideSize]="88">
        @for (e of events; track e.title) {
          <div *dsCarouselSlide style="display: flex; align-items: center; gap: 16px; padding: 12px; border-radius: 16px; background: var(--ds-muted);">
            <div style="display: grid; place-items: center; align-content: center; flex: 0 0 auto; width: 64px; height: 64px; border-radius: 10px; background: var(--ds-background);">
              <span style="${TEXT} font-size: 12px; line-height: 16px; font-weight: 500; color: var(--ds-muted-foreground);">OCT</span>
              <span style="${TEXT} font-size: 16px; line-height: 24px; font-weight: 600; color: var(--ds-foreground);">{{ e.day }}</span>
            </div>
            <div style="display: grid; gap: 2px; min-width: 0px;">
              <p style="${TEXT} font-size: 14px; line-height: 20px; font-weight: 500; color: var(--ds-foreground);">{{ e.title }}</p>
              <p style="${TEXT} font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground);">{{ e.meta }}</p>
            </div>
          </div>
        }
      </section>
    </div>`,
  }),
};

const steps = [
  { title: 'Find stays you will love', body: 'Save favorites and compare prices in one place.', hue: 'blue', icon: 'heart' },
  { title: 'Get price alerts', body: 'We will tell you the moment a fare drops.', hue: 'green', icon: 'bell' },
  { title: 'Travel with friends', body: 'Share trips and split costs in a tap.', hue: 'fuchsia', icon: 'group' },
];

/** Figma demo "With indicators": onboarding steps with dots under them. */
export const WithIndicators: StoryObj = {
  render: () => ({
    props: { steps },
    template: `<div style="${width(448)}">
      <section dsCarousel aria-label="Getting started" indicators>
        @for (s of steps; track s.title) {
          <div *dsCarouselSlide style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; min-height: 192px; padding: 24px; border-radius: 16px; text-align: center;" [style.background]="'var(--ds-palette-' + s.hue + '-tint)'" [style.color]="'var(--ds-palette-' + s.hue + '-text)'">
            <span style="display: flex;" [style.color]="'var(--ds-palette-' + s.hue + '-solid)'" aria-hidden="true">
              @switch (s.icon) {
                @case ('heart') {${big(remix('heart3'))}}
                @case ('bell') {${big(remix('notification3'))}}
                @default {${big(remix('group'))}}
              }
            </span>
            <div style="display: grid; gap: 4px;">
              <h3 style="${TEXT} font-size: 16px; line-height: 24px; font-weight: 600;">{{ s.title }}</h3>
              <p style="${TEXT} font-size: 14px; line-height: 20px;">{{ s.body }}</p>
            </div>
          </div>
        }
      </section>
    </div>`,
  }),
};

const reviews = [
  { text: 'The terrace at sunset was unreal, and the hosts left us a list of their favorite spots nearby.', name: 'Maya C.', when: 'Stayed in September' },
  { text: 'Spotless, quiet and a five minute walk to the tram. We would book it again in a heartbeat.', name: 'Leo P.', when: 'Stayed in August' },
  { text: 'Beautiful light in every room and the comfiest bed we have slept in all year.', name: 'Ana R.', when: 'Stayed in July' },
];
const star = big(remix('starFill', 'aria-hidden="true"'), 17);

/** Figma demo "In a card": reviews with Previous and Next in the card header (`controls="none"`, driven by `[(index)]`). */
export const InACard: StoryObj = {
  render: () => ({
    props: { reviews, index: signal(0) },
    template: `<div dsCard size="sm" style="${width(384)}">
      <div dsCardHeader title="What guests say" description="4.9 average from 128 reviews">
        <div dsCardAction style="display: flex; gap: 8px;">
          <button dsButton variant="outline" size="sm" aria-label="Previous review" [disabled]="index() === 0" (click)="index.set(index() - 1)">${riArrowLeftSLineIcon}</button>
          <button dsButton variant="outline" size="sm" aria-label="Next review" [disabled]="index() === reviews.length - 1" (click)="index.set(index() + 1)">${riArrowRightSLineIcon}</button>
        </div>
      </div>
      <div dsCardContent style="padding: 0px 8px 8px;">
        <section dsCarousel aria-label="Reviews" controls="none" [(index)]="index">
          @for (r of reviews; track r.name) {
            <div *dsCarouselSlide style="display: flex; flex-direction: column; justify-content: space-between; gap: 16px; min-height: 192px; padding: 20px; border-radius: 12px; background: var(--ds-fill-1);">
              <div style="display: grid; gap: 12px;">
                <span style="display: flex; gap: 2px; color: var(--ds-palette-orange-solid);" role="img" aria-label="5 out of 5 stars">${star.repeat(5)}</span>
                <p style="${TEXT} font-size: 14px; line-height: 20px; color: var(--ds-foreground);">{{ r.text }}</p>
              </div>
              <div style="display: flex; align-items: center; gap: 8px; font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px;">
                <span dsAvatar size="sm" [initials]="r.name[0]"></span>
                <span style="font-weight: 500; color: var(--ds-foreground);">{{ r.name }}</span>
                <span style="color: var(--ds-muted-foreground);">{{ r.when }}</span>
              </div>
            </div>
          }
        </section>
      </div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], samples, photos },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 32px;">
          <section dsCarousel [attr.aria-label]="'Projects (' + scheme + ')'" indicators [index]="1">${sampleSlides}</section>
          <section dsCarousel [attr.aria-label]="'Photos (' + scheme + ')'" controls="overlay" indicators [index]="1">${photoSlides}</section>
        </div>
      }
    </div>`,
  }),
};
