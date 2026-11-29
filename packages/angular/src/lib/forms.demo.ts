import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormField, email, form, required } from '@angular/forms/signals';
import { JsonPipe } from '@angular/common';
import { DsCheckbox } from './checkbox/checkbox';
import { DsInput } from './input/input';
import { DsSelect, type SelectItem } from './select/select';
import { DsField } from './field/field';
import { DsRadio, DsRadioGroup } from './radio/radio';
import { DsTextarea } from './textarea/textarea';

// For the story Input → "Forms (Angular)" (not part of the package build): the same Input, Checkbox and Select bound with
// Signal Forms, Reactive Forms and ngModel, with the values shown under each column.

@Component({
  selector: 'ds-forms-demo',
  imports: [DsInput, DsCheckbox, DsSelect, FormField, ReactiveFormsModule, FormsModule, JsonPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; grid-template-columns: repeat(3, 280px); gap: 32px; font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground)">
      <section data-form="signal" style="display: grid; gap: 16px; align-content: start">
        <span>Signal Forms ([formField])</span>
        <ds-input label="Email (signal)" placeholder="mail@domain.com" [formField]="signalForm.email" />
        <ds-select label="Role (signal)" placeholder="Select a role" [options]="roles" [formField]="signalForm.role" />
        <ds-checkbox label="Newsletter (signal)" [formField]="signalForm.newsletter" />
        <output>{{ model() | json }}</output>
        <span>Email valid: {{ signalForm.email().valid() }}</span>
      </section>
      <section data-form="reactive" style="display: grid; gap: 16px; align-content: start">
        <span>Reactive Forms (formControlName)</span>
        <div [formGroup]="reactive" style="display: grid; gap: 16px">
          <ds-input label="Email (reactive)" placeholder="mail@domain.com" formControlName="email" />
          <ds-select label="Role (reactive)" placeholder="Select a role" [options]="roles" formControlName="role" />
          <ds-checkbox label="Newsletter (reactive)" formControlName="newsletter" />
        </div>
        <output>{{ reactiveValue() | json }}</output>
        <button type="button" (click)="toggleDisabled()">{{ reactive.disabled ? 'Enable' : 'Disable' }} the reactive form</button>
      </section>
      <section data-form="ngmodel" style="display: grid; gap: 16px; align-content: start">
        <span>ngModel</span>
        <ds-input label="Email (ngModel)" placeholder="mail@domain.com" [(ngModel)]="plainEmail" />
        <ds-select label="Role (ngModel)" placeholder="Select a role" [options]="roles" [(ngModel)]="plainRole" />
        <ds-checkbox label="Newsletter (ngModel)" [(ngModel)]="plainNewsletter" />
        <output>{{ { email: plainEmail(), role: plainRole(), newsletter: plainNewsletter() } | json }}</output>
      </section>
    </div>
  `,
})
export class FormsDemo {
  protected readonly roles: SelectItem[] = ['Designer', 'Engineer', 'Researcher'].map((label) => ({ value: label.toLowerCase(), label }));
  protected readonly model = signal<{ email: string; role: string | null; newsletter: boolean }>({ email: 'ada@example.com', role: 'engineer', newsletter: true });
  protected readonly signalForm = form(this.model, (p) => {
    required(p.email);
    email(p.email);
  });
  protected readonly reactive = new FormGroup({ email: new FormControl('grace@example.com'), role: new FormControl<string | null>(null), newsletter: new FormControl(false) });
  protected readonly reactiveValue = signal(this.reactive.getRawValue());
  protected readonly plainEmail = signal('alan@example.com');
  protected readonly plainRole = signal<string | null>('designer');
  protected readonly plainNewsletter = signal(true);

  constructor() {
    this.reactive.valueChanges.subscribe(() => this.reactiveValue.set(this.reactive.getRawValue()));
  }

  protected toggleDisabled() {
    if (this.reactive.disabled) this.reactive.enable();
    else this.reactive.disable();
  }
}

// For the story Field → "Forms (Angular)": Textarea and a Radio Group bound with Signal Forms, Reactive Forms and
// ngModel, inside Fields, with the values shown under each column.

@Component({
  selector: 'ds-field-forms-demo',
  imports: [DsTextarea, DsRadio, DsRadioGroup, DsField, FormField, ReactiveFormsModule, FormsModule, JsonPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; grid-template-columns: repeat(3, 280px); gap: 32px; font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground)">
      <section data-form="signal" style="display: grid; gap: 16px; align-content: start">
        <span>Signal Forms ([formField])</span>
        <div dsField label="Bio (signal)"><ds-textarea [formField]="signalForm.bio" /></div>
        <fieldset dsRadioGroup label="Plan (signal)" [formField]="signalForm.plan">
          @for (p of plans; track p) {
            <ds-radio [value]="p" [label]="p + ' (signal)'" />
          }
        </fieldset>
        <output>{{ model() | json }}</output>
      </section>
      <section data-form="reactive" style="display: grid; gap: 16px; align-content: start">
        <span>Reactive Forms (formControlName)</span>
        <div [formGroup]="reactive" style="display: grid; gap: 16px">
          <ds-textarea label="Bio (reactive)" formControlName="bio" />
          <fieldset dsRadioGroup label="Plan (reactive)" formControlName="plan">
            @for (p of plans; track p) {
              <ds-radio [value]="p" [label]="p + ' (reactive)'" />
            }
          </fieldset>
        </div>
        <output>{{ reactiveValue() | json }}</output>
        <button type="button" (click)="toggleDisabled()">{{ reactive.disabled ? 'Enable' : 'Disable' }} the reactive form</button>
      </section>
      <section data-form="ngmodel" style="display: grid; gap: 16px; align-content: start">
        <span>ngModel</span>
        <ds-textarea label="Bio (ngModel)" [(ngModel)]="plainBio" />
        <fieldset dsRadioGroup label="Plan (ngModel)" [(ngModel)]="plainPlan">
          @for (p of plans; track p) {
            <ds-radio [value]="p" [label]="p + ' (ngModel)'" />
          }
        </fieldset>
        <output>{{ { bio: plainBio(), plan: plainPlan() } | json }}</output>
      </section>
    </div>
  `,
})
export class FieldFormsDemo {
  protected readonly plans = ['Free', 'Pro', 'Team'];
  protected readonly model = signal<{ bio: string; plan: string | null }>({ bio: 'Writes the first program.', plan: 'Pro' });
  protected readonly signalForm = form(this.model, (p) => {
    required(p.bio);
  });
  protected readonly reactive = new FormGroup({ bio: new FormControl('Invents the compiler.'), plan: new FormControl<string | null>(null) });
  protected readonly reactiveValue = signal(this.reactive.getRawValue());
  protected readonly plainBio = signal('Breaks the Enigma.');
  protected readonly plainPlan = signal<string | null>('Team');

  constructor() {
    this.reactive.valueChanges.subscribe(() => this.reactiveValue.set(this.reactive.getRawValue()));
  }

  protected toggleDisabled() {
    if (this.reactive.disabled) this.reactive.enable();
    else this.reactive.disable();
  }
}
