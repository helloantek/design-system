import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t}from"./iframe-DeDCbNK5.js";import{n,t as r}from"./FilterChip-Bx-F0nUu.js";var i,a,o,s,c,l,u;function init_FilterChip_stories(){return(init_FilterChip_stories=e((()=>{n(),i=t(),a={title:`Components/Filter Chip`,parameters:{docs:{description:{component:'Implements the Sort UI 2.0 component **Filter Chip** ([open in Figma](https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=7889-13377)): one active filter in a **Filter Bar** (Patterns). Figma "Field" → `field` (the field and its operator, muted: "Stage is"), "Values" → `values` (medium), "State" → `state`: `applied` (a filter that is on, with a × — `onRemove`, named by `removeLabel`), `open` (its values show: a 1 px ring; also from `aria-expanded` on the button) and `empty` (a pinned field with no value: dashed, with a chevron). The chip is a button that opens the field\'s values — give it to a Popover as its trigger.'}}}},o={args:{field:`Stage is`,values:`Qualified, Proposal sent`,state:`applied`},argTypes:{state:{control:`inline-radio`,options:[`applied`,`open`,`empty`]}},render:e=>(0,i.jsx)(r,{field:e.field,values:e.values,state:e.state,onRemove:()=>{},removeLabel:`Remove Stage`})},s={render:()=>(0,i.jsxs)(`div`,{style:{display:`flex`,gap:16,alignItems:`center`},children:[(0,i.jsx)(r,{field:`Stage is`,values:`Qualified, Proposal sent`,onRemove:()=>{},removeLabel:`Remove Stage`}),(0,i.jsx)(r,{field:`Stage is`,values:`Qualified, Proposal sent`,state:`open`,onRemove:()=>{},removeLabel:`Remove Stage`}),(0,i.jsx)(r,{field:`Owner`,state:`empty`})]})},c={render:()=>(0,i.jsx)(`div`,{style:{width:220},children:(0,i.jsx)(r,{field:`Region is`,values:`DACH, Nordics, UK & Ireland, North America, APAC`,onRemove:()=>{},removeLabel:`Remove Region`})})},l={parameters:{layout:`fullscreen`},render:()=>(0,i.jsx)(`div`,{style:{display:`grid`},children:[`light`,`dark`].map(e=>(0,i.jsxs)(`div`,{"data-ds-brand":`theme-1`,"data-ds-scheme":e,style:{background:`var(--ds-background)`,padding:24,display:`flex`,gap:16,alignItems:`center`},children:[(0,i.jsx)(r,{field:`Stage is`,values:`Qualified, Proposal sent`,onRemove:()=>{},removeLabel:`Remove Stage`}),(0,i.jsx)(r,{field:`Stage is`,values:`Qualified, Proposal sent`,state:`open`,onRemove:()=>{},removeLabel:`Remove Stage`}),(0,i.jsx)(r,{field:`Owner`,state:`empty`})]},e))})},u=[`Playground`,`States`,`LongValues`,`Themes`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    field: 'Stage is',
    values: 'Qualified, Proposal sent',
    state: 'applied'
  },
  argTypes: {
    state: {
      control: 'inline-radio',
      options: ['applied', 'open', 'empty']
    }
  },
  render: args => <FilterChip field={args.field} values={args.values} state={args.state} onRemove={() => {}} removeLabel="Remove Stage" />
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <div style={{
    display: 'flex',
    gap: 16,
    alignItems: 'center'
  }}>
      <FilterChip field="Stage is" values="Qualified, Proposal sent" onRemove={() => {}} removeLabel="Remove Stage" />
      <FilterChip field="Stage is" values="Qualified, Proposal sent" state="open" onRemove={() => {}} removeLabel="Remove Stage" />
      <FilterChip field="Owner" state="empty" />
    </div>
}`,...s.parameters?.docs?.source},description:{story:`Figma's three states: Applied, Open, Empty.`,...s.parameters?.docs?.description}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => <div style={{
    width: 220
  }}>
      <FilterChip field="Region is" values="DACH, Nordics, UK & Ireland, North America, APAC" onRemove={() => {}} removeLabel="Remove Region" />
    </div>
}`,...c.parameters?.docs?.source},description:{story:`A long value list ends in an ellipsis inside a narrow bar.`,...c.parameters?.docs?.description}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: 'fullscreen'
  },
  render: () => <div style={{
    display: 'grid'
  }}>
      {(['light', 'dark'] as const).map(scheme => <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{
      background: 'var(--ds-background)',
      padding: 24,
      display: 'flex',
      gap: 16,
      alignItems: 'center'
    }}>
          <FilterChip field="Stage is" values="Qualified, Proposal sent" onRemove={() => {}} removeLabel="Remove Stage" />
          <FilterChip field="Stage is" values="Qualified, Proposal sent" state="open" onRemove={() => {}} removeLabel="Remove Stage" />
          <FilterChip field="Owner" state="empty" />
        </div>)}
    </div>
}`,...l.parameters?.docs?.source}}}})))()}init_FilterChip_stories();export{c as LongValues,o as Playground,s as States,l as Themes,u as __namedExportsOrder,a as default};