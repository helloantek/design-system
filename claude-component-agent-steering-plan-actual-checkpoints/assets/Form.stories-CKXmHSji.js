import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,p as n}from"./iframe-BK2aRY1Y.js";import{$t as r,Q as i,_n as a,a as ee,et as o}from"./react-JnI8DcKt.js";import{n as s,t as c}from"./Button-CX6KAixo.js";import{n as l,t as u}from"./Select-3TF-o_7u.js";import{n as d,t as te}from"./Slider-CCAJAt0-.js";import{a as ne,i as f,n as p,o as m,t as h}from"./Field-C64qrFCu.js";import{i as g,t as _}from"./Input-Jne7k5_8.js";import{i as v,t as y}from"./Checkbox--uh3bmjn.js";import{r as b,t as x}from"./Switch-CKUcuvkx.js";import{n as S,t as C}from"./Alert-BXB1U2da.js";import{i as w,n as T,o as E,r as re,t as ie}from"./Card-D8AeLfWH.js";import{n as D,t as O}from"./Tooltip-BV2Adnpb.js";import{n as k,t as A}from"./Combobox-B4m0BsQP.js";import{n as j,t as M}from"./DatePicker-jQlvczd6.js";import{i as N,n as P,t as F}from"./Radio-C0BLmVoG.js";import{n as I,t as L}from"./Textarea-CBFKlzym.js";import{n as R,t as z}from"./InputOTP-U2aNT_G-.js";import{i as B,n as V,r as H}from"./Sonner-D1-RkBip.js";import{r as U,t as W}from"./Stepper-W91MsO_D.js";var G,K,q,J,Y,X,Z,Q,$;function init_Form_stories(){return(init_Form_stories=e((()=>{G=n(),r(),S(),s(),E(),v(),k(),j(),m(),g(),R(),N(),l(),d(),H(),U(),b(),I(),D(),K=t(),q=[{value:`designer`,label:`Designer`},{value:`engineer`,label:`Engineer`},{value:`pm`,label:`Product manager`}],J=[{value:`web`,label:`Web`},{value:`ios`,label:`iOS`},{value:`android`,label:`Android`},{value:`design`,label:`Design`}],Y=[{label:`Plans`,options:[{value:`free`,label:`Free`,caption:`€0`},{value:`pro`,label:`Pro`,caption:`€12`,badge:`Popular`},{value:`enterprise`,label:`Enterprise`,caption:`Contact us`,disabled:!0}]},{type:`separator`},{value:`trial`,label:`Start a 14-day trial`}],X=[[`lisbon`,`(GMT+0) Lisbon`],[`warsaw`,`(GMT+1) Warsaw`],[`new-york`,`(GMT-5) New York`],[`tokyo`,`(GMT+9) Tokyo`]].map(([e,t])=>({value:e,label:t})),Z={title:`Playground/Form`,tags:[`!autodocs`],parameters:{layout:`padded`,docs:{description:{component:`A sign-up form in a Card, made of Input, Input OTP, Date Picker, Select, Combobox, Textarea, Radio, Switch, Slider, Checkbox, Field (Field, Field Group, Field Set, Field Separator), Tooltip, Alert, Button and a toast, for trying components together before they are merged. Submit to see the validation and the submitted form data. Use the toolbar to switch brand and colour scheme.`}}}},Q={args:{variant:`default`,size:`lg`,disabled:!1},argTypes:{variant:{control:`inline-radio`,options:[`default`,`shadow`,`soft`]},size:{control:`inline-radio`,options:[`xl`,`lg`,`default`],description:`Figma Size, shared by Input, Select, Combobox and Button`}},render:function Render({variant:e,size:t,disabled:n}){let[r,s]=(0,G.useState)({}),[l,d]=(0,G.useState)(null),[m,g]=(0,G.useState)(15),[v,b]=(0,G.useState)(``),[S,E]=(0,G.useState)(0),D={variant:e,size:t,disabled:n},onSubmit=e=>{e.preventDefault();let t=new FormData(e.currentTarget),n={...Object.fromEntries(t),teams:t.getAll(`teams`)},r={};String(n.name??``).trim()||(r.name=`Enter your name`),/^\S+@\S+\.\S+$/.test(String(n.email??``))||(r.email=`Enter a valid email address`),n.role||(r.role=`Choose a role`),n.terms||(r.terms=`Accept the terms to continue`),s(r);let i=!Object.keys(r).length;d(i?n:null),i&&B.success(`Account created`,{description:`Welcome, ${n.name}`})},k=Object.keys(r).length;return(0,K.jsxs)(ie,{as:`section`,"aria-label":`Create an account`,style:{width:420},children:[(0,K.jsx)(w,{title:`Create an account`,description:`It takes a minute; you can change everything later.`,action:(0,K.jsx)(O,{content:`All fields except Name, Email, Role and the terms are optional`,children:(0,K.jsx)(c,{variant:`ghost`,size:`sm`,icon:(0,K.jsx)(o,{}),"aria-label":`Help`})})}),(0,K.jsx)(T,{children:(0,K.jsx)(`form`,{id:`sign-up`,onSubmit,noValidate:!0,children:(0,K.jsxs)(p,{children:[(0,K.jsx)(W,{"aria-label":`Sign-up steps`,variant:`bar`,current:l?3:0,steps:[{label:`Account`,error:k>0},{label:`Subscription`},{label:`Done`}]}),k>0&&(0,K.jsx)(C,{variant:`destructive`,title:`Fix ${k} ${k===1?`field`:`fields`} to continue`}),(0,K.jsx)(_,{...D,name:`name`,label:`Name`,placeholder:`Jane Doe`,leadIcon:(0,K.jsx)(i,{}),error:r.name}),(0,K.jsx)(_,{...D,name:`email`,type:`email`,label:`Email`,placeholder:`mail@domain.com`,leadIcon:(0,K.jsx)(ee,{}),caption:`We never share it`,error:r.email}),(0,K.jsx)(u,{...D,name:`role`,label:`Role`,placeholder:`Select a role`,options:q,error:r.role}),(0,K.jsx)(u,{...D,name:`teams`,label:`Teams`,placeholder:`Select teams`,options:J,multiple:!0,caption:`Pick all that apply`}),(0,K.jsx)(h,{label:`Timezone`,description:`Reminders follow it`,disabled:n,children:(0,K.jsx)(A,{variant:e,size:t,name:`timezone`,placeholder:`Search timezones`,options:X,leadIcon:(0,K.jsx)(a,{})})}),(0,K.jsx)(h,{label:`Start date`,description:`When your account opens`,disabled:n,children:(0,K.jsx)(M,{name:`start`,placeholder:`Pick a start date`},S)}),(0,K.jsx)(f,{children:`Subscription`}),(0,K.jsx)(h,{label:`Invite code`,description:`Optional: 6 digits from a teammate's invite`,disabled:n,children:(0,K.jsx)(z,{name:`invite`,groups:2,value:v,onValueChange:b})}),(0,K.jsx)(u,{...D,name:`plan`,label:`Plan`,placeholder:`Select a plan`,options:Y,defaultValue:`free`,caption:`You can change it later`}),(0,K.jsxs)(P,{name:`billing`,label:`Billing`,defaultValue:`monthly`,columns:2,disabled:n,children:[(0,K.jsx)(F,{value:`monthly`,label:`Monthly`}),(0,K.jsx)(F,{value:`yearly`,label:`Yearly`,caption:`2 months free`})]}),(0,K.jsx)(L,{variant:e,disabled:n,name:`bio`,label:`About you`,placeholder:`What do you work on?`,showCount:!0,limit:160}),(0,K.jsxs)(ne,{legend:`Notifications`,description:`You can change these any time.`,children:[(0,K.jsx)(x,{name:`updates`,label:`Product updates`,caption:`One email a month`,disabled:n}),(0,K.jsx)(te,{name:`reminder`,label:`Remind me before events`,valueText:`${m} min`,value:m,onValueChange:g,min:5,max:60,step:5,disabled:n})]}),(0,K.jsx)(y,{name:`terms`,label:`I accept the terms of service`,error:r.terms,disabled:n})]})})}),(0,K.jsxs)(re,{children:[(0,K.jsx)(c,{type:`reset`,form:`sign-up`,variant:`ghost`,size:t,disabled:n,onClick:()=>{s({}),d(null),g(15),b(``),E(e=>e+1)},children:`Reset`}),(0,K.jsx)(c,{type:`submit`,form:`sign-up`,size:t,disabled:n,children:`Create account`})]}),l&&(0,K.jsx)(T,{children:(0,K.jsx)(`pre`,{"data-testid":`submitted`,style:{margin:0,padding:12,borderRadius:4,background:`var(--ds-fill-1)`,color:`var(--ds-foreground)`,fontSize:12},children:JSON.stringify(l,null,2)})}),(0,K.jsx)(V,{})]})}},$=[`SignUp`],Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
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