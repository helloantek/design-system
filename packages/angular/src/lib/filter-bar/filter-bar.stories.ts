import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DEAL_VIEWS, DemoFilterBar, FILTERS_NONE, FILTERS_ON, FILTERS_SEARCH, PINNED_FIELDS } from './filter-bar.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=7889-13183';

const meta = {
  title: 'Patterns/Filter Bar',
  decorators: [moduleMetadata({ imports: [DemoFilterBar] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Filter Bar** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsFilterBar>\` with the same markup and \`ds-filter-bar\` / \`ds-filter-chip\` classes as the React FilterBar. \`[fields]\` are the fields and their options; \`[(value)]\` the filters that are on, \`[(exclude)]\` the fields with "is not", \`[(query)]\` the search (a button while it is empty, a field while it has a phrase), \`[(views)]\` and \`[(view)]\` the saved views, \`[(openField)]\` the chip whose values show and \`[(adding)]\` Add filter's list. \`saveViews\` shows Add view and Save view, which name a new view with the filters and the search that are on (on a saved view, Save keeps them in it); \`result\` is the number of items, under the list, and \`empty\` the line for no results. The content is the list.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const props = { DEAL_VIEWS, FILTERS_NONE, FILTERS_ON, FILTERS_SEARCH, PINNED_FIELDS };
const box = (attrs: string, height = 360) => `<div style="width: 720px; min-height: ${height}px;"><ds-demo-filter-bar ${attrs} /></div>`;
const story = (template: string): StoryObj => ({ render: () => ({ props, template }) });

/** Pick a view, search, add filters, open a chip, switch is / is not, remove chips, Clear all, save the view. */
export const Playground = story(box(`[live]="true"`, 520));

/** Figma's Default: views as tabs, the search as a button, Add filter. */
export const Default = story(box(``));

/** Figma's Filters on: one chip per field, Save view appears. */
export const FiltersOn = story(box(`[initialValue]="FILTERS_ON"`));

/** Figma's Chip open: its values, is / is not, applied at once. */
export const ChipOpen = story(box(`[initialValue]="FILTERS_ON" openField="stage"`, 440));

/** Figma's Add filter: pick a field, its values open next. */
export const AddFilter = story(box(`[initialValue]="FILTERS_ON" [adding]="true" active="owner"`, 400));

/** Figma's No results: the filters hide every row, with a way out. */
export const NoResults = story(box(`[initialValue]="FILTERS_NONE"`));

/** Figma's Saved view: its filters load as chips, nothing to save. */
export const SavedView = story(box(`view="closing" [initialValue]="DEAL_VIEWS[2].value" [initialExclude]="DEAL_VIEWS[2].exclude"`));

/** Figma's Search: the phrase stays in its field, next to the chips. */
export const Search = story(box(`[initialValue]="FILTERS_SEARCH" initialQuery="helvetia"`));

/** Save view on the first view: name the new view; it opens as a tab with the filters. */
export const NameView = story(box(`[initialValue]="FILTERS_ON" naming="save" viewName="DACH pipeline"`, 400));

/** Figma's Save view: the new view keeps the filters and the search. */
export const FiltersAndSearch = story(box(`[initialValue]="FILTERS_SEARCH" initialQuery="helvetia" naming="save" viewName="DACH pipeline"`, 400));

/** Figma's On a saved view: Save keeps the filters in it, Save as new view makes another. */
export const SaveIntoView = story(box(`view="mine" [initialValue]="FILTERS_ON"`));

/** Figma's Optional: pinned fields stay in the bar, empty or not. */
export const PinnedFields = story(box(`[fields]="PINNED_FIELDS" view="mine" [initialValue]="DEAL_VIEWS[1].value"`));

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 720px); gap: 40px; align-items: start;">
          ${box(`[initialValue]="FILTERS_ON" openField="stage"`, 440)}
          ${box(`[initialValue]="FILTERS_NONE"`)}
        </div>
      }
    </div>`,
  }),
};
