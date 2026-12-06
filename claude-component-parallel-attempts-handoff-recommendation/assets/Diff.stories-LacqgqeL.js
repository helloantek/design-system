import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,p as n}from"./iframe-aHN-ztYG.js";import{Zt as r,dn as i,xn as a}from"./react-DU5McEZo.js";import{n as o,t as s}from"./Button-DyYUTxUl.js";import{a as c,c as l,i as u,n as d,o as f,r as p,s as m,t as h}from"./Diff-BvKhkY7Z.js";function diffLines(e,t){let n=e.split(`
`),r=t.split(`
`),i=n.length,a=r.length,o=Array.from({length:i+1},()=>Array(a+1).fill(0));for(let e=i-1;e>=0;e--)for(let t=a-1;t>=0;t--)o[e][t]=n[e]===r[t]?o[e+1][t+1]+1:Math.max(o[e+1][t],o[e][t+1]);let s=[],c=0,l=0;for(;c<i||l<a;)c<i&&l<a&&n[c]===r[l]?(s.push({type:`context`,oldNumber:c+1,newNumber:l+1,text:n[c]}),c++,l++):l<a&&(c===i||o[c][l+1]>=o[c+1][l])?(s.push({type:`added`,newNumber:l+1,text:r[l]}),l++):(s.push({type:`removed`,oldNumber:c+1,text:n[c]}),c++);for(let e=0;e<s.length;e++){if(s[e].type===`context`)continue;let t=e;for(;t<s.length&&s[t].type!==`context`;)t++;let n=s.slice(e,t);s.splice(e,n.length,...n.filter(e=>e.type===`removed`),...n.filter(e=>e.type===`added`)),e=t-1}return s}function diffWords(e,t){let split=e=>e.match(/\w+|\s+|[^\w\s]/g)??[],n=split(e),r=split(t),i=Array.from({length:n.length+1},()=>Array(r.length+1).fill(0));for(let e=n.length-1;e>=0;e--)for(let t=r.length-1;t>=0;t--)i[e][t]=n[e]===r[t]?i[e+1][t+1]+1:Math.max(i[e+1][t],i[e][t+1]);let a=[],o=0,s=0,c=0;for(;s<n.length;)if(c<r.length&&n[s]===r[c])o+=n[s].length,s++,c++;else if(c<r.length&&i[s][c+1]>=i[s+1][c])c++;else{let e=a[a.length-1];e&&e[1]===o?e[1]+=n[s].length:a.push([o,o+n[s].length]),o+=n[s].length,s++}return a}function init_diff(){return(init_diff=e((()=>{})))()}function highlight(e){let t=[],n=``,r;for(y.lastIndex=0;r=y.exec(e);){let[i,a,o,s,c]=r,l=e.slice(y.lastIndex),u;a?u=/^\s*:/.test(l)?`constant`:`string`:o?u=`constant`:c?u=`keyword`:s&&(_.has(s)?u=`keyword`:v.has(s)||/^[A-Z]/.test(s)||n===`const`||n===`let`?u=`constant`:/^\(/.test(l)?u=`function`:/^\??:/.test(l)&&(u=`variable`)),t.push(u?(0,g.jsx)(f,{kind:u,children:i},r.index):i),i.trim()&&(n=i)}return t}function codeWithWords(e,t=[]){let n=[],r=0;for(let[i,a]of t)i>r&&n.push(...highlight(e.slice(r,i)).map((e,t)=>(0,g.jsx)(`span`,{children:e},`${r}-${t}`))),n.push((0,g.jsx)(m,{children:highlight(e.slice(i,a))},`w${i}`)),r=a;return r<e.length&&n.push(...highlight(e.slice(r)).map((e,t)=>(0,g.jsx)(`span`,{children:e},`${r}-${t}`))),n}function wordRanges(e){let t=e.map(()=>[]);for(let n=0;n<e.length;n++){if(e[n].type===`context`)continue;let r=n;for(;r<e.length&&e[r].type!==`context`;)r++;let i=e.slice(n,r).map((e,t)=>({r:e,i:n+t})).filter(e=>e.r.type===`removed`),a=e.slice(n,r).map((e,t)=>({r:e,i:n+t})).filter(e=>e.r.type===`added`);for(let e=0;e<Math.min(i.length,a.length);e++){let n=diffWords(i[e].r.text,a[e].r.text),r=diffWords(a[e].r.text,i[e].r.text),changed=(e,t)=>e.reduce((e,[t,n])=>e+n-t,0)/Math.max(1,t.trim().length);Math.min(changed(n,i[e].r.text),changed(r,a[e].r.text))>.5||(t[i[e].i]=n,t[a[e].i]=r)}n=r-1}return t}function renderRows(e,{words:t=!0}={}){let n=t?wordRanges(e):e.map(()=>[]);return e.map((e,t)=>(0,g.jsx)(u,{type:e.type,oldNumber:e.oldNumber,newNumber:e.newNumber,number:e.type===`removed`?e.oldNumber:e.newNumber,indent:e.text.length-e.text.trimStart().length,children:codeWithWords(e.text,n[t])},t))}var g,_,v,y;function init_Diff_fixtures(){return(init_Diff_fixtures=e((()=>{init_diff(),l(),g=t(),_=new Set([`const`,`let`,`var`,`for`,`of`,`in`,`if`,`else`,`return`,`export`,`function`,`new`,`await`,`async`,`import`,`from`,`continue`,`break`,`typeof`]),v=new Set([`null`,`undefined`,`true`,`false`,`string`,`number`,`boolean`]),y=/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)*\b)|([A-Za-z_$][\w$]*)|(=>|\|\||&&|[=!+*<>-])|(\s+|.)/g})))()}function lines(e){return renderRows(e.map(([e,t,n])=>({type:e,oldNumber:t,newNumber:t,text:n})))}function side(e){let t=e.map(([e,t,n])=>({type:e===`added`||e===`removed`?e:`context`,newNumber:t??void 0,oldNumber:t??void 0,text:n}));return e.map(([e,n,r],i)=>(0,x.jsx)(u,{type:e,number:e===`hunk`?void 0:n??void 0,indent:r.length-r.trimStart().length,children:e===`hunk`?r:codeWithWords(r,e===`empty`?[]:wordRanges(t)[i])},i))}var b,x,S,width,C,w,T,E,D,O,k,A,j,M,N,P,F;function init_Diff_stories(){return(init_Diff_stories=e((()=>{b=n(),r(),o(),init_diff(),l(),init_Diff_fixtures(),x=t(),S={title:`Components/Diff`,parameters:{docs:{description:{component:"Implements the Sort UI 2.0 **Diff Line** and **Diff** ([open in Figma](https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=1699-2)): a file's changes. `Diff` is the card (`title`, `icon`, `added` and `removed` counts, `numbers` `both` · `single`); `DiffLine` is a line (`type` `context` · `added` · `removed` · `empty` · `hunk`, `oldNumber`/`newNumber` or `number`, indent guides from its leading spaces); `DiffFold` (Type=Folded) is a button that shows unchanged lines; `DiffActions` (Type=Actions) holds buttons under a change; `DiffSplit` shows old and new side by side. `DiffToken` colours syntax and `DiffWord` marks a changed word. `diffLines(before, after)` and `diffWords(line, other)` compute the lines and changed words from two versions. The highlighter in the stories is a small demo, not part of the library."}}}},width=(e=520)=>({width:`min(${e}px, calc(100vw - 32px))`}),C=(0,x.jsx)(a,{}),w={args:{type:`added`,numbers:`both`,code:`  const saved = await api.save(note)`,guides:!0},argTypes:{type:{name:`Type`,control:`inline-radio`,options:[`context`,`added`,`removed`,`empty`,`hunk`]},numbers:{name:`Numbers`,control:`inline-radio`,options:[`both`,`single`]},code:{name:`Code`},guides:{name:`Indent guides`}},render:({type:e,numbers:t,code:n,guides:r})=>(0,x.jsxs)(h,{style:width(),title:`src/notes/sync.ts`,icon:C,added:1,removed:0,numbers:t,children:[(0,x.jsx)(u,{oldNumber:17,newNumber:17,number:17,indent:r?void 0:0,children:`for (const note of queue) {`}),(0,x.jsx)(u,{type:e,oldNumber:e===`added`?void 0:18,newNumber:e===`removed`?void 0:18,number:18,indent:r?n.length-n.trimStart().length:0,children:e===`hunk`?n:highlight(n)})]})},T={render:()=>(0,x.jsx)(h,{style:width(),title:`src/notes/sync.ts`,icon:C,added:5,removed:1,numbers:`single`,children:lines([[`context`,18,`  for (const note of queue) {`],[`removed`,19,`    await api.save(note)`],[`added`,19,`    const saved = await api.save(note).catch(() => null)`],[`added`,20,`    if (!saved) {`],[`added`,21,`      offline.push(note)`],[`added`,22,`      continue`],[`added`,23,`    }`],[`context`,24,`    synced.add(note.id)`],[`context`,25,`  }`]])})},E={render:()=>(0,x.jsx)(h,{style:width(600),title:`src/billing/invoice.ts`,icon:C,added:5,removed:4,children:(0,x.jsx)(c,{before:side([[`context`,4,`export function invoiceTotal(items: LineItem[]) {`],[`removed`,5,`  let total = 0`],[`removed`,6,`  for (const item of items) total += item.price`],[`removed`,7,`  return total`],[`empty`,null,``],[`context`,8,`}`],[`context`,9,`export function dueDate(issued: Date) {`],[`hunk`,null,`@@ -21,3 +22,3 @@`],[`context`,21,`export function invoiceTitle(invoice: Invoice) {`],[`removed`,22,`  return "Invoice " + invoice.number`],[`context`,23,`}`]]),after:side([[`context`,4,`export function invoiceTotal(items: LineItem[]) {`],[`added`,5,`  return items.reduce(`],[`added`,6,`    (total, item) => total + item.price * item.quantity,`],[`added`,7,`    0`],[`added`,8,`  )`],[`context`,9,`}`],[`context`,10,`export function dueDate(issued: Date) {`],[`hunk`,null,`@@ -21,3 +22,3 @@`],[`context`,22,`export function invoiceTitle(invoice: Invoice) {`],[`added`,23,"  return `Invoice ${invoice.number} · ${invoice.customer}`"],[`context`,24,`}`]])})})},D=`{
  "name": "notes-app",
  "version": "2.3.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build"
  },
  "dependencies": {
    "next": "15.4.0",
    "react": "19.1.0"
  }
}`,O=`{
  "name": "notes-app",
  "version": "2.4.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "test": "vitest"
  },
  "dependencies": {
    "next": "16.0.0",
    "react": "19.2.0"
  }
}`,k={render:()=>{let e=diffLines(D,O);return(0,x.jsx)(h,{style:width(440),title:`package.json`,icon:(0,x.jsx)(i,{}),added:e.filter(e=>e.type===`added`).length,removed:e.filter(e=>e.type===`removed`).length,children:renderRows(e)})}},A=[`import { slugify } from "./slugify"`,``,`export type Note = {`,`  id: string`,`  createdAt: Date`,`  title: string`,`  body: string`,`  updatedAt: Date`,`}`,``,`export function createNote(): Note {`,`  return {`,`    id: crypto.randomUUID(),`,`    createdAt: new Date(),`,`    title,`,`    body: "",`,`    updatedAt: new Date(),`,`  }`,`}`],j={render:function Render(){let[e,t]=(0,b.useState)([]),fold=(n,r,i)=>e.includes(n)?lines(i.map(([e,t])=>[`context`,e,t])):(0,x.jsx)(p,{label:`Show ${r} unchanged lines`,onClick:()=>t(e=>[...e,n])},`f${n}`);return(0,x.jsxs)(h,{style:width(),title:`src/notes/notes.ts`,icon:C,added:3,removed:1,numbers:`single`,children:[fold(1,5,A.slice(0,5).map((e,t)=>[t+1,e])),lines([[`context`,6,`  title: string`],[`context`,7,`  body: string`],[`added`,8,`  pinned: boolean`],[`context`,9,`  updatedAt: Date`],[`context`,10,`}`]]),fold(2,4,A.slice(9,13).map((e,t)=>[t+11,e])),lines([[`context`,15,`    title,`],[`context`,16,`    body: "",`],[`added`,17,`    pinned: false,`],[`context`,18,`    updatedAt: new Date(),`],[`context`,19,`  }`]]),fold(3,11,Array.from({length:11},(e,t)=>[t+20,t===0?`}`:``])),renderRows([{type:`context`,newNumber:32,text:`export function noteUrl(note: Note) {`},{type:`removed`,oldNumber:31,text:`  return "/notes/" + note.id`},{type:`added`,newNumber:33,text:"  return `/notes/${slugify(note.title)}-${note.id}`"},{type:`context`,newNumber:34,text:`}`}])]})}},M=[{id:`search`,rows:[{type:`removed`,oldNumber:2,text:`  const q = query.toLowerCase()`},{type:`removed`,oldNumber:3,text:`  return notes.filter((note) => note.title.toLowerCase().includes(q))`},{type:`added`,newNumber:2,text:`  const q = query.trim().toLowerCase()`},{type:`added`,newNumber:3,text:`  if (!q) return notes`},{type:`added`,newNumber:4,text:`  return notes.filter(`},{type:`added`,newNumber:5,text:`    (note) =>`},{type:`added`,newNumber:6,text:`      note.title.toLowerCase().includes(q) ||`},{type:`added`,newNumber:7,text:`      note.body.toLowerCase().includes(q)`},{type:`added`,newNumber:8,text:`  )`}]},{id:`sort`,rows:[{type:`removed`,oldNumber:7,text:`  return [...notes].sort((a, b) => b.updatedAt - a.updatedAt)`},{type:`added`,newNumber:12,text:`  return [...notes].sort(`},{type:`added`,newNumber:13,text:`    (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt`},{type:`added`,newNumber:14,text:`  )`}]}],N={render:function Render(){let[e,t]=(0,b.useState)({}),hunk=n=>{let r=e[n.id];return r?renderRows(n.rows.filter(e=>e.type===(r===`accepted`?`added`:`removed`)).map(e=>({...e,type:`context`})),{words:!1}):[...renderRows(n.rows),(0,x.jsxs)(d,{children:[(0,x.jsx)(s,{size:`xs`,onClick:()=>t(e=>({...e,[n.id]:`accepted`})),children:`Accept`}),(0,x.jsx)(s,{size:`xs`,variant:`outline`,onClick:()=>t(e=>({...e,[n.id]:`rejected`})),children:`Reject`})]},`${n.id}-actions`)]},n=M.filter(t=>!e[t.id]),count=e=>n.flatMap(e=>e.rows).filter(t=>t.type===e).length;return(0,x.jsxs)(h,{style:width(600),title:`src/notes/search.ts`,icon:C,added:count(`added`),removed:count(`removed`),numbers:`single`,children:[renderRows([{type:`context`,newNumber:1,text:`export function searchNotes(notes: Note[], query: string) {`}]),hunk(M[0]),renderRows([{type:`context`,newNumber:9,text:`}`},{type:`context`,newNumber:10,text:``},{type:`context`,newNumber:11,text:`export function sortNotes(notes: Note[]) {`}]),hunk(M[1]),renderRows([{type:`context`,newNumber:15,text:`}`}])]})}},P={parameters:{layout:`fullscreen`},render:()=>(0,x.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(340px, 1fr))`},children:[`light`,`dark`].map(e=>(0,x.jsx)(`div`,{"data-ds-brand":`theme-1`,"data-ds-scheme":e,style:{padding:24,background:`var(--ds-background)`},children:(0,x.jsxs)(h,{title:`src/notes/sync.ts (${e})`,icon:C,added:2,removed:1,numbers:`single`,children:[lines([[`context`,18,`  for (const note of queue) {`],[`removed`,19,`    await api.save(note)`],[`added`,19,`    const saved = await api.save(note).catch(() => null)`],[`added`,20,`    if (!saved) continue`]]),(0,x.jsx)(u,{type:`hunk`,children:`@@ -30,2 +31,2 @@`}),(0,x.jsx)(u,{type:`empty`}),(0,x.jsx)(p,{label:`Show 6 unchanged lines`})]})},e))})},F=[`Playground`,`Demo`,`Split`,`FromTwoVersions`,`FoldedContext`,`ReviewAnAgentsEdit`,`Themes`],w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'added',
    numbers: 'both',
    code: '  const saved = await api.save(note)',
    guides: true
  },
  argTypes: {
    type: {
      name: 'Type',
      control: 'inline-radio',
      options: ['context', 'added', 'removed', 'empty', 'hunk']
    },
    numbers: {
      name: 'Numbers',
      control: 'inline-radio',
      options: ['both', 'single']
    },
    code: {
      name: 'Code'
    },
    guides: {
      name: 'Indent guides'
    }
  },
  render: ({
    type,
    numbers,
    code,
    guides
  }) => <Diff style={width()} title="src/notes/sync.ts" icon={codeIcon} added={1} removed={0} numbers={numbers}>
      <DiffLine oldNumber={17} newNumber={17} number={17} indent={guides ? undefined : 0}>
        {'for (const note of queue) {'}
      </DiffLine>
      <DiffLine type={type} oldNumber={type === 'added' ? undefined : 18} newNumber={type === 'removed' ? undefined : 18} number={18} indent={guides ? code.length - code.trimStart().length : 0}>
        {type === 'hunk' ? code : highlight(code)}
      </DiffLine>
    </Diff>
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: () => <Diff style={width()} title="src/notes/sync.ts" icon={codeIcon} added={5} removed={1} numbers="single">
      {lines([['context', 18, '  for (const note of queue) {'], ['removed', 19, '    await api.save(note)'], ['added', 19, '    const saved = await api.save(note).catch(() => null)'], ['added', 20, '    if (!saved) {'], ['added', 21, '      offline.push(note)'], ['added', 22, '      continue'], ['added', 23, '    }'], ['context', 24, '    synced.add(note.id)'], ['context', 25, '  }']])}
    </Diff>
}`,...T.parameters?.docs?.source},description:{story:`Figma demo "Diff": a change that retries a failed save, in one column of numbers.`,...T.parameters?.docs?.description}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  render: () => <Diff style={width(600)} title="src/billing/invoice.ts" icon={codeIcon} added={5} removed={4}>
      <DiffSplit before={side([['context', 4, 'export function invoiceTotal(items: LineItem[]) {'], ['removed', 5, '  let total = 0'], ['removed', 6, '  for (const item of items) total += item.price'], ['removed', 7, '  return total'], ['empty', null, ''], ['context', 8, '}'], ['context', 9, 'export function dueDate(issued: Date) {'], ['hunk', null, '@@ -21,3 +22,3 @@'], ['context', 21, 'export function invoiceTitle(invoice: Invoice) {'], ['removed', 22, '  return "Invoice " + invoice.number'], ['context', 23, '}']])} after={side([['context', 4, 'export function invoiceTotal(items: LineItem[]) {'], ['added', 5, '  return items.reduce('], ['added', 6, '    (total, item) => total + item.price * item.quantity,'], ['added', 7, '    0'], ['added', 8, '  )'], ['context', 9, '}'], ['context', 10, 'export function dueDate(issued: Date) {'], ['hunk', null, '@@ -21,3 +22,3 @@'], ['context', 22, 'export function invoiceTitle(invoice: Invoice) {'], ['added', 23, '  return \`Invoice \${invoice.number} · \${invoice.customer}\`'], ['context', 24, '}']])} />
    </Diff>
}`,...E.parameters?.docs?.source},description:{story:`Figma demo "Split": the old file on the left, the new one on the right.`,...E.parameters?.docs?.description}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  render: () => {
    const rows = diffLines(PACKAGE_BEFORE, PACKAGE_AFTER);
    return <Diff style={width(440)} title="package.json" icon={<RiFileCodeLine />} added={rows.filter(r => r.type === 'added').length} removed={rows.filter(r => r.type === 'removed').length}>
        {renderRows(rows)}
      </Diff>;
  }
}`,...k.parameters?.docs?.source},description:{story:`Figma demo "From two versions": diffLines and diffWords compute the lines and changed words from two package.json files.`,...k.parameters?.docs?.description}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: function Render() {
    const [open, setOpen] = useState<number[]>([]);
    const fold = (id: number, count: number, hidden: [number, string][]) => open.includes(id) ? lines(hidden.map(([n, t]) => ['context', n, t])) : <DiffFold key={\`f\${id}\`} label={\`Show \${count} unchanged lines\`} onClick={() => setOpen(o => [...o, id])} />;
    return <Diff style={width()} title="src/notes/notes.ts" icon={codeIcon} added={3} removed={1} numbers="single">
        {fold(1, 5, NOTES_FILE.slice(0, 5).map((t, i) => [i + 1, t]))}
        {lines([['context', 6, '  title: string'], ['context', 7, '  body: string'], ['added', 8, '  pinned: boolean'], ['context', 9, '  updatedAt: Date'], ['context', 10, '}']])}
        {fold(2, 4, NOTES_FILE.slice(9, 13).map((t, i) => [i + 11, t]))}
        {lines([['context', 15, '    title,'], ['context', 16, '    body: "",'], ['added', 17, '    pinned: false,'], ['context', 18, '    updatedAt: new Date(),'], ['context', 19, '  }']])}
        {fold(3, 11, Array.from({
        length: 11
      }, (_, i) => [i + 20, i === 0 ? '}' : '']))}
        {renderRows([{
        type: 'context',
        newNumber: 32,
        text: 'export function noteUrl(note: Note) {'
      }, {
        type: 'removed',
        oldNumber: 31,
        text: '  return "/notes/" + note.id'
      }, {
        type: 'added',
        newNumber: 33,
        text: '  return \`/notes/\${slugify(note.title)}-\${note.id}\`'
      }, {
        type: 'context',
        newNumber: 34,
        text: '}'
      }])}
      </Diff>;
  }
}`,...j.parameters?.docs?.source},description:{story:`Figma demo "Folded context": unchanged lines stay folded until their button shows them.`,...j.parameters?.docs?.description}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  render: function Render() {
    const [decisions, setDecisions] = useState<Record<string, 'accepted' | 'rejected'>>({});
    const hunk = (h: Hunk) => {
      const decision = decisions[h.id];
      if (decision) {
        const kept = h.rows.filter(r => r.type === (decision === 'accepted' ? 'added' : 'removed'));
        return renderRows(kept.map(r => ({
          ...r,
          type: 'context'
        })), {
          words: false
        });
      }
      return [...renderRows(h.rows), <DiffActions key={\`\${h.id}-actions\`}>
          <Button size="xs" onClick={() => setDecisions(d => ({
          ...d,
          [h.id]: 'accepted'
        }))}>
            Accept
          </Button>
          <Button size="xs" variant="outline" onClick={() => setDecisions(d => ({
          ...d,
          [h.id]: 'rejected'
        }))}>
            Reject
          </Button>
        </DiffActions>];
    };
    const pending = REVIEW_HUNKS.filter(h => !decisions[h.id]);
    const count = (t: 'added' | 'removed') => pending.flatMap(h => h.rows).filter(r => r.type === t).length;
    return <Diff style={width(600)} title="src/notes/search.ts" icon={codeIcon} added={count('added')} removed={count('removed')} numbers="single">
        {renderRows([{
        type: 'context',
        newNumber: 1,
        text: 'export function searchNotes(notes: Note[], query: string) {'
      }])}
        {hunk(REVIEW_HUNKS[0])}
        {renderRows([{
        type: 'context',
        newNumber: 9,
        text: '}'
      }, {
        type: 'context',
        newNumber: 10,
        text: ''
      }, {
        type: 'context',
        newNumber: 11,
        text: 'export function sortNotes(notes: Note[]) {'
      }])}
        {hunk(REVIEW_HUNKS[1])}
        {renderRows([{
        type: 'context',
        newNumber: 15,
        text: '}'
      }])}
      </Diff>;
  }
}`,...N.parameters?.docs?.source},description:{story:`Figma demo "Review an agent's edit": accept or reject each change; the diff keeps what you chose.`,...N.parameters?.docs?.description}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: 'fullscreen'
  },
  render: () => <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))'
  }}>
      {(['light', 'dark'] as const).map(scheme => <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{
      padding: 24,
      background: 'var(--ds-background)'
    }}>
          <Diff title={\`src/notes/sync.ts (\${scheme})\`} icon={codeIcon} added={2} removed={1} numbers="single">
            {lines([['context', 18, '  for (const note of queue) {'], ['removed', 19, '    await api.save(note)'], ['added', 19, '    const saved = await api.save(note).catch(() => null)'], ['added', 20, '    if (!saved) continue']])}
            <DiffLine type="hunk">@@ -30,2 +31,2 @@</DiffLine>
            <DiffLine type="empty" />
            <DiffFold label="Show 6 unchanged lines" />
          </Diff>
        </div>)}
    </div>
}`,...P.parameters?.docs?.source},description:{story:`Light and Dark, driven only by tokens.`,...P.parameters?.docs?.description}}}})))()}init_Diff_stories();export{T as Demo,j as FoldedContext,k as FromTwoVersions,w as Playground,N as ReviewAnAgentsEdit,E as Split,P as Themes,F as __namedExportsOrder,S as default};