import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, ElementRef, TemplateRef, computed, contentChildren, effect, inject, input, model, output } from '@angular/core';
import { dayPart, typeNext, type DayPart } from '@helloantek/ds-core';
import { DsAIChatComposer, DsComposerLeading, DsComposerModel } from '../ai-chat-composer/ai-chat-composer';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-welcome-screen*); this component renders ds-react's WelcomeScreen
// markup and behaviour: the empty chat, and a picked starter's prompt typing itself into the composer. Sending it, and
// the chat that follows, are yours.

export interface WelcomeStarter {
  id: string;
  /** The name of a `<ng-template dsWelcomeStarterIcon="…">`. */
  icon?: string;
  title: string;
  description?: string;
  /** What picking it types into the composer. */
  prompt: string;
}

export interface WelcomeScreenLabels {
  greeting: (part: DayPart, name?: string) => string;
  subtitle: string;
  starters: string;
}

const LABELS: WelcomeScreenLabels = {
  greeting: (part, name) => `Good ${part}${name ? `, ${name}` : ''}`,
  subtitle: 'What should we get done?',
  starters: 'Starters',
};

/** The assistant's logo, 24 px: `<svg dsWelcomeScreenIcon …></svg>`. */
@Directive({ selector: '[dsWelcomeScreenIcon]' })
export class DsWelcomeScreenIcon {}

/** A starter's icon, 16 px in `currentColor`: `<ng-template dsWelcomeStarterIcon="mail"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsWelcomeStarterIcon]' })
export class DsWelcomeStarterIcon {
  /** The name starters give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsWelcomeStarterIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Welcome Screen" on a native `<section>`: the empty chat before the first message. A greeting by time
 * of day and name, the composer, and starter cards. Picking a card marks it and types its prompt into the composer
 * letter by letter; typing yourself stops it, Enter completes it. `paused` says why nothing can be sent and turns the
 * composer and cards off. The leading button and the model picker are content, as in the AI Chat Composer.
 *
 *     <section dsWelcomeScreen name="Tomek" [starters]="starters" [(value)]="prompt" (submit)="send($event)">
 *       <svg dsWelcomeScreenIcon …></svg><ng-template dsWelcomeStarterIcon="mail"><svg …></svg></ng-template>
 *       <button dsButton dsComposerLeading …></button><button dsButton dsComposerModel …></button>
 *     </section>
 */
@Component({
  selector: 'section[dsWelcomeScreen]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAIChatComposer, DsComposerLeading, DsComposerModel, NgTemplateOutlet],
  host: {
    class: 'ds-welcome-screen',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.name]': 'null',
    '[attr.now]': 'null',
    '[attr.starters]': 'null',
    '[attr.value]': 'null',
    '[attr.picked]': 'null',
    '[attr.typeMs]': 'null',
    '[attr.paused]': 'null',
    '[attr.placeholder]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-welcome-screen__greeting">
      @if (icon().length) {
        <span class="ds-welcome-screen__icon" aria-hidden="true"><ng-content select="[dsWelcomeScreenIcon]" /></span>
      }
      <h2 [id]="id + '-title'" class="ds-welcome-screen__title">{{ greeting() }}</h2>
      @if (off()) {
        <p class="ds-welcome-screen__subtitle ds-welcome-screen__subtitle--paused" role="status">{{ paused() }}</p>
      } @else {
        <p class="ds-welcome-screen__subtitle">{{ t().subtitle }}</p>
      }
    </div>
    <div dsAIChatComposer layout="column" [value]="value()" (valueChange)="typed($event)" (submit)="send($event)" (dictate)="dictate.emit()" [placeholder]="placeholder()" [disabled]="off()">
      <ng-content select="[dsComposerLeading]" ngProjectAs="[dsComposerLeading]" />
      <ng-content select="[dsComposerModel]" ngProjectAs="[dsComposerModel]" />
    </div>
    <ul class="ds-welcome-screen__starters" [attr.aria-label]="t().starters">
      @for (starter of starters(); track starter.id) {
        <li>
          <button type="button" [class]="starter === typing() ? 'ds-welcome-screen__starter ds-welcome-screen__starter--typing' : 'ds-welcome-screen__starter'" [disabled]="off()" (click)="pick(starter)">
            <span class="ds-welcome-screen__starter-top">
              @if (starter.icon !== undefined) {
                <span class="ds-welcome-screen__starter-icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(starter.icon) ?? null" /></span>
              }
              <span class="ds-welcome-screen__starter-title">{{ starter.title }}</span>
            </span>
            @if (starter.description !== undefined) {
              <span class="ds-welcome-screen__starter-text">{{ starter.description }}</span>
            }
          </button>
        </li>
      }
    </ul>
  `,
})
export class DsWelcomeScreen {
  /** Who is greeted. */
  readonly name = input<string>();
  /** The moment the greeting is for (default: now). */
  readonly now = input<Date>();
  readonly starters = input.required<WelcomeStarter[]>();
  /** The prompt. Two-way: `[(value)]`. */
  readonly value = model('');
  /** The starter whose prompt is typing itself in. Two-way: `[(picked)]`. */
  readonly picked = model<string | null>(null);
  /** Milliseconds per letter; `Infinity` holds the prompt where it is. With reduced motion it lands whole. */
  readonly typeMs = input(16);
  /** Nothing can be sent now, and why. Turns everything off. */
  readonly paused = input<string>();
  readonly placeholder = input('Ask about anything…');
  readonly labels = input<Partial<WelcomeScreenLabels>>({});

  readonly submit = output<string>();
  readonly dictate = output<void>();

  protected readonly id = uniqueId('ds-welcome-screen');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly icon = contentChildren(DsWelcomeScreenIcon);
  private readonly iconTemplates = contentChildren(DsWelcomeStarterIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((i) => [i.name(), i.template])));
  protected readonly greeting = computed(() => this.t().greeting(dayPart(this.now() ?? new Date()), this.name()));
  protected readonly off = computed(() => !!this.paused());
  protected readonly typing = computed(() => (this.off() ? undefined : this.starters().find((s) => s.id === this.picked())));
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    // One letter at a time; the card is let go once its prompt is whole.
    effect((onCleanup) => {
      const typing = this.typing();
      const value = this.value();
      const ms = this.typeMs();
      if (!typing || !Number.isFinite(ms)) return;
      if (!typing.prompt.startsWith(value) || value === typing.prompt) {
        this.picked.set(null);
        return;
      }
      const timer = setTimeout(() => this.value.set(typeNext(typing.prompt, value)), ms);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected typed(next: string) {
    this.picked.set(null);
    this.value.set(next);
  }

  protected send(text: string) {
    const typing = this.typing();
    if (typing) {
      this.picked.set(null);
      this.value.set(typing.prompt);
    } else this.submit.emit(text);
  }

  protected pick(starter: WelcomeStarter) {
    const whole = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.value.set(whole ? starter.prompt : '');
    this.picked.set(whole ? null : starter.id);
    this.host.querySelector<HTMLElement>('.ds-ai-composer__input')?.focus();
  }
}
