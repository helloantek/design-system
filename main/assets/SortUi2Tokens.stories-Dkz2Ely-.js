import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t}from"./iframe-DeDCbNK5.js";import{n,t as r}from"./theme-1-2wHT5wbQ.js";function Swatches({names:e}){return(0,i.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`repeat(auto-fill, minmax(200px, 1fr))`,gap:12},children:e.map(e=>(0,i.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`32px 1fr`,gap:8,alignItems:`center`},children:[(0,i.jsx)(`span`,{style:{width:32,height:32,borderRadius:`var(--ds-radius-sm)`,background:`var(${cssName(e)})`,boxShadow:`inset 0 0 0 1px var(--ds-border)`}}),(0,i.jsx)(`span`,{style:l,children:e})]},e))})}var i,isV2,cssName,a,o,s,c,l,section,u,d,f,p;function init_SortUi2Tokens_stories(){return(init_SortUi2Tokens_stories=e((()=>{r(),i=t(),isV2=e=>!e.includes(`/`),cssName=e=>`--ds-${e}`,a=Object.keys(n.color.light).filter(isV2),o=[[`Surfaces and text`,e=>!/^(alpha|palette|chart|syntax|sidebar)-/.test(e)],[`Palette`,e=>e.startsWith(`palette-`)],[`Alpha`,e=>e.startsWith(`alpha-`)],[`Chart`,e=>e.startsWith(`chart-`)],[`Sidebar`,e=>e.startsWith(`sidebar`)],[`Syntax`,e=>e.startsWith(`syntax-`)]],s=Object.entries(n.dimension).filter(([e])=>isV2(e)),c={title:`Foundations/Sort UI 2.0`,parameters:{layout:`fullscreen`,docs:{description:{component:"Tokens of Sort UI 2.0, generated from the Figma file into `@helloantek/ds-tokens` next to the 1.3 tokens while components migrate. Names follow Figma’s code syntax with the `--ds-` prefix: `var(--muted-foreground)` → `--ds-muted-foreground`, `calc(var(--spacing) * 2)` → `--ds-spacing-2`."}}}},l={fontFamily:`var(--ds-font-sans)`,fontSize:12,lineHeight:`16px`,color:`var(--ds-muted-foreground)`},section=(e,t)=>(0,i.jsxs)(`section`,{style:{display:`grid`,gap:12},children:[(0,i.jsx)(`h2`,{style:{margin:0,fontFamily:`var(--ds-font-sans)`,fontSize:`var(--ds-text-base)`,lineHeight:`var(--ds-text-base--line-height)`,fontWeight:`var(--ds-font-weight-medium)`,color:`var(--ds-foreground)`},children:e}),t]}),u={render:()=>(0,i.jsx)(`div`,{style:{display:`grid`,gridTemplateColumns:`1fr 1fr`},children:[`light`,`dark`].map(e=>(0,i.jsxs)(`div`,{"data-ds-brand":`theme-1`,"data-ds-scheme":e,style:{background:`var(--ds-background)`,padding:24,display:`grid`,gap:32,alignContent:`start`},children:[(0,i.jsx)(`div`,{style:l,children:e===`light`?`Light`:`Dark`}),o.map(([e,t])=>section(e,(0,i.jsx)(Swatches,{names:a.filter(t)})))]},e))})},d={render:()=>(0,i.jsxs)(`div`,{style:{padding:24,display:`grid`,gap:16,background:`var(--ds-background)`,color:`var(--ds-foreground)`,fontFamily:`var(--ds-font-sans)`},children:[s.filter(([e])=>/^text-[\w]+$/.test(e)).sort((e,t)=>e[1]-t[1]).map(([e,t])=>(0,i.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`220px 1fr`,alignItems:`baseline`,gap:16},children:[(0,i.jsxs)(`span`,{style:l,children:[e,` · `,t,`/`,n.dimension[`${e}--line-height`]]}),(0,i.jsx)(`span`,{style:{fontSize:`var(${cssName(e)})`,lineHeight:`var(${cssName(e)}--line-height)`},children:`The quick brown fox`})]},e)),(0,i.jsx)(`div`,{style:{display:`flex`,gap:24},children:Object.entries(n.fontWeight).filter(([e])=>e.startsWith(`font-weight-`)).map(([e,t])=>(0,i.jsxs)(`span`,{style:{fontWeight:t},children:[e.replace(`font-weight-`,``),` `,t]},e))})]})},f={render:()=>{let e={width:64,height:64,background:`var(--ds-card)`,boxShadow:`inset 0 0 0 1px var(--ds-border)`},t=Object.keys(n.effect).filter(e=>/^(shadow|controls|surface)-/.test(e));return(0,i.jsxs)(`div`,{style:{padding:24,display:`grid`,gap:32,background:`var(--ds-background)`},children:[section(`Radius`,(0,i.jsx)(`div`,{style:{display:`flex`,flexWrap:`wrap`,gap:16},children:s.filter(([e])=>e.startsWith(`radius-`)).sort((e,t)=>e[1]-t[1]).map(([t,n])=>(0,i.jsxs)(`div`,{style:{display:`grid`,gap:6,justifyItems:`center`},children:[(0,i.jsx)(`span`,{style:{...e,borderRadius:`var(${cssName(t)})`}}),(0,i.jsxs)(`span`,{style:l,children:[t.replace(`radius-`,``),` · `,n]})]},t))})),section(`Spacing`,(0,i.jsx)(`div`,{style:{display:`grid`,gap:4},children:s.filter(([e])=>/^spacing-/.test(e)).map(([e,t])=>(0,i.jsxs)(`div`,{style:{display:`grid`,gridTemplateColumns:`120px 1fr`,alignItems:`center`,gap:8},children:[(0,i.jsxs)(`span`,{style:l,children:[e,` · `,t]}),(0,i.jsx)(`span`,{style:{width:`var(${cssName(e)})`,height:8,background:`var(--ds-palette-blue-solid)`,borderRadius:2}})]},e))})),section(`Shadows`,(0,i.jsx)(`div`,{style:{display:`flex`,flexWrap:`wrap`,gap:24},children:t.map(e=>(0,i.jsxs)(`div`,{style:{display:`grid`,gap:8,justifyItems:`center`},children:[(0,i.jsx)(`span`,{style:{width:96,height:64,borderRadius:`var(--ds-radius-lg)`,background:`var(--ds-card)`,boxShadow:`var(${cssName(e)})`}}),(0,i.jsx)(`span`,{style:l,children:e})]},e))}))]})}},p=[`Colors`,`Typography`,`Shapes`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <div style={{
    display: 'grid',
    gridTemplateColumns: '1fr 1fr'
  }}>
      {(['light', 'dark'] as const).map(scheme => <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{
      background: 'var(--ds-background)',
      padding: 24,
      display: 'grid',
      gap: 32,
      alignContent: 'start'
    }}>
          <div style={label}>{scheme === 'light' ? 'Light' : 'Dark'}</div>
          {groups.map(([title, test]) => section(title, <Swatches names={colors.filter(test)} />))}
        </div>)}
    </div>
}`,...u.parameters?.docs?.source},description:{story:`Every colour in Light and Dark.`,...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => <div style={{
    padding: 24,
    display: 'grid',
    gap: 16,
    background: 'var(--ds-background)',
    color: 'var(--ds-foreground)',
    fontFamily: 'var(--ds-font-sans)'
  }}>
      {dims.filter(([n]) => /^text-[\\w]+$/.test(n)).sort((a, b) => a[1] - b[1]).map(([n, v]) => <div key={n} style={{
      display: 'grid',
      gridTemplateColumns: '220px 1fr',
      alignItems: 'baseline',
      gap: 16
    }}>
            <span style={label}>
              {n} · {v}/{tokens.dimension[\`\${n}--line-height\`]}
            </span>
            <span style={{
        fontSize: \`var(\${cssName(n)})\`,
        lineHeight: \`var(\${cssName(n)}--line-height)\`
      }}>The quick brown fox</span>
          </div>)}
      <div style={{
      display: 'flex',
      gap: 24
    }}>
        {Object.entries(tokens.fontWeight).filter(([n]) => n.startsWith('font-weight-')).map(([n, w]) => <span key={n} style={{
        fontWeight: w
      }}>
              {n.replace('font-weight-', '')} {w}
            </span>)}
      </div>
    </div>
}`,...d.parameters?.docs?.source},description:{story:`Text sizes with their line heights, and weights.`,...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => {
    const box: CSSProperties = {
      width: 64,
      height: 64,
      background: 'var(--ds-card)',
      boxShadow: 'inset 0 0 0 1px var(--ds-border)'
    };
    const shadows = Object.keys(tokens.effect).filter(n => /^(shadow|controls|surface)-/.test(n));
    return <div style={{
      padding: 24,
      display: 'grid',
      gap: 32,
      background: 'var(--ds-background)'
    }}>
        {section('Radius', <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 16
      }}>
            {dims.filter(([n]) => n.startsWith('radius-')).sort((a, b) => a[1] - b[1]).map(([n, v]) => <div key={n} style={{
          display: 'grid',
          gap: 6,
          justifyItems: 'center'
        }}>
                  <span style={{
            ...box,
            borderRadius: \`var(\${cssName(n)})\`
          }} />
                  <span style={label}>
                    {n.replace('radius-', '')} · {v}
                  </span>
                </div>)}
          </div>)}
        {section('Spacing', <div style={{
        display: 'grid',
        gap: 4
      }}>
            {dims.filter(([n]) => /^spacing-/.test(n)).map(([n, v]) => <div key={n} style={{
          display: 'grid',
          gridTemplateColumns: '120px 1fr',
          alignItems: 'center',
          gap: 8
        }}>
                  <span style={label}>
                    {n} · {v}
                  </span>
                  <span style={{
            width: \`var(\${cssName(n)})\`,
            height: 8,
            background: 'var(--ds-palette-blue-solid)',
            borderRadius: 2
          }} />
                </div>)}
          </div>)}
        {section('Shadows', <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 24
      }}>
            {shadows.map(n => <div key={n} style={{
          display: 'grid',
          gap: 8,
          justifyItems: 'center'
        }}>
                <span style={{
            width: 96,
            height: 64,
            borderRadius: 'var(--ds-radius-lg)',
            background: 'var(--ds-card)',
            boxShadow: \`var(\${cssName(n)})\`
          }} />
                <span style={label}>{n}</span>
              </div>)}
          </div>)}
      </div>;
  }
}`,...f.parameters?.docs?.source},description:{story:`Radius, spacing and shadows (effect styles).`,...f.parameters?.docs?.description}}}})))()}init_SortUi2Tokens_stories();export{u as Colors,f as Shapes,d as Typography,p as __namedExportsOrder,c as default};