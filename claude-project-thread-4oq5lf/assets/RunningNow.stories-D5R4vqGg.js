import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,p as n}from"./iframe-Wv2z0nCP.js";import{Dn as r,F as i,Fn as a,In as o,Rn as s,Sn as c,V as l,_n as u,bn as d,cr as f,ct as p,d as m,i as h,lt as g,s as _,tn as v,w as y}from"./react-DAvtty8R.js";import{n as b,t as x}from"./Badge-DvjQT15s.js";import{n as S,t as C}from"./Button-S70pJZ6k.js";import{i as w,t as T}from"./Popover-DNE9LDV7.js";function progressStep(e){if(e.status===`done`)return 8;let t=e.total?(e.done??0)/e.total:0;return Math.min(7,Math.max(1,Math.round(t*8)))}function RunningNow({tasks:e=[],onPause:t,onResume:n,onRetry:i,onOpen:a,onOpenAll:o,open:s,defaultOpen:l=!1,onOpenChange:d,labels:m={},className:g}){let v={...O,...m},[b,S]=(0,E.useState)(l),w=s??b,setOpen=e=>{s===void 0&&S(e),d?.(e)},count=t=>e.filter(e=>e.status===t).length,A=count(`running`),j=count(`needs-you`),M=count(`paused`),N=A>0||j>0?(0,D.jsxs)(D.Fragment,{children:[A>0&&(0,D.jsxs)(`span`,{className:`ds-running-now__group`,children:[(0,D.jsx)(`span`,{className:`ds-running-now__ring`}),(0,D.jsx)(`strong`,{children:A}),` `,v.running]}),A>0&&j>0&&(0,D.jsx)(`span`,{className:`ds-running-now__separator`,"aria-hidden":`true`,children:`·`}),j>0&&(0,D.jsxs)(`span`,{className:`ds-running-now__group`,children:[(0,D.jsx)(`span`,{className:`ds-running-now__dot`}),(0,D.jsx)(`strong`,{children:j}),` `,v.needYou(j)]})]}):M>0?(0,D.jsxs)(`span`,{className:`ds-running-now__group`,children:[(0,D.jsx)(r,{"aria-hidden":!0}),(0,D.jsx)(`strong`,{children:M}),` `,v.paused]}):(0,D.jsxs)(`span`,{className:`ds-running-now__group`,children:[(0,D.jsx)(`span`,{className:`ds-running-now__ring ds-running-now__ring--idle`}),v.none]}),action=e=>{switch(e.status){case`running`:return(0,D.jsx)(C,{variant:`ghost`,size:`xs`,icon:(0,D.jsx)(p,{}),"aria-label":v.pause(e.title),onClick:()=>t?.(e.id)});case`paused`:return(0,D.jsx)(C,{variant:`ghost`,size:`xs`,icon:(0,D.jsx)(y,{}),"aria-label":v.resume(e.title),onClick:()=>n?.(e.id)});case`failed`:return(0,D.jsx)(C,{variant:`ghost`,size:`xs`,icon:(0,D.jsx)(u,{}),"aria-label":v.retry(e.title),onClick:()=>i?.(e.id)});default:return(0,D.jsx)(C,{variant:e.status===`done`?`ghost`:`outline`,size:`xs`,"aria-label":`${v.open} ${e.title}`,onClick:()=>a?.(e.id),children:v.open})}};return(0,D.jsx)(`div`,{className:[`ds-running-now`,g].filter(Boolean).join(` `),children:(0,D.jsxs)(T,{className:`ds-running-now__panel`,"aria-label":v.tasks,align:`end`,open:w,onOpenChange:setOpen,trigger:(0,D.jsxs)(`button`,{type:`button`,className:`ds-running-now__trigger`,children:[N,(0,D.jsx)(c,{"aria-hidden":!0})]}),children:[(0,D.jsxs)(`p`,{className:`ds-running-now__header`,children:[(0,D.jsx)(`span`,{className:`ds-running-now__heading`,children:v.tasks}),` `,(0,D.jsx)(`span`,{children:e.length})]}),e.length>0?(0,D.jsxs)(D.Fragment,{children:[(0,D.jsx)(`ul`,{className:`ds-running-now__tasks`,children:e.map(e=>{let t=e.status===`failed`?h:k[progressStep(e)-1];return(0,D.jsxs)(`li`,{"data-task":e.id,className:`ds-running-now__task ds-running-now__task--${e.status}`,children:[(0,D.jsx)(`span`,{className:`ds-running-now__progress`,"aria-hidden":`true`,children:(0,D.jsx)(t,{})}),(0,D.jsxs)(`span`,{className:`ds-running-now__text`,children:[(0,D.jsx)(`span`,{className:`ds-running-now__title`,children:e.title}),e.detail!==void 0&&(0,D.jsx)(`span`,{className:`ds-running-now__detail`,children:e.detail})]}),e.status===`needs-you`?(0,D.jsx)(x,{variant:`tint`,color:`amber`,children:v.needsYou}):e.total!==void 0&&(0,D.jsx)(`span`,{className:`ds-running-now__count`,children:`${e.done??0}/${e.total}`}),action(e)]},e.id)})}),(0,D.jsxs)(`button`,{type:`button`,className:`ds-running-now__all`,onClick:o,children:[(0,D.jsx)(_,{"aria-hidden":!0}),(0,D.jsx)(`span`,{children:v.openAll}),(0,D.jsx)(f,{"aria-hidden":!0})]})]}):(0,D.jsxs)(`div`,{className:`ds-running-now__empty`,children:[(0,D.jsx)(`p`,{className:`ds-running-now__empty-title`,children:v.emptyTitle}),(0,D.jsx)(`p`,{children:v.emptyText})]})]})})}var E,D,O,k;function init_RunningNow(){return(init_RunningNow=e((()=>{o(),E=n(),b(),S(),w(),D=t(),O={running:`running`,needYou:e=>e===1?`needs you`:`need you`,paused:`paused`,none:`No tasks running`,tasks:`Background tasks`,needsYou:`Needs you`,pause:e=>`Pause ${e}`,resume:e=>`Resume ${e}`,retry:e=>`Retry ${e}`,open:`Open`,openAll:`Open Tasks`,emptyTitle:`No tasks running`,emptyText:`Work you hand to an agent shows up here.`},k=[g,l,s,i,v,d,m,a],RunningNow.__docgenInfo={description:`The work agents do in the background, from the app header: a pill says what runs and what waits for you; it opens
the Background tasks panel, each task with its progress, its step and its count, and Pause, Resume, Retry or Open.`,methods:[],displayName:`RunningNow`,props:{tasks:{required:!1,tsType:{name:`Array`,elements:[{name:`RunningNowTask`}],raw:`RunningNowTask[]`},description:`The tasks, newest first.`,defaultValue:{value:`[]`,computed:!1}},onPause:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(id: string) => void`,signature:{arguments:[{type:{name:`string`},name:`id`}],return:{name:`void`}}},description:`Pause (running), Resume (paused) and Retry (failed), with the task's id.`},onResume:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(id: string) => void`,signature:{arguments:[{type:{name:`string`},name:`id`}],return:{name:`void`}}},description:``},onRetry:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(id: string) => void`,signature:{arguments:[{type:{name:`string`},name:`id`}],return:{name:`void`}}},description:``},onOpen:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(id: string) => void`,signature:{arguments:[{type:{name:`string`},name:`id`}],return:{name:`void`}}},description:`Open: a task that needs you, or one that is done.`},onOpenAll:{required:!1,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:`Open Tasks: the page with all of them.`},open:{required:!1,tsType:{name:`boolean`},description:`The panel; controlled.`},defaultOpen:{required:!1,tsType:{name:`boolean`},description:``,defaultValue:{value:`false`,computed:!1}},onOpenChange:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(open: boolean) => void`,signature:{arguments:[{type:{name:`boolean`},name:`open`}],return:{name:`void`}}},description:``},labels:{required:!1,tsType:{name:`Partial`,elements:[{name:`RunningNowLabels`}],raw:`Partial<RunningNowLabels>`},description:``,defaultValue:{value:`{}`,computed:!1}},className:{required:!1,tsType:{name:`string`},description:``}}}})))()}var A,j,M,N,P,F,I,L,R,z,B;function init_RunningNow_fixtures(){return(init_RunningNow_fixtures=e((()=>{A={id:`refunds`,title:`Refund queue`,detail:`Refunding 18 of 24 orders`,status:`running`,done:3,total:4},j={id:`ana`,title:`Refund for Ana Silva`,detail:`Approve a $240 refund to her card`,status:`needs-you`,done:3,total:8},M={id:`report`,title:`Weekly support report`,detail:`Building 4 charts`,status:`running`,done:3,total:5},N={id:`translate`,title:`Translate the help center`,detail:`Paused · 41 of 160 articles`,status:`paused`,done:1,total:4},P={id:`stale`,title:`Close stale tickets`,detail:`Close 31 tickets older than 90 days?`,status:`needs-you`,done:1,total:8},F={id:`merge`,title:`Merge duplicate contacts`,detail:`Paused · 212 of 900 checked`,status:`paused`,done:2,total:5},I={id:`tag`,title:`Tag new tickets`,detail:`Done · 420 tickets tagged`,status:`done`,done:3,total:3},L={...M,detail:`Failed · the analytics export timed out`,status:`failed`,done:2,total:5},R=[A,j,M,N,P],z=[I,L,A],B=[N,F]})))()}var V,H,U,Header,W,G,K,q,J,Y,X,Z;function init_RunningNow_stories(){return(init_RunningNow_stories=e((()=>{V=n(),init_RunningNow(),init_RunningNow_fixtures(),H=t(),U={title:`Patterns/Running Now`,parameters:{docs:{description:{component:'The Sort UI 2.0 pattern **Running Now** ([open in Figma](https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6155-3741)): the work agents do in the background, from the app header. A pill says what runs and what waits for you ("3 running · 2 need you"; "5 paused" once only paused tasks are left; "No tasks running"); it opens the **Background tasks** panel. Each task (`tasks`) has a progress icon in eighths of `done`/`total`, what it is, the step it is on and its count; a running one can be paused (`onPause`), a paused one resumed (`onResume`), a failed one retried (`onRetry`), and one that needs you or is done opened (`onOpen`). Open Tasks (`onOpenAll`) goes to the page with all of them.\n\n**When to use:** agents work on several tasks while people do something else, and should see at a glance what runs and what waits for them.\n**When not to use:** one task people watch while it runs (use Agent Monitor or Agent Plan).'}}}},Header=({children:e,style:t})=>(0,H.jsx)(`div`,{style:{display:`flex`,alignItems:`flex-start`,justifyContent:`flex-end`,width:`min(400px, calc(100vw - 32px))`,minHeight:420,...t},children:e}),W={render:function Run(){let[e,t]=(0,V.useState)(R),set=(e,n)=>t(t=>t.map(t=>t.id===e?{...t,...n}:t));return(0,H.jsx)(Header,{children:(0,H.jsx)(RunningNow,{tasks:e,onPause:e=>set(e,{status:`paused`,detail:`Paused`}),onResume:e=>set(e,{status:`running`,detail:`Resuming`}),onRetry:e=>set(e,{status:`running`,detail:`Retrying`}),onOpen:e=>set(e,{status:`running`,detail:`Going on with your answer`}),onOpenAll:()=>{}})})}},G={render:()=>(0,H.jsx)(Header,{children:(0,H.jsx)(RunningNow,{tasks:R,defaultOpen:!0})})},K={name:`Done and failed`,render:()=>(0,H.jsx)(Header,{children:(0,H.jsx)(RunningNow,{tasks:z,defaultOpen:!0})})},q={name:`Only paused`,render:()=>(0,H.jsx)(Header,{children:(0,H.jsx)(RunningNow,{tasks:B,defaultOpen:!0})})},J={render:()=>(0,H.jsx)(Header,{children:(0,H.jsx)(RunningNow,{tasks:[],defaultOpen:!0})})},Y={render:()=>(0,H.jsxs)(`div`,{style:{display:`flex`,flexWrap:`wrap`,gap:16,alignItems:`center`},children:[(0,H.jsx)(RunningNow,{tasks:R}),(0,H.jsx)(RunningNow,{tasks:[A,M,j]}),(0,H.jsx)(RunningNow,{tasks:[A,M]}),(0,H.jsx)(RunningNow,{tasks:[N,{...P,status:`paused`}]}),(0,H.jsx)(RunningNow,{tasks:[]})]})},X={parameters:{layout:`fullscreen`},render:()=>(0,H.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(420px, 1fr))`},children:[`light`,`dark`].map(e=>(0,H.jsx)(`div`,{"data-ds-brand":`theme-1`,"data-ds-scheme":e,style:{background:`var(--ds-background)`,padding:24},children:(0,H.jsx)(Header,{children:(0,H.jsx)(RunningNow,{tasks:R,defaultOpen:!0,labels:{tasks:`Background tasks (${e})`}})})},e))})},Z=[`Playground`,`Open`,`DoneAndFailed`,`OnlyPaused`,`Empty`,`Triggers`,`Themes`],W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  render: function Run() {
    const [tasks, setTasks] = useState<RunningNowTask[]>(TASKS);
    const set = (id: string, change: Partial<RunningNowTask>) => setTasks(all => all.map(task => task.id === id ? {
      ...task,
      ...change
    } : task));
    return <Header>
        <RunningNow tasks={tasks} onPause={id => set(id, {
        status: 'paused',
        detail: 'Paused'
      })} onResume={id => set(id, {
        status: 'running',
        detail: 'Resuming'
      })} onRetry={id => set(id, {
        status: 'running',
        detail: 'Retrying'
      })} onOpen={id => set(id, {
        status: 'running',
        detail: 'Going on with your answer'
      })} onOpenAll={() => {}} />
      </Header>;
  }
}`,...W.parameters?.docs?.source},description:{story:`Pause, resume, retry and open the tasks; Open resolves a task that needs you.`,...W.parameters?.docs?.description}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  render: () => <Header>
      <RunningNow tasks={TASKS} defaultOpen />
    </Header>
}`,...G.parameters?.docs?.source},description:{story:`Figma's Open frame: three running, two need you.`,...G.parameters?.docs?.description}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  name: 'Done and failed',
  render: () => <Header>
      <RunningNow tasks={FINISHED_TASKS} defaultOpen />
    </Header>
}`,...K.parameters?.docs?.source},description:{story:`Figma's Done and failed frame.`,...K.parameters?.docs?.description}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  name: 'Only paused',
  render: () => <Header>
      <RunningNow tasks={PAUSED_TASKS} defaultOpen />
    </Header>
}`,...q.parameters?.docs?.source},description:{story:`Figma's Only paused frame.`,...q.parameters?.docs?.description}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  render: () => <Header>
      <RunningNow tasks={[]} defaultOpen />
    </Header>
}`,...J.parameters?.docs?.source},description:{story:`Figma's Empty frame.`,...J.parameters?.docs?.description}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  render: () => <div style={{
    display: 'flex',
    flexWrap: 'wrap',
    gap: 16,
    alignItems: 'center'
  }}>
      <RunningNow tasks={TASKS} />
      <RunningNow tasks={[REFUND_QUEUE, REPORT, REFUND_ANA]} />
      <RunningNow tasks={[REFUND_QUEUE, REPORT]} />
      <RunningNow tasks={[TRANSLATE, {
      ...STALE,
      status: 'paused'
    }]} />
      <RunningNow tasks={[]} />
    </div>
}`,...Y.parameters?.docs?.source},description:{story:`Figma's Closed frame: the pill for each mix of tasks.`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: 'fullscreen'
  },
  render: () => <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))'
  }}>
      {(['light', 'dark'] as const).map(scheme => <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{
      background: 'var(--ds-background)',
      padding: 24
    }}>
          <Header>
            <RunningNow tasks={TASKS} defaultOpen labels={{
          tasks: \`Background tasks (\${scheme})\`
        }} />
          </Header>
        </div>)}
    </div>
}`,...X.parameters?.docs?.source}}}})))()}init_RunningNow_stories();export{K as DoneAndFailed,J as Empty,q as OnlyPaused,G as Open,W as Playground,X as Themes,Y as Triggers,Z as __namedExportsOrder,U as default};