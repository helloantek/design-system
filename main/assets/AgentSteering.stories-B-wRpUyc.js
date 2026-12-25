import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,p as n}from"./iframe-DeDCbNK5.js";import{$ as r,Bn as i,O as a,S as o,Tt as s,dn as c,mn as l,nt as u}from"./react-zzRbNVNl.js";import{n as d,t as f}from"./Badge-B4BQtSXZ.js";import{n as p,t as m}from"./Button-CHexsMnQ.js";import{n as h,r as g,t as _}from"./Kbd-DhSmY80v.js";import{n as v,t as y}from"./Spinner-C0w7COae.js";function Mark({status:e,label:t}){return(0,x.jsxs)(`span`,{className:`ds-agent-steering__mark ds-agent-steering__mark--${e}`,role:`img`,"aria-label":t,children:[e===`done`&&(0,x.jsx)(i,{"aria-hidden":!0}),(e===`paused`||e===`stopped`)&&(0,x.jsx)(r,{"aria-hidden":!0}),e===`running`&&(0,x.jsx)(y,{decorative:!0})]})}function AgentSteering({ref:e,title:t,meta:n,status:i=`running`,statusText:l,steps:d,queued:p=[],note:g,defaultNote:v=``,onNoteChange:y,onQueue:C,onInterrupt:w,onSendNow:T,onRemove:E,onPause:D,onResume:O,doneAction:k,onDoneAction:A,labels:j={},className:M,...N}){let P={...S,...j},F=(0,b.useId)(),I=(0,b.useRef)(null),[L,R]=(0,b.useState)(v),z=g??L,setNote=e=>{g===void 0&&R(e),y?.(e)},send=e=>{let t=z.trim();I.current?.focus(),t&&((e===`queue`?C:w)?.(t),setNote(``))},onKeyDown=e=>{e.key!==`Enter`||e.shiftKey||e.nativeEvent.isComposing||(e.preventDefault(),send(e.ctrlKey||e.metaKey?`interrupt`:`queue`))},B=p.length>0?Math.max(0,d.findIndex(e=>e.status===`pending`)):-1;return(0,x.jsxs)(`section`,{...N,ref:e,className:[`ds-agent-steering`,`ds-agent-steering--${i}`,M].filter(Boolean).join(` `),"aria-labelledby":`${F}-title`,children:[(0,x.jsxs)(`header`,{className:`ds-agent-steering__header`,children:[(0,x.jsx)(`span`,{className:`ds-agent-steering__avatar`,"aria-hidden":`true`,children:(0,x.jsx)(c,{})}),(0,x.jsxs)(`div`,{className:`ds-agent-steering__task`,children:[(0,x.jsx)(`h3`,{className:`ds-agent-steering__title`,id:`${F}-title`,children:t}),n!==void 0&&(0,x.jsx)(`p`,{className:`ds-agent-steering__meta`,children:n})]}),i===`done`?(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)(f,{variant:`tint`,color:`green`,children:P.done}),k!==void 0&&(0,x.jsx)(m,{variant:`outline`,size:`xs`,onClick:A,children:k})]}):(0,x.jsxs)(x.Fragment,{children:[(0,x.jsxs)(`p`,{className:`ds-agent-steering__status`,role:`status`,children:[(0,x.jsx)(`span`,{className:`ds-agent-steering__dot`}),l??P.runStatus[i]]}),i===`paused`?(0,x.jsx)(m,{variant:`outline`,size:`xs`,leadingIcon:(0,x.jsx)(o,{}),onClick:O,children:P.resume}):(0,x.jsx)(m,{variant:`outline`,size:`xs`,icon:(0,x.jsx)(r,{}),"aria-label":P.pause,onClick:D})]})]}),(0,x.jsx)(`ol`,{className:`ds-agent-steering__steps`,"aria-label":P.steps,children:d.map((e,t)=>(0,x.jsxs)(`li`,{"data-step":e.id,className:`ds-agent-steering__step ds-agent-steering__step--${e.status}`,children:[(0,x.jsxs)(`div`,{className:`ds-agent-steering__rail`,children:[(0,x.jsx)(Mark,{status:e.status,label:P.status[e.status]}),(0,x.jsx)(`span`,{className:`ds-agent-steering__connector`,"aria-hidden":`true`})]}),(0,x.jsxs)(`div`,{className:`ds-agent-steering__body`,children:[(0,x.jsxs)(`div`,{className:`ds-agent-steering__row`,children:[(0,x.jsx)(`span`,{className:`ds-agent-steering__label`,children:e.label}),e.activity!==void 0&&(0,x.jsx)(`span`,{className:`ds-agent-steering__activity`,children:e.activity}),e.time!==void 0&&(0,x.jsx)(`span`,{className:`ds-agent-steering__time`,children:e.time})]}),e.description!==void 0&&(0,x.jsx)(`p`,{className:`ds-agent-steering__description`,children:e.description}),e.note?.state===`picked-up`&&(0,x.jsxs)(`p`,{className:`ds-agent-steering__picked`,children:[(0,x.jsx)(s,{"aria-hidden":!0}),(0,x.jsxs)(`span`,{children:[P.yourNote,` `,e.note.text]}),` `,(0,x.jsx)(`span`,{className:`ds-agent-steering__activity`,children:P.pickedUp})]}),e.note?.state===`used`&&(0,x.jsxs)(`p`,{className:`ds-agent-steering__used`,children:[P.withNote,` `,e.note.text]}),t===B&&p.map(e=>(0,x.jsxs)(`div`,{className:`ds-agent-steering__queued`,role:`group`,"aria-labelledby":`${F}-${e.id}`,"data-note":e.id,children:[(0,x.jsxs)(`div`,{className:`ds-agent-steering__queued-head`,children:[(0,x.jsxs)(`p`,{className:`ds-agent-steering__queued-label`,id:`${F}-${e.id}`,children:[(0,x.jsx)(s,{"aria-hidden":!0}),P.joins]}),(0,x.jsx)(m,{variant:`ghost`,size:`xs`,onClick:()=>T?.(e.id),children:P.now}),(0,x.jsx)(m,{variant:`ghost`,size:`xs`,icon:(0,x.jsx)(u,{}),"aria-label":P.remove,onClick:()=>E?.(e.id)})]}),(0,x.jsx)(`p`,{className:`ds-agent-steering__queued-text`,children:e.text})]},e.id))]})]},e.id))}),i!==`done`&&(0,x.jsx)(`div`,{className:`ds-agent-steering__steer`,children:(0,x.jsxs)(`div`,{className:`ds-agent-steering__field`,children:[(0,x.jsx)(`textarea`,{ref:I,className:`ds-agent-steering__input`,rows:1,"aria-label":P.field,placeholder:i===`paused`?P.pausedPlaceholder:P.placeholder,value:z,onChange:e=>setNote(e.target.value),onKeyDown}),(0,x.jsxs)(`div`,{className:`ds-agent-steering__actions`,children:[(0,x.jsx)(m,{variant:`ghost`,size:`xs`,"aria-keyshortcuts":`Control+Enter Meta+Enter`,trailingIcon:(0,x.jsxs)(h,{children:[(0,x.jsx)(_,{size:`sm`,children:`Ctrl`}),(0,x.jsx)(_,{size:`sm`,icon:(0,x.jsx)(a,{}),label:`Enter`})]}),onClick:()=>send(`interrupt`),children:P.interrupt}),(0,x.jsx)(m,{size:`xs`,"aria-keyshortcuts":`Enter`,trailingIcon:(0,x.jsx)(_,{size:`sm`,variant:`inverted`,icon:(0,x.jsx)(a,{}),label:`Enter`}),onClick:()=>send(`queue`),children:P.queue})]})]})})]})}var b,x,S;function init_AgentSteering(){return(init_AgentSteering=e((()=>{l(),b=n(),d(),p(),g(),v(),x=t(),S={steps:`Steps`,pause:`Pause`,resume:`Resume`,done:`Done`,field:`Note for the agent`,placeholder:`Add a note for the agent…`,pausedPlaceholder:`Notes wait until you resume`,interrupt:`Interrupt now`,queue:`Queue for next step`,joins:`Joins the next step`,now:`Now`,remove:`Remove note`,pickedUp:`Picked up`,yourNote:`Your note:`,withNote:`With your note:`,status:{done:`Done`,running:`Running`,paused:`Paused`,stopped:`Stopped`,pending:`Not started`},runStatus:{running:`Running`,replanning:`Replanning`,paused:`Paused`}},AgentSteering.__docgenInfo={description:`Figma pattern "Agent Steering": steer an agent while it works. Write a note and queue it for the next step (Enter),
or interrupt now (Ctrl+Enter); a queued note waits under the step it will join, with Now and Remove, and once picked
up becomes part of that step. Pause and Resume sit in the header.`,methods:[],displayName:`AgentSteering`,props:{ref:{required:!1,tsType:{name:`Ref`,elements:[{name:`HTMLElement`}],raw:`Ref<HTMLElement>`},description:``},title:{required:!0,tsType:{name:`ReactNode`},description:`What the agent works on: "Update the pricing page".`},meta:{required:!1,tsType:{name:`ReactNode`},description:`Under it: the model and where it is, "Sonnet · step 2 of 5"; done, "Sonnet · 5 steps · 4:12".`},status:{required:!1,tsType:{name:`union`,raw:`'running' | 'replanning' | 'paused' | 'done'`,elements:[{name:`literal`,value:`'running'`},{name:`literal`,value:`'replanning'`},{name:`literal`,value:`'paused'`},{name:`literal`,value:`'done'`}]},description:``,defaultValue:{value:`'running'`,computed:!1}},statusText:{required:!1,tsType:{name:`ReactNode`},description:`The status in words, with the clock: "Running · 1:24". Defaults to the status's name.`},steps:{required:!0,tsType:{name:`Array`,elements:[{name:`AgentSteeringStep`}],raw:`AgentSteeringStep[]`},description:``},queued:{required:!1,tsType:{name:`Array`,elements:[{name:`AgentSteeringNote`}],raw:`AgentSteeringNote[]`},description:`Notes waiting for the next step; they show under the first step not started yet.`,defaultValue:{value:`[]`,computed:!1}},note:{required:!1,tsType:{name:`string`},description:`The note being written (controlled), or where it starts.`},defaultNote:{required:!1,tsType:{name:`string`},description:``,defaultValue:{value:`''`,computed:!1}},onNoteChange:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(note: string) => void`,signature:{arguments:[{type:{name:`string`},name:`note`}],return:{name:`void`}}},description:``},onQueue:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(note: string) => void`,signature:{arguments:[{type:{name:`string`},name:`note`}],return:{name:`void`}}},description:`Queue for next step (Enter) and Interrupt now (Ctrl+Enter or ⌘+Enter), with the note; the field then empties.`},onInterrupt:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(note: string) => void`,signature:{arguments:[{type:{name:`string`},name:`note`}],return:{name:`void`}}},description:``},onSendNow:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(id: string) => void`,signature:{arguments:[{type:{name:`string`},name:`id`}],return:{name:`void`}}},description:`A queued note's Now (send it as an interrupt) and Remove.`},onRemove:{required:!1,tsType:{name:`signature`,type:`function`,raw:`(id: string) => void`,signature:{arguments:[{type:{name:`string`},name:`id`}],return:{name:`void`}}},description:``},onPause:{required:!1,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:``},onResume:{required:!1,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:``},doneAction:{required:!1,tsType:{name:`ReactNode`},description:`Done: an Outline button in the header, "Open pull request".`},onDoneAction:{required:!1,tsType:{name:`signature`,type:`function`,raw:`() => void`,signature:{arguments:[],return:{name:`void`}}},description:``},labels:{required:!1,tsType:{name:`Partial`,elements:[{name:`AgentSteeringLabels`}],raw:`Partial<AgentSteeringLabels>`},description:`Texts, for other languages.`,defaultValue:{value:`{}`,computed:!1}}},composes:[`Omit`]}})))()}var C,w,T,E,D,O,k,DRAFTING,A,j,M,N,P;function init_AgentSteering_fixtures(){return(init_AgentSteering_fixtures=e((()=>{C=`Update the pricing page`,w=`Use the 2026 prices from the finance sheet, not the old ones`,T={id:`read`,label:`Read the current pricing page`,status:`done`,time:`6s`},E={id:`draft`,label:`Draft the new plan table`,status:`pending`},D={id:`faq`,label:`Update the FAQ`,status:`pending`},O={id:`mobile`,label:`Check the page on mobile`,status:`pending`},k={id:`pr`,label:`Open a pull request`,status:`pending`},DRAFTING=e=>[T,{...E,status:`running`,activity:`Drafting`,time:e},D,O,k],A=[{id:`prices`,text:w}],j=[T,{...E,status:`done`,time:`1:02`},{...D,status:`running`,activity:`Editing`,time:`0:12`,note:{text:`use the 2026 prices from the finance sheet`,state:`picked-up`}},O,k],M=[T,{...E,status:`stopped`,activity:`Stopped`,time:`0:52`},{id:`note`,label:`Use the 2026 prices from the finance sheet`,status:`running`,activity:`Replanning`,time:`0:03`,description:`Your note, sent as an interrupt`},D,k],N=[T,{...E,status:`paused`,activity:`Paused`},D,O,k],P=[T,{...E,status:`done`,time:`1:02`},{...D,status:`done`,time:`48s`,note:{text:`2026 prices`,state:`used`}},{...O,status:`done`,time:`1:30`},{...k,status:`done`,time:`9s`}]})))()}var F,I,L,R,clock,z,B,V,H,U,W,G,K,q,J;function init_AgentSteering_stories(){return(init_AgentSteering_stories=e((()=>{F=n(),init_AgentSteering(),init_AgentSteering_fixtures(),I=t(),L={title:`Patterns/Agent Steering`,parameters:{docs:{description:{component:"The Sort UI 2.0 pattern **Agent Steering** ([open in Figma](https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6155-3326)): steer an agent while it works. What it works on (`title`, `meta`), where it stands (`status`, `statusText`) and its `steps`. Write a note and **Queue for next step** (Enter, `onQueue`) or **Interrupt now** (Ctrl+Enter or ⌘+Enter, `onInterrupt`). A queued note (`queued`) waits under the step it will join, with Now (`onSendNow`) and Remove (`onRemove`); picked up, it becomes part of that step (`note` on the step). Pause and Resume sit in the header (`onPause`, `onResume`); done, the field goes and the header offers `doneAction`.\n\n**When to use:** giving an agent new instructions while it works, either for its next step or as an interruption now.\n**When not to use:** the agent is done or idle: a normal message is enough. Use Agent Plan to change steps before the run starts."}}}},R={width:`min(440px, calc(100vw - 32px))`},clock=e=>`${Math.floor(e/60)}:${String(e%60).padStart(2,`0`)}`,z=[{id:`read`,label:`Read the current pricing page`,activity:`Reading`},{id:`draft`,label:`Draft the new plan table`,activity:`Drafting`},{id:`faq`,label:`Update the FAQ`,activity:`Editing`},{id:`mobile`,label:`Check the page on mobile`,activity:`Checking`},{id:`pr`,label:`Open a pull request`,activity:`Opening`}],B={render:function Run(){let[e,t]=(0,F.useState)(()=>z.map((e,t)=>({id:e.id,label:e.label,status:t===0?`running`:`pending`,activity:t===0?e.activity:void 0,time:t===0?`0:00`:void 0}))),[n,r]=(0,F.useState)([]),[i,a]=(0,F.useState)(`running`),[o,s]=(0,F.useState)(0),[c,l]=(0,F.useState)(0),u=e.findIndex(e=>e.status===`running`||e.status===`paused`);(0,F.useEffect)(()=>{if(i===`paused`||i===`done`)return;let o=setTimeout(()=>{s(e=>e+1),i===`replanning`?a(`running`):c<4?(l(c+1),t(e=>e.map((e,t)=>t===u?{...e,time:clock(c+1)}:e))):(l(0),t(e=>{let t=e.findIndex((e,t)=>t>u&&e.status===`pending`);return e.map((e,r)=>{if(r===u)return{...e,status:`done`,activity:void 0,description:void 0,time:`${c+1}s`,note:e.note&&{...e.note,state:`used`}};if(r===t){let t=z.find(t=>t.id===e.id);return{...e,status:`running`,activity:t?.activity??`Working`,time:`0:00`,note:n.length?{text:n.map(e=>e.text).join(` · `),state:`picked-up`}:void 0}}return e})}),r([]),u===e.length-1&&a(`done`))},1e3);return()=>clearTimeout(o)},[i,c,u,e.length,n]);let interrupt=e=>{l(0),a(`replanning`),t(t=>{let n=t.findIndex(e=>e.status===`running`||e.status===`paused`),r=t.map((e,t)=>t===n?{...e,status:`stopped`,activity:`Stopped`}:e);return r.splice(n+1,0,{id:`note-${Date.now()}`,label:e,status:`running`,activity:`Replanning`,time:`0:00`,description:`Your note, sent as an interrupt`}),r})},d=e.filter(e=>e.status===`done`).length;return(0,I.jsx)(AgentSteering,{style:R,title:C,meta:i===`done`?`Sonnet · ${e.length} steps · ${clock(o)}`:i===`replanning`?`Sonnet · interrupted`:`Sonnet · step ${d+1} of ${e.length}`,status:i,statusText:i===`replanning`?`Replanning`:`${i===`paused`?`Paused`:`Running`} · ${clock(o)}`,steps:e,queued:n,onQueue:e=>r(t=>[...t,{id:`q-${Date.now()}`,text:e}]),onInterrupt:interrupt,onSendNow:e=>{let t=n.find(t=>t.id===e);r(t=>t.filter(t=>t.id!==e)),t&&interrupt(String(t.text))},onRemove:e=>r(t=>t.filter(t=>t.id!==e)),onPause:()=>{a(`paused`),t(e=>e.map(e=>e.status===`running`?{...e,status:`paused`,activity:`Paused`,time:void 0}:e))},onResume:()=>{a(`running`),t(e=>e.map(e=>e.status===`paused`?{...e,status:`running`,activity:z.find(t=>t.id===e.id)?.activity??`Working`}:e))},doneAction:`Open pull request`})}},V={render:()=>(0,I.jsx)(AgentSteering,{style:R,title:C,meta:`Sonnet · step 2 of 5`,statusText:`Running · 1:24`,steps:DRAFTING(`0:41`),defaultNote:w})},H={render:()=>(0,I.jsx)(AgentSteering,{style:R,title:C,meta:`Sonnet · step 2 of 5`,statusText:`Running · 1:31`,steps:DRAFTING(`0:48`),queued:A})},U={name:`Picked up`,render:()=>(0,I.jsx)(AgentSteering,{style:R,title:C,meta:`Sonnet · step 3 of 5`,statusText:`Running · 2:05`,steps:j})},W={render:()=>(0,I.jsx)(AgentSteering,{style:R,title:C,meta:`Sonnet · interrupted`,status:`replanning`,steps:M})},G={render:()=>(0,I.jsx)(AgentSteering,{style:R,title:C,meta:`Sonnet · step 2 of 5`,status:`paused`,statusText:`Paused · 3:10`,steps:N})},K={render:()=>(0,I.jsx)(AgentSteering,{style:R,title:C,meta:`Sonnet · 5 steps · 4:12`,status:`done`,steps:P,doneAction:`Open pull request`})},q={parameters:{layout:`fullscreen`},render:()=>(0,I.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(480px, 1fr))`},children:[`light`,`dark`].map(e=>(0,I.jsxs)(`div`,{"data-ds-brand":`theme-1`,"data-ds-scheme":e,style:{background:`var(--ds-background)`,padding:24,display:`grid`,gap:16,justifyItems:`start`},children:[(0,I.jsx)(AgentSteering,{style:R,title:`${C} (${e})`,meta:`Sonnet · step 2 of 5`,statusText:`Running · 1:31`,steps:DRAFTING(`0:48`),queued:A}),(0,I.jsx)(AgentSteering,{style:R,title:`${C} (${e}, picked up)`,meta:`Sonnet · step 3 of 5`,statusText:`Running · 2:05`,steps:j}),(0,I.jsx)(AgentSteering,{style:R,title:`${C} (${e}, paused)`,meta:`Sonnet · step 2 of 5`,status:`paused`,statusText:`Paused · 3:10`,steps:N}),(0,I.jsx)(AgentSteering,{style:R,title:`${C} (${e}, done)`,meta:`Sonnet · 5 steps · 4:12`,status:`done`,steps:P,doneAction:`Open pull request`})]},e))})},J=[`Playground`,`Writing`,`Queued`,`PickedUp`,`Interrupted`,`Paused`,`Done`,`Themes`],B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  render: function Run() {
    const [steps, setSteps] = useState<AgentSteeringStep[]>(() => PLAN.map((step, index) => ({
      id: step.id,
      label: step.label,
      status: index === 0 ? 'running' : 'pending',
      activity: index === 0 ? step.activity : undefined,
      time: index === 0 ? '0:00' : undefined
    })));
    const [queued, setQueued] = useState<AgentSteeringNote[]>([]);
    const [status, setStatus] = useState<AgentSteeringStatus>('running');
    const [elapsed, setElapsed] = useState(0);
    const [tick, setTick] = useState(0);
    const current = steps.findIndex(step => step.status === 'running' || step.status === 'paused');
    useEffect(() => {
      if (status === 'paused' || status === 'done') return;
      const timer = setTimeout(() => {
        setElapsed(s => s + 1);
        if (status === 'replanning') {
          setStatus('running');
          return;
        }
        if (tick < 4) {
          setTick(tick + 1);
          setSteps(all => all.map((step, index) => index === current ? {
            ...step,
            time: clock(tick + 1)
          } : step));
          return;
        }
        setTick(0);
        setSteps(all => {
          const next = all.findIndex((step, index) => index > current && step.status === 'pending');
          return all.map((step, index) => {
            if (index === current) return {
              ...step,
              status: 'done',
              activity: undefined,
              description: undefined,
              time: \`\${tick + 1}s\`,
              note: step.note && {
                ...step.note,
                state: 'used'
              }
            };
            if (index === next) {
              const plan = PLAN.find(p => p.id === step.id);
              return {
                ...step,
                status: 'running',
                activity: plan?.activity ?? 'Working',
                time: '0:00',
                note: queued.length ? {
                  text: queued.map(q => q.text).join(' · '),
                  state: 'picked-up'
                } : undefined
              };
            }
            return step;
          });
        });
        setQueued([]);
        if (current === steps.length - 1) setStatus('done');
      }, 1000);
      return () => clearTimeout(timer);
    }, [status, tick, current, steps.length, queued]);
    const interrupt = (text: string) => {
      setTick(0);
      setStatus('replanning');
      setSteps(all => {
        const at = all.findIndex(step => step.status === 'running' || step.status === 'paused');
        const stopped = all.map((step, index) => index === at ? {
          ...step,
          status: 'stopped' as const,
          activity: 'Stopped'
        } : step);
        stopped.splice(at + 1, 0, {
          id: \`note-\${Date.now()}\`,
          label: text,
          status: 'running',
          activity: 'Replanning',
          time: '0:00',
          description: 'Your note, sent as an interrupt'
        });
        return stopped;
      });
    };
    const done = steps.filter(step => step.status === 'done').length;
    return <AgentSteering style={WIDTH} title={TITLE} meta={status === 'done' ? \`Sonnet · \${steps.length} steps · \${clock(elapsed)}\` : status === 'replanning' ? 'Sonnet · interrupted' : \`Sonnet · step \${done + 1} of \${steps.length}\`} status={status} statusText={status === 'replanning' ? 'Replanning' : \`\${status === 'paused' ? 'Paused' : 'Running'} · \${clock(elapsed)}\`} steps={steps} queued={queued} onQueue={text => setQueued(all => [...all, {
      id: \`q-\${Date.now()}\`,
      text
    }])} onInterrupt={interrupt} onSendNow={id => {
      const item = queued.find(q => q.id === id);
      setQueued(all => all.filter(q => q.id !== id));
      if (item) interrupt(String(item.text));
    }} onRemove={id => setQueued(all => all.filter(q => q.id !== id))} onPause={() => {
      setStatus('paused');
      setSteps(all => all.map(step => step.status === 'running' ? {
        ...step,
        status: 'paused',
        activity: 'Paused',
        time: undefined
      } : step));
    }} onResume={() => {
      setStatus('running');
      setSteps(all => all.map(step => step.status === 'paused' ? {
        ...step,
        status: 'running',
        activity: PLAN.find(p => p.id === step.id)?.activity ?? 'Working'
      } : step));
    }} doneAction="Open pull request" />;
  }
}`,...B.parameters?.docs?.source},description:{story:`A run that steps on every 5 seconds. Queue a note (Enter) and the next step picks it up; Interrupt now (Ctrl+Enter)
stops the step and runs your note first; Pause holds it.`,...B.parameters?.docs?.description}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · step 2 of 5" statusText="Running · 1:24" steps={DRAFTING('0:41')} defaultNote={NOTE} />
}`,...V.parameters?.docs?.source},description:{story:`Writing a note: queue it for the next step, or interrupt now.`,...V.parameters?.docs?.description}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · step 2 of 5" statusText="Running · 1:31" steps={DRAFTING('0:48')} queued={QUEUED} />
}`,...H.parameters?.docs?.source},description:{story:`Queued: the note waits under the step it will join.`,...H.parameters?.docs?.description}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  name: 'Picked up',
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · step 3 of 5" statusText="Running · 2:05" steps={PICKED_UP} />
}`,...U.parameters?.docs?.source},description:{story:`Picked up: the note becomes part of the step.`,...U.parameters?.docs?.description}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · interrupted" status="replanning" steps={INTERRUPTED} />
}`,...W.parameters?.docs?.source},description:{story:`Interrupted: the step stops, your note runs first.`,...W.parameters?.docs?.description}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · step 2 of 5" status="paused" statusText="Paused · 3:10" steps={PAUSED} />
}`,...G.parameters?.docs?.source},description:{story:`Paused: notes still queue; Resume in the header.`,...G.parameters?.docs?.description}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  render: () => <AgentSteering style={WIDTH} title={TITLE} meta="Sonnet · 5 steps · 4:12" status="done" steps={DONE} doneAction="Open pull request" />
}`,...K.parameters?.docs?.source},description:{story:`Done: no field; the notes it used stay with their steps.`,...K.parameters?.docs?.description}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: 'fullscreen'
  },
  render: () => <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))'
  }}>
      {(['light', 'dark'] as const).map(scheme => <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{
      background: 'var(--ds-background)',
      padding: 24,
      display: 'grid',
      gap: 16,
      justifyItems: 'start'
    }}>
          <AgentSteering style={WIDTH} title={\`\${TITLE} (\${scheme})\`} meta="Sonnet · step 2 of 5" statusText="Running · 1:31" steps={DRAFTING('0:48')} queued={QUEUED} />
          <AgentSteering style={WIDTH} title={\`\${TITLE} (\${scheme}, picked up)\`} meta="Sonnet · step 3 of 5" statusText="Running · 2:05" steps={PICKED_UP} />
          <AgentSteering style={WIDTH} title={\`\${TITLE} (\${scheme}, paused)\`} meta="Sonnet · step 2 of 5" status="paused" statusText="Paused · 3:10" steps={PAUSED} />
          <AgentSteering style={WIDTH} title={\`\${TITLE} (\${scheme}, done)\`} meta="Sonnet · 5 steps · 4:12" status="done" steps={DONE} doneAction="Open pull request" />
        </div>)}
    </div>
}`,...q.parameters?.docs?.source}}}})))()}init_AgentSteering_stories();export{K as Done,W as Interrupted,G as Paused,U as PickedUp,B as Playground,H as Queued,q as Themes,V as Writing,J as __namedExportsOrder,L as default};