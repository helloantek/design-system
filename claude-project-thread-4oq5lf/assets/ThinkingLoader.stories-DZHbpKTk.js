import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,p as n}from"./iframe-D2Bs6vaU.js";import{Dn as r,In as i,fr as a}from"./react-Dad5IT-O.js";import{n as o,r as s}from"./withRef-CBM5YZl_.js";import{n as c,t as l}from"./Button-GYrmomOQ.js";import{n as u,t as d}from"./Spinner-CE5f3YGl.js";import{r as f,t as p}from"./Bubble-DkQIvHN7.js";var m,h;function init_ThinkingLoader(){return(init_ThinkingLoader=e((()=>{i(),c(),u(),o(),m=t(),h=s(function ThinkingLoader({status:e=`thinking`,children:t,elapsed:n,onStop:i,labels:o={},className:s,...c}){let u={slow:`Taking longer than usual`,stop:`Stop`,...o},f=e===`thinking`||e===`slow`;return(0,m.jsxs)(`div`,{...c,className:[`ds-thinking`,`ds-thinking--${e}`,s].filter(Boolean).join(` `),children:[f?(0,m.jsx)(d,{size:`sm`,decorative:!0}):e===`done`?(0,m.jsx)(a,{"aria-hidden":!0}):(0,m.jsx)(r,{"aria-hidden":!0}),(0,m.jsx)(`span`,{className:`ds-thinking__label`,role:`status`,children:t??(e===`slow`?u.slow:null)}),e===`slow`&&n!==void 0&&(0,m.jsxs)(`span`,{className:`ds-thinking__time`,children:[`· `,n]}),e===`slow`&&i&&(0,m.jsx)(l,{variant:`secondary`,size:`xs`,onClick:i,children:u.stop})]})}),h.__docgenInfo={description:`The small pill an AI reply shows before its first word: a spinner and what it is doing, then how long it thought.`,methods:[],displayName:`ThinkingLoader`,props:{ref:{required:!1,tsType:{name:`Ref`,elements:[{name:`HTMLDivElement`}],raw:`Ref<HTMLDivElement>`},description:``},status:{required:!1,tsType:{name:`union`,raw:`'thinking' | 'slow' | 'done' | 'stopped'`,elements:[{name:`literal`,value:`'thinking'`},{name:`literal`,value:`'slow'`},{name:`literal`,value:`'done'`},{name:`literal`,value:`'stopped'`}]},description:"Defaults to `thinking`.",defaultValue:{value:`'thinking'`,computed:!1}},children:{required:!1,tsType:{name:`ReactNode`},description:'What it is doing or did: "Reading 4 files…", "Thought for 10 s", "Stopped after 52 s". Read out when it changes.\nDefaults to "Taking longer than usual" when `slow`.'},elapsed:{required:!1,tsType:{name:`ReactNode`},description:'How long it has run, after the words when `slow`: "0:48".'},onStop:{required:!1,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:"Stop, shown when `slow`."},labels:{required:!1,tsType:{name:`Partial`,elements:[{name:`signature`,type:`object`,raw:`{ slow: string; stop: string }`,signature:{properties:[{key:`slow`,value:{name:`string`,required:!0}},{key:`stop`,value:{name:`string`,required:!0}}]}}],raw:`Partial<{ slow: string; stop: string }>`},description:`Texts, for other languages.`,defaultValue:{value:`{}`,computed:!1}}},composes:[`HTMLAttributes`]}})))()}var g,_,v,y,b,x,S,C,w,T;function init_ThinkingLoader_stories(){return(init_ThinkingLoader_stories=e((()=>{g=n(),f(),init_ThinkingLoader(),_=t(),v={title:`Patterns/Thinking Loader`,parameters:{docs:{description:{component:'The Sort UI 2.0 pattern **Thinking Loader** ([open in Figma](https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6126-2130)): the small pill an AI reply shows before its first word. A spinner and a label that rolls through what it is doing (`children`, read out as it changes), then a check with how long it thought (`status="done"`). When it takes long it says so, with the time and Stop (`status="slow"`, `elapsed`, `onStop`); stopped, a clock (`status="stopped"`).\n\n**When to use:** filling the short wait before an AI reply\'s first word, saying what it is doing and how long it thought.\n**When not to use:** people need to follow the steps and sources (use Thinking State), or the reply starts streaming at once: no loader at all.'}}}},y={display:`grid`,gap:10,justifyItems:`start`},b=[`Reading 4 files…`,`Searching the docs…`,`Writing the answer…`],x={render:function Render(){let[e,t]=(0,g.useState)(0);(0,g.useEffect)(()=>{if(e>b.length-1)return;let n=setTimeout(()=>t(e=>e+1),1500);return()=>clearTimeout(n)},[e]);let n=e>=b.length;return(0,_.jsxs)(`div`,{style:{...y,width:`min(420px, calc(100vw - 32px))`},children:[(0,_.jsx)(p,{variant:`muted`,align:`end`,style:{justifySelf:`end`},children:`Which CRM fits a 10-person sales team best?`}),(0,_.jsx)(h,{status:n?`done`:`thinking`,children:n?`Thought for 5 s`:b[e]})]})}},S={render:()=>(0,_.jsx)(`div`,{style:y,children:b.map(e=>(0,_.jsx)(h,{children:e},e))})},C={render:function Render(){let[e,t]=(0,g.useState)(`slow`);return(0,_.jsxs)(`div`,{style:y,children:[(0,_.jsx)(h,{status:`done`,children:`Thought for 10 s`}),(0,_.jsx)(h,{status:e,elapsed:`0:48`,onStop:()=>t(`stopped`),children:e===`stopped`?`Stopped after 48 s`:void 0}),(0,_.jsx)(h,{status:`stopped`,children:`Stopped after 52 s`})]})}},w={parameters:{layout:`fullscreen`},render:()=>(0,_.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(2, 1fr)`},children:[`light`,`dark`].map(e=>(0,_.jsxs)(`div`,{"data-ds-brand":`theme-1`,"data-ds-scheme":e,style:{...y,background:`var(--ds-background)`,padding:24},children:[(0,_.jsx)(h,{children:`Reading 4 files…`}),(0,_.jsx)(h,{status:`done`,children:`Thought for 10 s`}),(0,_.jsx)(h,{status:`slow`,elapsed:`0:48`,onStop:()=>{}}),(0,_.jsx)(h,{status:`stopped`,children:`Stopped after 52 s`})]},e))})},T=[`InChat`,`Phases`,`Ends`,`Themes`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: function Render() {
    const [step, setStep] = useState(0);
    useEffect(() => {
      if (step > PHASES.length - 1) return;
      const timer = setTimeout(() => setStep(s => s + 1), 1500);
      return () => clearTimeout(timer);
    }, [step]);
    const done = step >= PHASES.length;
    return <div style={{
      ...column,
      width: 'min(420px, calc(100vw - 32px))'
    }}>
        <Bubble variant="muted" align="end" style={{
        justifySelf: 'end'
      }}>
          Which CRM fits a 10-person sales team best?
        </Bubble>
        <ThinkingLoader status={done ? 'done' : 'thinking'}>{done ? 'Thought for 5 s' : PHASES[step]}</ThinkingLoader>
      </div>;
  }
}`,...x.parameters?.docs?.source},description:{story:`Figma "In chat": under the question, where the answer will start. The label rolls through the phases, then it is done.`,...x.parameters?.docs?.description}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  render: () => <div style={column}>
      {PHASES.map(phase => <ThinkingLoader key={phase}>{phase}</ThinkingLoader>)}
    </div>
}`,...S.parameters?.docs?.source},description:{story:`Figma "Phases": the label rolls through what it does.`,...S.parameters?.docs?.description}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  render: function Render() {
    const [status, setStatus] = useState<ThinkingLoaderStatus>('slow');
    return <div style={column}>
        <ThinkingLoader status="done">Thought for 10 s</ThinkingLoader>
        <ThinkingLoader status={status} elapsed="0:48" onStop={() => setStatus('stopped')}>
          {status === 'stopped' ? 'Stopped after 48 s' : undefined}
        </ThinkingLoader>
        <ThinkingLoader status="stopped">Stopped after 52 s</ThinkingLoader>
      </div>;
  }
}`,...C.parameters?.docs?.source},description:{story:`Figma "Done, taking long with Stop, stopped". Stop ends it.`,...C.parameters?.docs?.description}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: 'fullscreen'
  },
  render: () => <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)'
  }}>
      {(['light', 'dark'] as const).map(scheme => <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{
      ...column,
      background: 'var(--ds-background)',
      padding: 24
    }}>
          <ThinkingLoader>Reading 4 files…</ThinkingLoader>
          <ThinkingLoader status="done">Thought for 10 s</ThinkingLoader>
          <ThinkingLoader status="slow" elapsed="0:48" onStop={() => {}} />
          <ThinkingLoader status="stopped">Stopped after 52 s</ThinkingLoader>
        </div>)}
    </div>
}`,...w.parameters?.docs?.source},description:{story:`Light and Dark, driven only by tokens.`,...w.parameters?.docs?.description}}}})))()}init_ThinkingLoader_stories();export{C as Ends,x as InChat,S as Phases,w as Themes,T as __namedExportsOrder,v as default};