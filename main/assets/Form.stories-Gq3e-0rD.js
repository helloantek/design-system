import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,p as n}from"./iframe-DeDCbNK5.js";import{n as r,t as i}from"./Select-1tBEQgCM.js";import{n as a,t as ee}from"./Slider-lsnD5o4_.js";import{Pn as te,a as o,at as s,mn as c,rt as ne}from"./react-zzRbNVNl.js";import{n as l,t as u}from"./Button-CHexsMnQ.js";import{i as d,t as f}from"./Input-D5B8jzpx.js";import{i as p,t as re}from"./Checkbox-B6jnP25D.js";import{r as m,t as h}from"./Switch-DgA_WWZ4.js";import{n as g,t as _}from"./Alert-CY_Pv66U.js";import{n as v,t as y}from"./Tooltip-CFLadWnw.js";import{a as b,i as x,n as S,o as C,t as w}from"./Field-CMUDv-s9.js";import{n as T,t as ie}from"./DatePicker-zOH8Y1sW.js";import{i as E,n as D,t as O}from"./Radio-CoejSZdc.js";import{i as k,n as A,o as j,r as M,t as N}from"./Card-nESPPHCX.js";import{n as P,t as F}from"./Combobox-CyUHnIFV.js";import{n as I,t as L}from"./InputOTP-D2BQNTwO.js";import{i as R,n as z,r as B}from"./Sonner-BOjTngwZ.js";import{r as V,t as H}from"./Stepper-BBZUBEO9.js";import{n as U,t as W}from"./Textarea-CSY9gSKO.js";var G,K,q,J,Y,X,Z,Q,$;function init_Form_stories(){return(init_Form_stories=e((()=>{G=n(),c(),g(),l(),j(),p(),P(),T(),C(),d(),I(),E(),r(),a(),B(),V(),m(),U(),v(),K=t(),q=[{value:`designer`,label:`Designer`},{value:`engineer`,label:`Engineer`},{value:`pm`,label:`Product manager`}],J=[{value:`web`,label:`Web`},{value:`ios`,label:`iOS`},{value:`android`,label:`Android`},{value:`design`,label:`Design`}],Y=[{label:`Plans`,options:[{value:`free`,label:`Free`,caption:`€0`},{value:`pro`,label:`Pro`,caption:`€12`,badge:`Popular`},{value:`enterprise`,label:`Enterprise`,caption:`Contact us`,disabled:!0}]},{type:`separator`},{value:`trial`,label:`Start a 14-day trial`}],X=[[`lisbon`,`(GMT+0) Lisbon`],[`warsaw`,`(GMT+1) Warsaw`],[`new-york`,`(GMT-5) New York`],[`tokyo`,`(GMT+9) Tokyo`]].map(([e,t])=>({value:e,label:t})),Z={title:`Playground/Form`,tags:[`!autodocs`],parameters:{layout:`padded`,docs:{description:{component:`A sign-up form in a Card, made of Input, Input OTP, Date Picker, Select, Combobox, Textarea, Radio, Switch, Slider, Checkbox, Field (Field, Field Group, Field Set, Field Separator), Tooltip, Alert, Button and a toast, for trying components together before they are merged. Submit to see the validation and the submitted form data. Use the toolbar to switch brand and colour scheme.`}}}},Q={args:{variant:`default`,size:`lg`,disabled:!1},argTypes:{variant:{control:`inline-radio`,options:[`default`,`shadow`,`soft`]},size:{control:`inline-radio`,options:[`xl`,`lg`,`default`],description:`Figma Size, shared by Input, Select, Combobox and Button`}},render:function Render({variant:e,size:t,disabled:n}){let[r,a]=(0,G.useState)({}),[c,l]=(0,G.useState)(null),[d,p]=(0,G.useState)(15),[m,g]=(0,G.useState)(``),[v,C]=(0,G.useState)(0),T={variant:e,size:t,disabled:n},onSubmit=e=>{e.preventDefault();let t=new FormData(e.currentTarget),n={...Object.fromEntries(t),teams:t.getAll(`teams`)},r={};String(n.name??``).trim()||(r.name=`Enter your name`),/^\S+@\S+\.\S+$/.test(String(n.email??``))||(r.email=`Enter a valid email address`),n.role||(r.role=`Choose a role`),n.terms||(r.terms=`Accept the terms to continue`),a(r);let i=!Object.keys(r).length;l(i?n:null),i&&R.success(`Account created`,{description:`Welcome, ${n.name}`})},E=Object.keys(r).length;return(0,K.jsxs)(N,{as:`section`,"aria-label":`Create an account`,style:{width:420},children:[(0,K.jsx)(k,{title:`Create an account`,description:`It takes a minute; you can change everything later.`,action:(0,K.jsx)(y,{content:`All fields except Name, Email, Role and the terms are optional`,children:(0,K.jsx)(u,{variant:`ghost`,size:`sm`,icon:(0,K.jsx)(s,{}),"aria-label":`Help`})})}),(0,K.jsx)(A,{children:(0,K.jsx)(`form`,{id:`sign-up`,onSubmit,noValidate:!0,children:(0,K.jsxs)(S,{children:[(0,K.jsx)(H,{"aria-label":`Sign-up steps`,variant:`bar`,current:c?3:0,steps:[{label:`Account`,error:E>0},{label:`Subscription`},{label:`Done`}]}),E>0&&(0,K.jsx)(_,{variant:`destructive`,title:`Fix ${E} ${E===1?`field`:`fields`} to continue`}),(0,K.jsx)(f,{...T,name:`name`,label:`Name`,placeholder:`Jane Doe`,leadIcon:(0,K.jsx)(ne,{}),error:r.name}),(0,K.jsx)(f,{...T,name:`email`,type:`email`,label:`Email`,placeholder:`mail@domain.com`,leadIcon:(0,K.jsx)(o,{}),caption:`We never share it`,error:r.email}),(0,K.jsx)(i,{...T,name:`role`,label:`Role`,placeholder:`Select a role`,options:q,error:r.role}),(0,K.jsx)(i,{...T,name:`teams`,label:`Teams`,placeholder:`Select teams`,options:J,multiple:!0,caption:`Pick all that apply`}),(0,K.jsx)(w,{label:`Timezone`,description:`Reminders follow it`,disabled:n,children:(0,K.jsx)(F,{variant:e,size:t,name:`timezone`,placeholder:`Search timezones`,options:X,leadIcon:(0,K.jsx)(te,{})})}),(0,K.jsx)(w,{label:`Start date`,description:`When your account opens`,disabled:n,children:(0,K.jsx)(ie,{name:`start`,placeholder:`Pick a start date`},v)}),(0,K.jsx)(x,{children:`Subscription`}),(0,K.jsx)(w,{label:`Invite code`,description:`Optional: 6 digits from a teammate's invite`,disabled:n,children:(0,K.jsx)(L,{name:`invite`,groups:2,value:m,onValueChange:g})}),(0,K.jsx)(i,{...T,name:`plan`,label:`Plan`,placeholder:`Select a plan`,options:Y,defaultValue:`free`,caption:`You can change it later`}),(0,K.jsxs)(D,{name:`billing`,label:`Billing`,defaultValue:`monthly`,columns:2,disabled:n,children:[(0,K.jsx)(O,{value:`monthly`,label:`Monthly`}),(0,K.jsx)(O,{value:`yearly`,label:`Yearly`,caption:`2 months free`})]}),(0,K.jsx)(W,{variant:e,disabled:n,name:`bio`,label:`About you`,placeholder:`What do you work on?`,showCount:!0,limit:160}),(0,K.jsxs)(b,{legend:`Notifications`,description:`You can change these any time.`,children:[(0,K.jsx)(h,{name:`updates`,label:`Product updates`,caption:`One email a month`,disabled:n}),(0,K.jsx)(ee,{name:`reminder`,label:`Remind me before events`,valueText:`${d} min`,value:d,onValueChange:p,min:5,max:60,step:5,disabled:n})]}),(0,K.jsx)(re,{name:`terms`,label:`I accept the terms of service`,error:r.terms,disabled:n})]})})}),(0,K.jsxs)(M,{children:[(0,K.jsx)(u,{type:`reset`,form:`sign-up`,variant:`ghost`,size:t,disabled:n,onClick:()=>{a({}),l(null),p(15),g(``),C(e=>e+1)},children:`Reset`}),(0,K.jsx)(u,{type:`submit`,form:`sign-up`,size:t,disabled:n,children:`Create account`})]}),c&&(0,K.jsx)(A,{children:(0,K.jsx)(`pre`,{"data-testid":`submitted`,style:{margin:0,padding:12,borderRadius:4,background:`var(--ds-fill-1)`,color:`var(--ds-foreground)`,fontSize:12},children:JSON.stringify(c,null,2)})}),(0,K.jsx)(z,{})]})}},$=[`SignUp`],Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'default',
    size: 'lg',
    disabled: false
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['default', 'shadow', 'soft']
    },
    size: {
      control: 'inline-radio',
      options: ['xl', 'lg', 'default'],
      description: 'Figma Size, shared by Input, Select, Combobox and Button'
    }
  },
  render: function Render({
    variant,
    size,
    disabled
  }) {
    const [errors, setErrors] = useState<Errors>({});
    const [submitted, setSubmitted] = useState<Record<string, FormDataEntryValue | FormDataEntryValue[]> | null>(null);
    const [reminder, setReminder] = useState(15);
    const [invite, setInvite] = useState('');
    // Remounts the uncontrolled Date Picker on Reset.
    const [formKey, setFormKey] = useState(0);
    const field = {
      variant,
      size,
      disabled
    };
    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      // A multiple Select submits one entry per value.
      const data: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {
        ...Object.fromEntries(form),
        teams: form.getAll('teams')
      };
      const next: Errors = {};
      if (!String(data.name ?? '').trim()) next.name = 'Enter your name';
      if (!/^\\S+@\\S+\\.\\S+$/.test(String(data.email ?? ''))) next.email = 'Enter a valid email address';
      if (!data.role) next.role = 'Choose a role';
      if (!data.terms) next.terms = 'Accept the terms to continue';
      setErrors(next);
      const ok = !Object.keys(next).length;
      setSubmitted(ok ? data : null);
      if (ok) toast.success('Account created', {
        description: \`Welcome, \${data.name}\`
      });
    };
    const errorCount = Object.keys(errors).length;
    return <Card as="section" aria-label="Create an account" style={{
      width: 420
    }}>
        <CardHeader title="Create an account" description="It takes a minute; you can change everything later." action={<Tooltip content="All fields except Name, Email, Role and the terms are optional">
              <Button variant="ghost" size="sm" icon={<RiQuestionLine />} aria-label="Help" />
            </Tooltip>} />
        <CardContent>
          <form id="sign-up" onSubmit={onSubmit} noValidate>
            <FieldGroup>
            <Stepper aria-label="Sign-up steps" variant="bar" current={submitted ? 3 : 0} steps={[{
              label: 'Account',
              error: errorCount > 0
            }, {
              label: 'Subscription'
            }, {
              label: 'Done'
            }]} />
            {errorCount > 0 && <Alert variant="destructive" title={\`Fix \${errorCount} \${errorCount === 1 ? 'field' : 'fields'} to continue\`} />}
            <Input {...field} name="name" label="Name" placeholder="Jane Doe" leadIcon={<RiUser3Line />} error={errors.name} />
            <Input {...field} name="email" type="email" label="Email" placeholder="mail@domain.com" leadIcon={<RiAtLine />} caption="We never share it" error={errors.email} />
            <Select {...field} name="role" label="Role" placeholder="Select a role" options={roles} error={errors.role} />
            <Select {...field} name="teams" label="Teams" placeholder="Select teams" options={teams} multiple caption="Pick all that apply" />
            <Field label="Timezone" description="Reminders follow it" disabled={disabled}>
              <Combobox variant={variant} size={size} name="timezone" placeholder="Search timezones" options={timezones} leadIcon={<RiSearchLine />} />
            </Field>
            <Field label="Start date" description="When your account opens" disabled={disabled}>
              <DatePicker key={formKey} name="start" placeholder="Pick a start date" />
            </Field>
            <FieldSeparator>Subscription</FieldSeparator>
            <Field label="Invite code" description="Optional: 6 digits from a teammate's invite" disabled={disabled}>
              <InputOTP name="invite" groups={2} value={invite} onValueChange={setInvite} />
            </Field>
            <Select {...field} name="plan" label="Plan" placeholder="Select a plan" options={plans} defaultValue="free" caption="You can change it later" />
            <RadioGroup name="billing" label="Billing" defaultValue="monthly" columns={2} disabled={disabled}>
              <Radio value="monthly" label="Monthly" />
              <Radio value="yearly" label="Yearly" caption="2 months free" />
            </RadioGroup>
            <Textarea variant={variant} disabled={disabled} name="bio" label="About you" placeholder="What do you work on?" showCount limit={160} />
            <FieldSet legend="Notifications" description="You can change these any time.">
              <Switch name="updates" label="Product updates" caption="One email a month" disabled={disabled} />
              <Slider name="reminder" label="Remind me before events" valueText={\`\${reminder} min\`} value={reminder} onValueChange={setReminder} min={5} max={60} step={5} disabled={disabled} />
            </FieldSet>
            <Checkbox name="terms" label="I accept the terms of service" error={errors.terms} disabled={disabled} />
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Button type="reset" form="sign-up" variant="ghost" size={size} disabled={disabled} onClick={() => {
          setErrors({});
          setSubmitted(null);
          setReminder(15);
          setInvite('');
          setFormKey(k => k + 1);
        }}>
            Reset
          </Button>
          <Button type="submit" form="sign-up" size={size} disabled={disabled}>
            Create account
          </Button>
        </CardFooter>
        {submitted && <CardContent>
            <pre data-testid="submitted" style={{
          margin: 0,
          padding: 12,
          borderRadius: 4,
          background: 'var(--ds-fill-1)',
          color: 'var(--ds-foreground)',
          fontSize: 12
        }}>
              {JSON.stringify(submitted, null, 2)}
            </pre>
          </CardContent>}
        <Toaster />
      </Card>;
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_Form_stories();export{Q as SignUp,$ as __namedExportsOrder,Z as default};