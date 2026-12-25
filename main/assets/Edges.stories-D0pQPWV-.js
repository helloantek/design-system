import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t}from"./iframe-DeDCbNK5.js";import{n,t as r}from"./Select-1tBEQgCM.js";import{n as i,t as a}from"./Button-CHexsMnQ.js";import{i as o,t as s}from"./Popover-BCoHdbpO.js";import{f as c,h as l,o as u,t as d}from"./DropdownMenu-Qdv1K84Z.js";import{n as f,t as p}from"./Tooltip-CFLadWnw.js";import{n as m,t as h}from"./DatePicker-zOH8Y1sW.js";import{n as g,t as _}from"./Combobox-CyUHnIFV.js";import{n as v,t as y}from"./HoverCard-hWadQoEE.js";var b,x,S,C,corner,w,T;function init_Edges_stories(){return(init_Edges_stories=e((()=>{i(),g(),m(),l(),v(),o(),n(),f(),b=t(),x={title:`Playground/Popups near the edge`,tags:[`!autodocs`],parameters:{layout:`fullscreen`,docs:{description:{component:`Popups opened next to the edges of the window: each one flips to the side with room (a menu at the bottom opens upwards, a submenu at the right edge opens on the left, a tooltip on the right edge shows on the left) and shifts along its side so it stays 8 px inside the window. Select and Combobox lists also get shorter, and scroll, when neither side has room for them. Resize the window or scroll to see them follow.`}}}},S=[`Apple`,`Banana`,`Blueberry`,`Cherry`,`Grape`,`Kiwi`,`Lemon`,`Mango`,`Orange`,`Peach`,`Pear`,`Plum`].map(e=>({value:e.toLowerCase(),label:e})),C=[{value:`ann`,label:`Ann`},{value:`bob`,label:`Bob`},{value:`maximilian`,label:`Maximilian Featherstonehaugh <maximilian.featherstonehaugh@example.com>`}],corner=(e,t)=>(0,b.jsx)(`div`,{style:{position:`absolute`,display:`flex`,gap:8,...e},children:t}),w={render:()=>(0,b.jsxs)(`div`,{style:{position:`relative`,height:`100vh`,minHeight:480,overflow:`hidden`,background:`var(--ds-background)`,fontFamily:`var(--ds-font-sans)`},children:[corner({top:16,right:16},(0,b.jsx)(s,{trigger:(0,b.jsx)(a,{variant:`outline`,children:`Popover`}),title:`Popover at the top right`,description:`Centred on its trigger, it shifts left to stay inside the window.`,children:(0,b.jsx)(`p`,{style:{margin:0},children:`Its content.`})})),corner({top:`45%`,right:16},(0,b.jsx)(p,{content:`On the left: no room on the right`,side:`right`,children:(0,b.jsx)(a,{variant:`outline`,children:`Tooltip`})})),corner({bottom:16,left:16,width:200,display:`grid`},(0,b.jsx)(r,{"aria-label":`Fruit at the bottom left`,placeholder:`Fruit`,options:S})),corner({bottom:16,left:232,width:200,display:`grid`},(0,b.jsx)(_,{"aria-label":`Fruit to search`,placeholder:`Search a fruit`,options:S})),corner({bottom:16,left:448},(0,b.jsx)(h,{"aria-label":`Date at the bottom`,today:new Date(2026,10,8)})),corner({bottom:16,right:16},(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(y,{trigger:(0,b.jsx)(`a`,{href:`#card`,children:`@orbit`}),children:`The Orbit team: a card that opens upwards near the bottom.`}),(0,b.jsxs)(d,{trigger:(0,b.jsx)(a,{variant:`outline`,children:`Menu`}),align:`end`,children:[(0,b.jsx)(u,{children:`Profile`}),(0,b.jsx)(u,{children:`Billing`}),(0,b.jsxs)(c,{label:`More`,children:[(0,b.jsx)(u,{children:`Opens on the left`}),(0,b.jsx)(u,{children:`Near the right edge`})]})]})]})),corner({top:72,right:16,width:120,display:`grid`},(0,b.jsx)(_,{"aria-label":`Recipient at the right edge`,placeholder:`To`,options:C}))]})},T=[`Corners`],w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  render: () => <div style={{
    position: 'relative',
    height: '100vh',
    minHeight: 480,
    overflow: 'hidden',
    background: 'var(--ds-background)',
    fontFamily: 'var(--ds-font-sans)'
  }}>
      {corner({
      top: 16,
      right: 16
    }, <Popover trigger={<Button variant="outline">Popover</Button>} title="Popover at the top right" description="Centred on its trigger, it shifts left to stay inside the window.">
          <p style={{
        margin: 0
      }}>Its content.</p>
        </Popover>)}
      {corner({
      top: '45%',
      right: 16
    }, <Tooltip content="On the left: no room on the right" side="right">
          <Button variant="outline">Tooltip</Button>
        </Tooltip>)}
      {corner({
      bottom: 16,
      left: 16,
      width: 200,
      display: 'grid'
    }, <Select aria-label="Fruit at the bottom left" placeholder="Fruit" options={fruits} />)}
      {corner({
      bottom: 16,
      left: 232,
      width: 200,
      display: 'grid'
    }, <Combobox aria-label="Fruit to search" placeholder="Search a fruit" options={fruits} />)}
      {corner({
      bottom: 16,
      left: 448
    }, <DatePicker aria-label="Date at the bottom" today={new Date(2026, 10, 8)} />)}
      {corner({
      bottom: 16,
      right: 16
    }, <>
          <HoverCard trigger={<a href="#card">@orbit</a>}>The Orbit team: a card that opens upwards near the bottom.</HoverCard>
          <DropdownMenu trigger={<Button variant="outline">Menu</Button>} align="end">
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Billing</DropdownMenuItem>
            <DropdownMenuSub label="More">
              <DropdownMenuItem>Opens on the left</DropdownMenuItem>
              <DropdownMenuItem>Near the right edge</DropdownMenuItem>
            </DropdownMenuSub>
          </DropdownMenu>
        </>)}
      {/* Last, so the lists above stay the page's first .ds-select__menu. */}
      {corner({
      top: 72,
      right: 16,
      width: 120,
      display: 'grid'
    }, <Combobox aria-label="Recipient at the right edge" placeholder="To" options={recipients} />)}
    </div>
}`,...w.parameters?.docs?.source},description:{story:`Triggers in the corners and along the edges of the window.`,...w.parameters?.docs?.description}}}})))()}init_Edges_stories();export{w as Corners,T as __namedExportsOrder,x as default};