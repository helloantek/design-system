import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t}from"./iframe-CcIt36Q4.js";import{Rt as n,yn as r}from"./react-BspfAMef.js";import{n as i,t as a}from"./Button-k7TwSsWb.js";import{a as o,i as s,n as c,r as l,t as u}from"./Attachment-_SSsY5NY.js";import{n as d,t as f}from"./FileIcon-BYUv2VuD.js";var p,m,h,g,_,v,y,b,x,S;function init_FileIcon_stories(){return(init_FileIcon_stories=e((()=>{n(),l(),i(),o(),d(),p=t(),m={title:`Components/File Icon`,parameters:{docs:{description:{component:"Implements the Sort UI 2.0 **File Icons** ([open in Figma](https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=1759-163672)): a file's type as a small illustration. `variant` (`archive` · `file` · `document` · `spreadsheet` · `presentation` · `pdf` · `video` · `music` · `image`), `size` (default 24 px) and `title` (without it the icon is decorative). `fileIconFor(name)` picks the variant for a file name; Attachment uses it when it has no `icon`. The outline follows the control-border token; the fills are Figma's illustration colours in both schemes."}}}},h=[`archive`,`file`,`document`,`spreadsheet`,`presentation`,`pdf`,`video`,`music`,`image`],g={args:{variant:`pdf`,size:24},argTypes:{variant:{name:`Variant`,control:`select`,options:h},size:{name:`Size`,control:`inline-radio`,options:[16,20,24,32,40,48,64],description:`Pixels; 16–40 are the Figma demo sizes`}},render:({variant:e,size:t})=>(0,p.jsx)(f,{variant:e,size:t,title:`${e} file`})},_={render:()=>(0,p.jsx)(c,{direction:`column`,"aria-label":`Files`,style:{width:`min(320px, calc(100vw - 32px))`},children:[`acme-audit.pdf`,`acme-audit.pptx`,`acme-audit.zip`,`acme-audit.xlsx`].map(e=>(0,p.jsx)(u,{style:{width:`100%`},title:e,description:`2.1 MB`,icon:(0,p.jsx)(f,{variant:s(e)}),actions:(0,p.jsx)(a,{variant:`ghost`,size:`xs`,icon:(0,p.jsx)(r,{}),"aria-label":`Download ${e}`})},e))})},v={render:()=>(0,p.jsx)(`div`,{style:{display:`flex`,flexWrap:`wrap`,gap:32},children:h.map(e=>(0,p.jsx)(f,{variant:e,title:e},e))})},y={render:()=>(0,p.jsx)(`div`,{style:{display:`flex`,alignItems:`center`,gap:32},children:[40,32,24,20,16].map(e=>(0,p.jsx)(f,{variant:`archive`,size:e,title:`Archive, ${e} px`},e))})},b={render:()=>(0,p.jsx)(`table`,{style:{borderCollapse:`collapse`,color:`var(--ds-foreground)`,fontFamily:`var(--ds-font-sans)`,fontSize:13},children:(0,p.jsx)(`tbody`,{children:[`quarterly-report.pdf`,`signups.csv`,`launch.key`,`notes.md`,`site-visit.mov`,`interview.m4a`,`whiteboard.png`,`backup.tar.gz`,`LICENSE`].map(e=>(0,p.jsxs)(`tr`,{children:[(0,p.jsx)(`td`,{style:{padding:`4px 12px 4px 0`},children:(0,p.jsx)(f,{variant:s(e)})}),(0,p.jsx)(`td`,{style:{padding:`4px 12px 4px 0`,fontFamily:`var(--ds-font-mono)`},children:e}),(0,p.jsx)(`td`,{style:{padding:4,color:`var(--ds-muted-foreground)`},children:s(e)})]},e))})})},x={parameters:{layout:`fullscreen`},render:()=>(0,p.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fit, minmax(320px, 1fr))`},children:[`light`,`dark`].map(e=>(0,p.jsx)(`div`,{"data-ds-brand":`theme-1`,"data-ds-scheme":e,style:{display:`flex`,flexWrap:`wrap`,gap:24,padding:24,background:`var(--ds-background)`},children:h.map(e=>(0,p.jsx)(f,{variant:e,size:32},e))},e))})},S=[`Playground`,`Demo`,`Types`,`Sizes`,`FromAFileName`,`Themes`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'pdf',
    size: 24
  },
  argTypes: {
    variant: {
      name: 'Variant',
      control: 'select',
      options: VARIANTS
    },
    size: {
      name: 'Size',
      control: 'inline-radio',
      options: [16, 20, 24, 32, 40, 48, 64],
      description: 'Pixels; 16–40 are the Figma demo sizes'
    }
  },
  render: ({
    variant,
    size
  }) => <FileIcon variant={variant} size={size} title={\`\${variant} file\`} />
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: () => <AttachmentGroup direction="column" aria-label="Files" style={{
    width: 'min(320px, calc(100vw - 32px))'
  }}>
      {['acme-audit.pdf', 'acme-audit.pptx', 'acme-audit.zip', 'acme-audit.xlsx'].map(name => <Attachment key={name} style={{
      width: '100%'
    }} title={name} description="2.1 MB" icon={<FileIcon variant={fileIconFor(name)} />} actions={<Button variant="ghost" size="xs" icon={<RiDownloadLine />} aria-label={\`Download \${name}\`} />} />)}
    </AttachmentGroup>
}`,..._.parameters?.docs?.source},description:{story:`Figma demo "File Icon": files on a request, each with the icon for its type.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => <div style={{
    display: 'flex',
    flexWrap: 'wrap',
    gap: 32
  }}>
      {VARIANTS.map(v => <FileIcon key={v} variant={v} title={v} />)}
    </div>
}`,...v.parameters?.docs?.source},description:{story:`Figma demo "Types": every variant.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => <div style={{
    display: 'flex',
    alignItems: 'center',
    gap: 32
  }}>
      {[40, 32, 24, 20, 16].map(s => <FileIcon key={s} variant="archive" size={s} title={\`Archive, \${s} px\`} />)}
    </div>
}`,...y.parameters?.docs?.source},description:{story:`Figma demo "Sizes": 40, 32, 24, 20 and 16 px.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => <table style={{
    borderCollapse: 'collapse',
    color: 'var(--ds-foreground)',
    fontFamily: 'var(--ds-font-sans)',
    fontSize: 13
  }}>
      <tbody>
        {['quarterly-report.pdf', 'signups.csv', 'launch.key', 'notes.md', 'site-visit.mov', 'interview.m4a', 'whiteboard.png', 'backup.tar.gz', 'LICENSE'].map(name => <tr key={name}>
            <td style={{
          padding: '4px 12px 4px 0'
        }}>
              <FileIcon variant={fileIconFor(name)} />
            </td>
            <td style={{
          padding: '4px 12px 4px 0',
          fontFamily: 'var(--ds-font-mono)'
        }}>{name}</td>
            <td style={{
          padding: 4,
          color: 'var(--ds-muted-foreground)'
        }}>{fileIconFor(name)}</td>
          </tr>)}
      </tbody>
    </table>
}`,...b.parameters?.docs?.source},description:{story:"fileIconFor: the variant for a file name's extension (`file` when it is unknown).",...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  parameters: {
    layout: 'fullscreen'
  },
  render: () => <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))'
  }}>
      {(['light', 'dark'] as const).map(scheme => <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: 24,
      padding: 24,
      background: 'var(--ds-background)'
    }}>
          {VARIANTS.map(v => <FileIcon key={v} variant={v} size={32} />)}
        </div>)}
    </div>
}`,...x.parameters?.docs?.source},description:{story:`Light and Dark: the outline follows control-border; the illustration colours stay.`,...x.parameters?.docs?.description}}}})))()}init_FileIcon_stories();export{_ as Demo,b as FromAFileName,g as Playground,y as Sizes,x as Themes,v as Types,S as __namedExportsOrder,m as default};