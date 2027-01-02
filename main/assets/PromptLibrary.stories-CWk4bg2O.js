import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,p as n}from"./iframe-CeN4x-ia.js";import{r,t as i}from"./PromptLibrary-BMaiKXcT.js";var a,o,s,c,l,u,d,f,p,m,h;function init_PromptLibrary_stories(){return(init_PromptLibrary_stories=e((()=>{a=n(),r(),o=t(),s={title:`Patterns/Prompt Library`,parameters:{docs:{description:{component:"The Sort UI 2.0 pattern **Prompt Library** ([open in Figma](https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6132-2927)): saved prompt `templates` with variables (`{name}` in their `text`). Pick one from the list (search by name or category), type straight into the gaps in its sentence (`values`), and watch the prompt assemble below with its token count (`countTokens`). Use prompt (`onUse`, also ⌘↵) turns on once every gap is filled; Copy (`onCopy`) copies it as it stands. When nothing matches the search, New prompt (`onNew`).\n\n**When to use:** reusing saved prompts with gaps to fill in, picked from a searchable list by category.\n**When not to use:** each prompt is one-off, or there are only two or three templates: offer them as suggestions in the composer instead."}}}},c={width:`min(760px, calc(100vw - 32px))`},l=[{id:`complaint`,name:`Reply to a complaint`,category:`Support`,categoryColor:`violet`,text:`Write a {tone} reply to {customer} who is upset about {problem}. Keep it under 120 words.`},{id:`call`,name:`Summarise a call`,category:`Notes`,categoryColor:`teal`,text:`Summarise the call with {who} in {count} bullet points, then list the next steps.`},{id:`release`,name:`Write release notes`,category:`Product`,categoryColor:`pink`,text:`Write release notes for {version} from these changes: {changes}. Group them by area.`},{id:`cold`,name:`Draft a cold email`,category:`Sales`,categoryColor:`cyan`,text:`Draft a short cold email to {company} about {offer}, in a {tone} tone.`}],u={render:function Render(){let[e,t]=(0,a.useState)(``);return(0,o.jsxs)(`div`,{style:{display:`grid`,gap:12},children:[(0,o.jsx)(i,{templates:l,defaultValues:{tone:`friendly`},onCopy:()=>t(`Copied.`),onUse:e=>t(`Used: ${e}`),onNew:e=>t(`New prompt: ${e}`),style:c}),(0,o.jsx)(`p`,{"aria-live":`polite`,style:{margin:0,minHeight:20,color:`var(--ds-muted-foreground)`,font:`13px/20px var(--ds-font-sans)`},children:e})]})}},d={render:()=>(0,o.jsx)(i,{templates:l,defaultValues:{tone:`friendly`,customer:`Ana Silva`,problem:`a late refund`},onCopy:()=>{},onUse:()=>{},style:c})},f={render:()=>(0,o.jsx)(i,{templates:l,defaultQuery:`reply`,defaultValues:{tone:`friendly`},onCopy:()=>{},onUse:()=>{},style:c})},p={render:()=>(0,o.jsx)(i,{templates:l,defaultQuery:`xyz`,defaultValues:{tone:`friendly`},onCopy:()=>{},onUse:()=>{},onNew:()=>{},style:c})},m={parameters:{layout:`fullscreen`},render:()=>(0,o.jsx)(`div`,{style:{display:`grid`},children:[`light`,`dark`].map(e=>(0,o.jsx)(`div`,{"data-ds-brand":`theme-1`,"data-ds-scheme":e,style:{background:`var(--ds-background)`,padding:24},children:(0,o.jsx)(i,{"aria-label":`Prompt library (${e})`,templates:l,defaultValues:{tone:`friendly`,customer:`Ana Silva`},onCopy:()=>{},onUse:()=>{},style:{maxWidth:760}})},e))})},h=[`Library`,`Ready`,`Search`,`NothingMatches`,`Themes`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: function Render() {
    const [note, setNote] = useState('');
    return <div style={{
      display: 'grid',
      gap: 12
    }}>
        <PromptLibrary templates={TEMPLATES} defaultValues={{
        tone: 'friendly'
      }} onCopy={() => setNote('Copied.')} onUse={prompt => setNote(\`Used: \${prompt}\`)} onNew={query => setNote(\`New prompt: \${query}\`)} style={WIDTH} />
        <p aria-live="polite" style={{
        margin: 0,
        minHeight: 20,
        color: 'var(--ds-muted-foreground)',
        font: '13px/20px var(--ds-font-sans)'
      }}>
          {note}
        </p>
      </div>;
  }
}`,...u.parameters?.docs?.source},description:{story:`Pick a template, fill its gaps; Use prompt (or ⌘↵) turns on once all are filled.`,...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => <PromptLibrary templates={TEMPLATES} defaultValues={{
    tone: 'friendly',
    customer: 'Ana Silva',
    problem: 'a late refund'
  }} onCopy={() => {}} onUse={() => {}} style={WIDTH} />
}`,...d.parameters?.docs?.source},description:{story:`Figma "Ready": every gap filled, Use prompt is on.`,...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => <PromptLibrary templates={TEMPLATES} defaultQuery="reply" defaultValues={{
    tone: 'friendly'
  }} onCopy={() => {}} onUse={() => {}} style={WIDTH} />
}`,...f.parameters?.docs?.source},description:{story:`Figma "Search: one match".`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <PromptLibrary templates={TEMPLATES} defaultQuery="xyz" defaultValues={{
    tone: 'friendly'
  }} onCopy={() => {}} onUse={() => {}} onNew={() => {}} style={WIDTH} />
}`,...p.parameters?.docs?.source},description:{story:`Figma "Search: nothing matches": New prompt.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: 'fullscreen'
  },
  render: () => <div style={{
    display: 'grid'
  }}>
      {(['light', 'dark'] as const).map(scheme => <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{
      background: 'var(--ds-background)',
      padding: 24
    }}>
          <PromptLibrary aria-label={\`Prompt library (\${scheme})\`} templates={TEMPLATES} defaultValues={{
        tone: 'friendly',
        customer: 'Ana Silva'
      }} onCopy={() => {}} onUse={() => {}} style={{
        maxWidth: 760
      }} />
        </div>)}
    </div>
}`,...m.parameters?.docs?.source},description:{story:`Light and Dark, driven only by tokens.`,...m.parameters?.docs?.description}}}})))()}init_PromptLibrary_stories();export{u as Library,p as NothingMatches,d as Ready,f as Search,m as Themes,h as __namedExportsOrder,s as default};