// Interaction tests every adapter must pass: the React Storybook runs them in storybook-interactions.mjs, the Angular
// one in adapter-parity.mjs. Each test gets the Playwright page and the Storybook's base URL; story ids and args are
// the same in both Storybooks (ADR 0002).
import assert from 'node:assert/strict';

// React updates the DOM during the event; Angular (zoneless) on the next tick. After an action, wait for the state
// rather than read it at once: `settles(read, expected)` retries `read` for up to 2 s, then asserts.
export async function settles(read, expected, message) {
  let actual;
  for (const end = Date.now() + 2000; Date.now() < end; await new Promise((r) => setTimeout(r, 50))) {
    actual = await read();
    try {
      assert.deepEqual(actual, expected);
      return;
    } catch {}
  }
  assert.deepEqual(actual, expected, message);
}

// Select (WAI-ARIA select-only combobox): open a story and read what the combobox exposes after each step. `press`,
// `type` and `tick` let the adapter render after an action (Angular renders on the next frame).
const selectHelpers = (page, base) => {
  const tick = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const combobox = page.locator('[role="combobox"]').first();
  return {
    tick,
    combobox,
    listbox: page.locator('[role="listbox"]').first(),
    open: async (id, args = '') => {
      await page.goto(`${base}/iframe.html?id=${id}&viewMode=story${args ? `&args=${args}` : ''}`);
      await page.waitForSelector('#storybook-root [role="combobox"]');
      await tick();
    },
    press: async (key) => {
      await page.keyboard.press(key);
      await tick();
    },
    type: async (text, options) => {
      await page.keyboard.type(text, options);
      await tick();
    },
    state: async () => ({
      expanded: await combobox.getAttribute('aria-expanded'),
      active: await combobox.evaluate((el) => {
        const id = el.getAttribute('aria-activedescendant');
        return id ? document.getElementById(id)?.querySelector('.ds-select__label')?.textContent : null;
      }),
      value: await combobox.locator('.ds-select__value').textContent(),
      focused: await combobox.evaluate((el) => document.activeElement === el),
    }),
  };
};

// Escape closes a <dialog> at once, but its close event comes a task later. Opened again before then, the dialog
// must stay open: the late close event is not a close. Returns how many of `times` reopens were lost.
export async function reopenAfterEscape(page, url, times = 5) {
  let lost = 0;
  for (let i = 0; i < times; i++) {
    await page.goto(url);
    const trigger = page.locator('[aria-haspopup="dialog"]').first();
    await trigger.click();
    await page.waitForFunction(() => document.querySelector('dialog')?.open);
    await page.evaluate(async () => {
      document.querySelector('dialog').requestClose();
      await new Promise((resolve) => queueMicrotask(resolve));
      document.querySelector('[aria-haspopup="dialog"]').click();
    });
    await page.evaluate(() => new Promise((resolve) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(resolve)), 100)));
    const open = await page.evaluate(() => {
      const dialog = document.querySelector('dialog');
      return dialog.open && dialog.contains(document.activeElement);
    });
    if (!open) lost++;
  }
  return lost;
}

// The same race with real keys: Escape, then Enter on the trigger (where focus goes back as the dialog closes), sent
// back to back over CDP with nothing awaited between them, so both reach the page before the close event's task.
export async function reopenAfterEscapeKeys(page, url, times = 5) {
  const cdp = await page.context().newCDPSession(page);
  const key = (type, key, code) => {
    const vk = { Escape: 27, Enter: 13 }[key];
    return cdp.send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, ...(type === 'keyDown' && key === 'Enter' ? { text: '\r' } : {}) });
  };
  let lost = 0;
  try {
    for (let i = 0; i < times; i++) {
      await page.goto(url);
      const trigger = page.locator('[aria-haspopup="dialog"]').first();
      await trigger.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.querySelector('dialog')?.open && document.querySelector('dialog').contains(document.activeElement));
      await Promise.all([key('keyDown', 'Escape', 'Escape'), key('keyUp', 'Escape', 'Escape'), key('keyDown', 'Enter', 'Enter'), key('keyUp', 'Enter', 'Enter')]);
      await page.evaluate(() => new Promise((resolve) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(resolve)), 100)));
      const open = await page.evaluate(() => {
        const dialog = document.querySelector('dialog');
        return dialog.open && dialog.contains(document.activeElement);
      });
      if (!open) lost++;
    }
  } finally {
    await cdp.detach();
  }
  return lost;
}

// Dropdown Menu (WAI-ARIA menu button): open a story whose menu starts open and close it with a click on its button.
const menuHelpers = (page, base) => ({
  menuButton: async (id, name) => {
    await page.goto(`${base}/iframe.html?id=${id}&viewMode=story`);
    const trigger = page.getByRole('button', { name, exact: true });
    await trigger.click();
    await settles(() => trigger.getAttribute('aria-expanded'), 'false', 'a click on the open menu button closes it');
    return trigger;
  },
  focusedItem: () => page.evaluate(() => document.activeElement?.querySelector('.ds-dropdown__text')?.textContent ?? document.activeElement?.tagName),
  rootMenu: page.locator('#storybook-root [role="menu"]').first(),
});

export const sharedTests = {
  'badge: the close icon is a named button that removes the badge': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-badge--playground&viewMode=story&args=closeIcon:!true;label:Design`);
    const remove = page.getByRole('button', { name: 'Remove Design' });
    await remove.waitFor();
    await page.keyboard.press('Tab');
    assert.equal(await remove.evaluate((el) => document.activeElement === el), true, 'reachable with Tab');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Show the badge again' }).waitFor();
    await settles(() => page.locator('.ds-badge').count(), 0);
  },
  'button: a native button of type "button"; disabled is native; an icon-only button is named by aria-label': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-button--playground&viewMode=story&args=label:Save;badge:`);
    const save = page.getByRole('button', { name: 'Save' });
    await save.waitFor();
    assert.equal(await save.getAttribute('type'), 'button', 'never submits a form by accident');
    assert.equal(await save.locator('.ds-button__badge').count(), 0, 'an empty badge is not drawn');
    await page.goto(`${base}/iframe.html?id=components-button--playground&viewMode=story&args=disabled:!true`);
    await page.locator('.ds-button').waitFor();
    assert.equal(await page.locator('.ds-button').isDisabled(), true);
    await page.goto(`${base}/iframe.html?id=components-button--icon-only&viewMode=story`);
    const icon = page.getByRole('button', { name: 'Button' });
    await icon.waitFor();
    assert.match(await icon.getAttribute('class'), /ds-button--icon-only/);
    assert.equal(await icon.locator('.ds-button__label').count(), 0);
  },
  'checkbox: label click and Space toggle; disabled does not; error is described': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-checkbox--with-descriptions&viewMode=story`);
    const onboarding = page.getByRole('checkbox', { name: 'User onboarding emails' });
    assert.equal(await onboarding.isChecked(), false);
    await page.getByText('User onboarding emails').click();
    await settles(() => onboarding.isChecked(), true, 'the label toggles the checkbox');
    await page.keyboard.press('Space');
    await settles(() => onboarding.isChecked(), false, 'Space toggles it');
    assert.match(await onboarding.getAttribute('aria-describedby'), /caption/, 'the description describes it');
    const disabled = page.getByRole('checkbox', { name: 'Product update notifications' });
    await page.getByText('Product update notifications').click({ force: true });
    assert.equal(await disabled.isChecked(), false, 'a disabled checkbox ignores its label');
    await page.goto(`${base}/iframe.html?id=components-checkbox--themes&viewMode=story`);
    const terms = page.getByRole('checkbox', { name: 'Accept the terms' }).first();
    assert.equal(await terms.getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator(`#${await terms.getAttribute('aria-describedby')}`).textContent(), 'This field is required.');
  },
  'checkbox: a click anywhere on a choice card toggles it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-checkbox--choice-cards&viewMode=story`);
    const storage = page.getByRole('checkbox', { name: 'Extra storage' });
    const card = page.locator('.ds-field--card').first();
    const box = await card.boundingBox();
    await page.mouse.click(box.x + box.width - 12, box.y + box.height - 8);
    await settles(() => storage.isChecked(), true, 'the card corner toggles it');
    await page.mouse.move(0, 0);
    await settles(() => card.evaluate((el) => getComputedStyle(el).backgroundColor), 'rgba(115, 115, 115, 0.05)', 'a checked card is filled');
    assert.match(await storage.getAttribute('aria-describedby'), /caption/, 'the name is the title; the description describes it');
  },
  'checkbox: nested parent is indeterminate and sets its children': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-checkbox--nested&viewMode=story`);
    const parent = page.getByRole('checkbox', { name: 'Push notifications' });
    const mixed = () => parent.evaluate((el) => el.indeterminate);
    assert.equal(await mixed(), true, 'one child of three checked');
    await parent.click();
    await settles(mixed, false);
    await settles(() => parent.isChecked(), true);
    for (const name of ['Direct messages', 'Mentions', 'Comments on your posts']) await settles(() => page.getByRole('checkbox', { name }).isChecked(), true);
    await page.getByRole('checkbox', { name: 'Mentions' }).click();
    await settles(mixed, true, 'unchecking a child makes the parent mixed again');
  },
  'input: the label and the blocks name and describe it; a click in the box focuses it; loading is busy; the character count and Clear follow the value': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-input--input-group-alignment&viewMode=story`);
    const client = page.getByRole('textbox', { name: 'Client' });
    await client.waitFor();
    const project = page.getByRole('textbox', { name: 'Project' });
    assert.equal(await page.locator(`[id="${await project.getAttribute('aria-describedby')}"]`).textContent(), 'Shown on the invoice PDF', 'Block end describes it');
    const box = page.locator('.ds-input').nth(2);
    const rect = await box.boundingBox();
    await page.mouse.click(rect.x + rect.width - 4, rect.y + rect.height - 4);
    assert.equal(await client.evaluate((el) => document.activeElement === el), true, 'a click on the box padding focuses the input');
    await page.goto(`${base}/iframe.html?id=components-input--input-group-status&viewMode=story`);
    const workspace = page.getByRole('textbox', { name: 'Workspace' });
    await workspace.waitFor();
    assert.equal(await workspace.getAttribute('aria-busy'), 'true');
    const name = page.getByRole('textbox', { name: 'Display name' });
    assert.equal(await page.locator(`[id="${await name.getAttribute('aria-describedby')}"]`).textContent(), 'Shown on your profile and comments.');
    await name.fill('Ada');
    await settles(() => page.locator('.ds-input__affix--end').last().textContent(), '3/24', 'the count follows the value');
    await page.getByRole('button', { name: 'Clear' }).click();
    await settles(() => name.inputValue(), '');
    await settles(() => page.getByRole('button', { name: 'Clear' }).count(), 0, 'Clear goes with the text');
    await page.goto(`${base}/iframe.html?id=components-input--playground&viewMode=story&args=error:Wrong;disabled:!true`);
    const field = page.getByRole('textbox', { name: 'Label' });
    await field.waitFor();
    assert.equal(await field.getAttribute('aria-invalid'), 'true');
    assert.equal(await field.isDisabled(), true);
  },
  'tooltip: describes its trigger; Tab shows it at once, Escape hides it; hover shows it after the delay and keeps it over the tooltip': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-tooltip--default&viewMode=story`);
    const button = page.getByRole('button', { name: 'Refund' });
    await button.waitFor();
    const tip = page.getByRole('tooltip', { includeHidden: true });
    assert.equal(await tip.isVisible(), false, 'hidden at first');
    await settles(async () => (await button.getAttribute('aria-describedby')) === (await tip.getAttribute('id')), true, 'the tooltip describes the button');
    await page.keyboard.press('Tab');
    await settles(() => tip.isVisible(), true, 'keyboard focus shows it at once');
    assert.equal((await tip.textContent()).trim(), 'Refund this payment');
    await page.keyboard.press('Escape');
    await settles(() => tip.isVisible(), false, 'Escape hides it');
    await button.blur();
    // Start the pointer away from the button: an earlier test may have left it where the button now is.
    await page.mouse.move(0, 0);
    await button.hover();
    assert.equal(await tip.isVisible(), false, 'not before the delay');
    await tip.waitFor({ state: 'visible', timeout: 2000 });
    const box = await tip.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
    await page.waitForTimeout(100);
    assert.equal(await tip.isVisible(), true, 'it stays while the pointer is over it');
    await page.mouse.move(0, 0);
    await settles(() => tip.isVisible(), false, 'leaving hides it');
    await button.click();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(100);
    assert.equal(await tip.isVisible(), false, 'a click does not show it');
  },
  'dialog: the trigger opens a named, described modal with focus inside; Escape, the Close button, a footer button and the backdrop close it; focus returns': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-dialog--playground&viewMode=story`);
    const trigger = page.getByRole('button', { name: 'Open dialog' });
    await trigger.waitFor();
    assert.equal(await trigger.getAttribute('aria-haspopup'), 'dialog');
    assert.equal(await page.getByRole('dialog').count(), 0, 'closed at first');
    const dialog = page.getByRole('dialog', { name: 'Dialog title' });
    const open = async () => {
      await trigger.click();
      await dialog.waitFor();
    };
    const closesWith = async (how, message) => {
      await open();
      await how();
      await dialog.waitFor({ state: 'hidden' });
      await settles(() => trigger.evaluate((el) => el === document.activeElement), true, `${message}: focus returns to the trigger`);
    };
    await open();
    assert.equal(await dialog.evaluate((el) => el.matches(':modal')), true, 'a modal dialog');
    assert.match(await dialog.evaluate((el) => document.getElementById(el.getAttribute('aria-describedby')).textContent), /what this dialog does/, 'the description describes it');
    assert.equal(await dialog.evaluate((el) => el.contains(document.activeElement)), true, 'focus moves inside');
    assert.equal(await dialog.evaluate((el) => el.offsetWidth), 448, 'Figma width');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await settles(() => trigger.evaluate((el) => el === document.activeElement), true, 'Escape: focus returns to the trigger');
    await closesWith(() => dialog.getByRole('button', { name: 'Close' }).click(), 'Close');
    await closesWith(() => dialog.getByRole('button', { name: 'Cancel' }).click(), 'Cancel');
    await closesWith(() => page.mouse.click(5, 5), 'the backdrop');
    await open();
    await dialog.getByText('Dialog content').click();
    await page.waitForTimeout(100);
    assert.equal(await dialog.isVisible(), true, 'a click inside keeps it open');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
  },
  'dialog: opened again right after Escape, it stays open with focus inside (the late close event is not a close)': async (page, base) => {
    assert.equal(await reopenAfterEscape(page, `${base}/iframe.html?id=components-dialog--playground&viewMode=story`), 0);
  },
  'dialog, sheet, drawer: Escape and Enter on the trigger pressed back to back (CDP key events) leave it open with focus inside': async (page, base) => {
    for (const name of ['dialog', 'sheet', 'drawer']) {
      assert.equal(await reopenAfterEscapeKeys(page, `${base}/iframe.html?id=components-${name}--playground&viewMode=story`), 0, name);
    }
  },
  'approval card: a named card; Esc denies and folds it to a status line with Undo, which brings it back; Enter approves; the approving card is busy': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-approval-card--high-risk&viewMode=story`);
    const card = page.getByRole('article', { name: 'Delete 3 stale branches' });
    await card.waitFor();
    assert.equal(await card.getByRole('button', { name: /Deny/ }).getAttribute('aria-keyshortcuts'), 'Escape');
    assert.equal(await card.getByRole('timer').textContent(), 'Denies itself in 0:45');
    await card.getByText('All three were merged').click();
    await page.keyboard.press('Escape');
    const line = page.getByRole('status').filter({ hasText: 'Denied · Delete 3 stale branches' });
    await line.waitFor();
    await line.getByRole('button', { name: 'Undo' }).click();
    await card.getByRole('timer').waitFor();
    await card.getByText('All three were merged').click();
    await page.keyboard.press('Enter');
    await page.getByRole('status').filter({ hasText: 'Approved · Delete 3 stale branches' }).waitFor();
    await page.goto(`${base}/iframe.html?id=patterns-approval-card--approving&viewMode=story`);
    const busy = page.getByRole('article', { name: 'Send the October newsletter' });
    await busy.waitFor();
    assert.equal(await busy.getAttribute('aria-busy'), 'true');
    assert.equal(await busy.locator('.ds-approval-card__recipients [aria-hidden="true"] .ds-avatar').count(), 4, 'four avatars, hidden from screen readers');
  },
  'tool call: the line is a button that opens the arguments and result (aria-expanded); a failed call starts open with Retry; a group folds to one line and opens to its calls': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-tool-call-card--done-open&viewMode=story`);
    const trigger = page.getByRole('button', { name: /query_deals/ });
    await trigger.waitFor();
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(await page.getByRole('heading', { name: 'Arguments' }).isVisible(), true);
    assert.equal(await page.getByRole('button', { name: 'Copy arguments' }).count(), 1, 'each section has a named Copy button');
    await trigger.focus();
    await page.keyboard.press('Enter');
    await settles(() => trigger.getAttribute('aria-expanded'), 'false', 'Enter closes it');
    assert.equal(await page.getByRole('heading', { name: 'Arguments' }).isVisible(), false);
    await page.keyboard.press('Space');
    await settles(() => trigger.getAttribute('aria-expanded'), 'true', 'Space opens it');
    await page.goto(`${base}/iframe.html?id=patterns-tool-call-card--failed&viewMode=story`);
    await page.getByRole('button', { name: 'Retry' }).waitFor();
    assert.equal(await page.getByRole('button', { name: /send_email/ }).getAttribute('aria-expanded'), 'true', 'a failed call starts open');
    assert.equal(await page.getByRole('img', { name: 'failed' }).count(), 1, 'the status is named');
    await page.goto(`${base}/iframe.html?id=patterns-tool-call-card--folded&viewMode=story`);
    const group = page.getByRole('button', { name: /Used 4 tools/ });
    await group.waitFor();
    assert.equal(await group.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.getByRole('button', { name: /search_web/ }).isVisible(), false, 'folded: the calls are hidden');
    await group.click();
    await page.getByRole('button', { name: /4 tool calls/ }).waitFor();
    assert.equal(await page.getByRole('button', { name: /search_web/ }).isVisible(), true);
    await page.goto(`${base}/iframe.html?id=patterns-tool-call-card--group&viewMode=story`);
    await page.getByRole('button', { name: /4 tool calls · 2.4 s · 1 failed/ }).waitFor();
  },
  'permission request: a named card; the duration is a toggle group and names the Allow button; pressing the chosen duration keeps it; a destructive right allows only once; Esc denies, Enter allows; the answer is one status line with Revoke': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-permission-request--request&viewMode=story`);
    const card = page.getByRole('article', { name: 'Support agent wants to read #billing' });
    await card.waitFor();
    const group = card.getByRole('group', { name: 'For how long' });
    assert.equal(await group.getByRole('button', { name: '1 hour' }).getAttribute('aria-pressed'), 'true', '1 hour by default');
    await group.getByRole('button', { name: 'Always' }).click();
    await card.getByRole('button', { name: /Allow always/ }).waitFor();
    await group.getByRole('button', { name: 'Always' }).click();
    await settles(() => group.getByRole('button', { name: 'Always' }).getAttribute('aria-pressed'), 'true', 'pressing the chosen duration keeps it');
    assert.equal(await card.getByRole('list', { name: 'It can', exact: true }).getByRole('listitem').count(), 2);
    await card.getByText('To answer Ana Silva').click();
    await page.keyboard.press('Enter');
    await page.getByRole('status').filter({ hasText: 'Allowed always · read #billing' }).waitFor();
    await page.getByRole('button', { name: 'Revoke' }).click();
    await page.getByRole('article', { name: 'Support agent wants to read #billing' }).getByRole('button', { name: /Deny/ }).focus();
    await page.keyboard.press('Escape');
    await page.getByRole('status').filter({ hasText: 'Denied · read #billing' }).waitFor();
    await page.goto(`${base}/iframe.html?id=patterns-permission-request--destructive&viewMode=story`);
    const destructive = page.getByRole('article', { name: 'Ops agent wants to delete 14 files' });
    await destructive.waitFor();
    assert.equal(await destructive.getByRole('button', { name: '1 hour' }).isDisabled(), true, 'only once for a destructive right');
    assert.equal(await destructive.getByRole('button', { name: /Allow once/ }).count(), 1);
    assert.equal(await destructive.getByRole('list', { name: 'Files' }).getByRole('listitem').count(), 3);
  },
  'decision card: the question names the card and its answers; the recommended one starts highlighted; a number key or a click answers; the last row sends your own words with Enter; the pager wraps round; Later folds it and Answer opens it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-decision-card--questions&viewMode=story`);
    const card = page.getByRole('region', { name: 'Which plan should the new team start on?' });
    await card.waitFor();
    const answers = card.getByRole('group', { name: 'Which plan should the new team start on?' });
    assert.equal(await answers.getByRole('button', { name: /Team/ }).getAttribute('aria-keyshortcuts'), '2');
    assert.match(await answers.getByRole('button', { name: /Team/ }).getAttribute('class'), /ds-decision__option--active/, 'the recommended answer starts highlighted');
    await card.getByText('Onboarding').click();
    await page.keyboard.press('3');
    await page.getByRole('status').filter({ hasText: 'Answered: Enterprise' }).waitFor();
    await answers.getByRole('button', { name: /Starter/ }).click();
    await page.getByRole('status').filter({ hasText: 'Answered: Starter' }).waitFor();
    const other = card.getByRole('textbox', { name: 'Something else' });
    assert.equal(await other.getAttribute('aria-keyshortcuts'), '4');
    await other.fill('Ask the team first');
    await page.keyboard.press('Enter');
    await page.getByRole('status').filter({ hasText: 'Answered: “Ask the team first”' }).waitFor();
    await settles(() => other.inputValue(), '', 'sending clears the row');
    await card.getByRole('button', { name: 'Previous question' }).click();
    await page.getByRole('region', { name: 'Who should own billing?' }).waitFor();
    await page.getByRole('region', { name: 'Who should own billing?' }).getByRole('button', { name: 'Later' }).click();
    const line = page.getByRole('region', { name: /2 questions waiting/ });
    await line.waitFor();
    await line.getByRole('button', { name: 'Answer' }).click();
    await page.getByRole('region', { name: 'Who should own billing?' }).waitFor();
  },
  'approval gates: a named run; A approves and R rejects the gate from inside it; Change it turns the arguments into a field, says what changed and Esc cancels; a decided gate opens to its reason': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-approval-gates--waiting&viewMode=story`);
    const run = page.getByRole('region', { name: /Approvals Launch the new pricing page/ });
    await run.waitFor();
    const gate = run.getByRole('article', { name: 'Publish 2.4.0 to npm' });
    assert.equal(await gate.getByRole('button', { name: /Approve/ }).getAttribute('aria-keyshortcuts'), 'A');
    await gate.getByRole('button', { name: 'Change it' }).click();
    const field = gate.getByRole('textbox', { name: 'Arguments' });
    await settles(() => page.evaluate(() => document.activeElement?.tagName), 'TEXTAREA', 'Change it focuses the arguments');
    await field.fill('npm publish --tag next\npackage: @acme/ui@2.4.0');
    await settles(() => gate.locator('.ds-gate__edited').textContent(), 'Edited: --tag latest → next');
    await page.keyboard.press('Escape');
    await settles(() => gate.getByRole('textbox').count(), 0, 'Esc cancels the edit');
    await gate.getByText('All tests passed').click();
    await page.keyboard.press('a');
    const decided = run.getByRole('list', { name: 'Decided' });
    await settles(async () => /Publish 2.4.0 to npm.*Approved/.test(await decided.getByRole('listitem').first().textContent()), true, 'A approves; the gate drops into the decided list');
    const row = decided.getByRole('button', { name: /Tag v2.4.0/ });
    assert.equal(await row.getAttribute('aria-expanded'), 'false');
    await row.click();
    await settles(() => row.getAttribute('aria-expanded'), 'true', 'a decided gate opens to its reason');
    await page.goto(`${base}/iframe.html?id=patterns-approval-gates--rejected&viewMode=story`);
    await page.getByText('The run stopped').waitFor();
    assert.equal(await page.getByRole('status').filter({ hasText: 'The run stopped' }).count(), 1, 'the stopped run is a status');
  },
  'decision inbox: a named list of decisions; an answer confirms in place with focus on Undo; Undo brings it back; the row folds away; the folded line opens it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-decision-inbox--open&viewMode=story`);
    const inbox = page.getByRole('region', { name: '3 need your input' });
    await inbox.waitFor();
    assert.equal(await inbox.getByRole('listitem').count(), 3);
    const refund = inbox.getByRole('listitem', { name: 'Send the refund of €48 to Ana Silva?' });
    await refund.getByRole('group', { name: 'Send the refund of €48 to Ana Silva?' }).getByRole('button', { name: 'Send' }).focus();
    await page.keyboard.press('Enter');
    const done = page.getByRole('status').filter({ hasText: 'Sent · €48 to Ana Silva' });
    await done.waitFor();
    await page.getByRole('region', { name: '2 need your input' }).waitFor();
    await settles(() => page.evaluate(() => document.activeElement?.textContent?.trim()), 'Undo', 'focus moves to Undo, not to the page');
    await page.keyboard.press('Enter');
    await page.getByRole('listitem', { name: 'Send the refund of €48 to Ana Silva?' }).waitFor();
    await page.getByRole('listitem', { name: 'Renew Figma for the design team?' }).getByRole('button', { name: 'Renew' }).click();
    await page.mouse.move(0, 0);
    await page.locator('body').click({ position: { x: 2, y: 2 } });
    await page.getByText('Renewed · Figma, 12 seats').waitFor({ state: 'detached', timeout: 8000 });
    await settles(() => page.getByRole('region', { name: '2 need your input' }).getByRole('listitem').count(), 2, 'the answered row folds away');
    await page.goto(`${base}/iframe.html?id=patterns-decision-inbox--folded&viewMode=story`);
    const line = page.getByRole('button', { name: /3 need your input.*oldest 2 h ago/ });
    await line.click();
    await page.getByRole('region', { name: '3 need your input' }).getByRole('listitem').first().waitFor();
    await page.goto(`${base}/iframe.html?id=patterns-decision-inbox--nothing-open&viewMode=story`);
    await page.getByRole('status').filter({ hasText: 'Nothing needs you' }).waitFor();
  },
  'review center: a named queue and the item in focus; R asks why and a number rejects; Z undoes; a mouse Reject focuses the first reason and Esc returns to Reject; A approves; a click in the queue shows that item': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-review-center--reviewing&viewMode=story`);
    const center = page.getByRole('region', { name: 'Review center' });
    await center.waitFor();
    const queue = center.getByRole('list', { name: 'Queue' });
    assert.equal(await queue.getByRole('listitem').count(), 6);
    assert.equal(await queue.getByRole('button', { name: /Pay INV-2207/ }).getAttribute('aria-current'), 'true');
    assert.equal(await center.getByRole('progressbar').getAttribute('aria-valuenow'), '26');
    const item = center.getByRole('article', { name: 'Pay INV-2207 from Acme Logistics' });
    assert.equal(await item.getByRole('button', { name: /Approve/ }).getAttribute('aria-keyshortcuts'), 'A');
    await item.getByText('Amount and line items').click();
    await page.keyboard.press('r');
    const reasons = item.getByRole('group', { name: 'Why?' });
    await reasons.waitFor();
    assert.equal(await reasons.getByRole('button', { name: /Too risky/ }).getAttribute('aria-keyshortcuts'), '2');
    await page.keyboard.press('2');
    await center.getByRole('status').filter({ hasText: 'Rejected (Too risky) · Pay INV-2207 from Acme Logistics' }).waitFor();
    await settles(() => queue.getByRole('listitem').count(), 5, 'the decided item leaves the queue');
    await page.keyboard.press('z');
    await item.waitFor();
    await settles(() => queue.getByRole('listitem').count(), 6, 'Z undoes the last decision');
    await item.getByRole('button', { name: /Reject/ }).click();
    await reasons.waitFor();
    await settles(async () => /^\s*Incorrect/.test(await page.evaluate(() => document.activeElement?.textContent ?? '')), true, 'the first reason takes the focus');
    await page.keyboard.press('Escape');
    await settles(() => reasons.count(), 0, 'Esc cancels');
    await settles(async () => /^\s*Reject/.test(await page.evaluate(() => document.activeElement?.textContent ?? '')), true, 'focus returns to Reject');
    await page.keyboard.press('a');
    await center.getByRole('status').filter({ hasText: 'Approved · Pay INV-2207 from Acme Logistics' }).waitFor();
    await queue.getByRole('button', { name: /Refund order #4821/ }).click();
    await center.getByRole('article', { name: 'Refund order #4821' }).waitFor();
    await settles(() => queue.getByRole('button', { name: /Refund order #4821/ }).getAttribute('aria-current'), 'true');
    await page.goto(`${base}/iframe.html?id=patterns-review-center--all-reviewed&viewMode=story`);
    await page.getByRole('status').filter({ hasText: 'Nothing left to review' }).waitFor();
  },
  'autonomy dial: a named agent with a three-stop dial; moving it moves actions between the lists and the dial never empties; locked actions always ask and their lock says why on focus': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-autonomy-dial--if-risky&viewMode=story`);
    const dial = page.getByRole('region', { name: 'Support agent' });
    await dial.waitFor();
    const stops = dial.getByRole('group', { name: 'Autonomy' });
    assert.equal(await stops.getByRole('button', { name: 'If risky' }).getAttribute('aria-pressed'), 'true');
    const runs = dial.getByRole('list', { name: /^Runs on its own/ });
    const asks = dial.getByRole('list', { name: /^Asks you first/ });
    assert.equal(await runs.getByRole('listitem').count(), 3, 'everyday work runs on its own');
    assert.equal(await asks.getByRole('listitem').count(), 4, 'risky actions ask');
    await stops.getByRole('button', { name: 'Full auto' }).click();
    await settles(() => runs.getByRole('listitem').count(), 5, 'all but the locked move over');
    assert.deepEqual(await asks.locator('.ds-autonomy__label').allTextContents(), ['Give refunds', 'Delete customer data'], 'locked actions always ask');
    await stops.getByRole('button', { name: 'Full auto' }).click();
    await settles(() => stops.getByRole('button', { name: 'Full auto' }).getAttribute('aria-pressed'), 'true', 'pressing the current stop keeps it');
    const lock = asks.getByRole('button', { name: 'Locked' }).first();
    await stops.getByRole('button', { name: 'Full auto' }).focus();
    await page.keyboard.press('Tab');
    assert.equal(await lock.evaluate((el) => el === document.activeElement), true, 'Tab goes from the dial to the first lock');
    const tip = page.locator(`#${(await lock.getAttribute('aria-describedby')).split(' ').pop()}`);
    await tip.waitFor();
    assert.match(await tip.textContent(), /refunds always ask/, 'the lock says why');
    await stops.getByRole('button', { name: 'Always ask' }).click();
    await settles(() => runs.count(), 0);
    await dial.getByText('Nothing – it asks before every action.').waitFor();
    assert.equal(await asks.getByRole('listitem').count(), 7, 'everything waits for you');
  },
  'thinking loader: what it is doing is a status; done and stopped show a hidden icon; taking long it says so with the time and Stop, which stops it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-thinking-loader--phases&viewMode=story`);
    await page.getByRole('status').filter({ hasText: 'Reading 4 files…' }).waitFor();
    assert.equal(await page.locator('.ds-thinking .ds-spinner').first().getAttribute('aria-hidden'), 'true', 'the spinner is only a picture');
    await page.goto(`${base}/iframe.html?id=patterns-thinking-loader--ends&viewMode=story`);
    const slow = page.locator('.ds-thinking--slow');
    await slow.waitFor();
    assert.equal(await page.locator('.ds-thinking--done svg').getAttribute('aria-hidden'), 'true');
    assert.equal(await slow.getByRole('status').textContent(), 'Taking longer than usual');
    assert.equal(await slow.locator('.ds-thinking__time').textContent(), '· 0:48');
    await slow.getByRole('button', { name: 'Stop' }).click();
    await page.getByRole('status').filter({ hasText: 'Stopped after 48 s' }).waitFor();
    await settles(() => page.getByRole('button', { name: 'Stop' }).count(), 0, 'stopped, Stop goes');
  },
  'thinking state: the steps are a list that is announced as it grows; the running one has a spinner; sources are links; done folds to a button that opens the steps': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-thinking-state--reading-and-writing&viewMode=story`);
    const steps = page.getByRole('list', { name: 'Steps' });
    await steps.waitFor();
    assert.equal(await steps.getAttribute('aria-live'), 'polite', 'new steps are read out');
    assert.equal(await steps.locator(':scope > li').count(), 4);
    assert.equal(await page.locator('.ds-thinking-step--running .ds-spinner').getAttribute('aria-hidden'), 'true');
    const sources = page.getByRole('list', { name: 'Sources' });
    assert.equal(await sources.getByRole('link').count(), 3, 'each source is a link');
    assert.equal((await sources.getByRole('listitem').last().textContent()).trim(), '+3 more');
    assert.match(await page.locator('.ds-thinking-state__note').textContent(), /Couldn’t open GitHub/);
    await page.goto(`${base}/iframe.html?id=patterns-thinking-state--done&viewMode=story`);
    const head = page.getByRole('button', { name: /Thought for 14 s · 6 sources · 4 steps/ });
    await head.waitFor();
    assert.equal(await head.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.getByRole('list', { name: 'Steps' }).isVisible(), false, 'folded: the steps are hidden');
    await head.click();
    await settles(() => head.getAttribute('aria-expanded'), 'true');
    assert.equal(await page.getByRole('list', { name: 'Steps' }).locator(':scope > li').count(), 4, 'opened: every step');
    await page.keyboard.press('Enter');
    await settles(() => head.getAttribute('aria-expanded'), 'false', 'Enter folds it again');
  },
  'agent trail: steps are a list with a named status each; a waiting step answers to Esc and Enter; long runs fold; done opens back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-trail--working&viewMode=story`);
    const steps = page.getByRole('list', { name: 'Steps' });
    await steps.waitFor();
    const marks = () => steps.locator(':scope > li .ds-agent-trail__rail [role="img"]').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label')));
    assert.deepEqual(await marks(), ['Done', 'Done', 'Running', 'Needs you', 'Not started']);
    assert.equal(await page.locator('.ds-agent-trail__status--running .ds-spinner').getAttribute('aria-hidden'), 'true');
    assert.equal(await page.locator('.ds-agent-trail__substep').count(), 2);
    assert.equal((await page.getByRole('heading', { level: 3 }).textContent()).trim(), 'Refund Ana Silva’s order');
    assert.equal(await page.locator('section.ds-agent-trail').getAttribute('aria-labelledby'), await page.getByRole('heading', { level: 3 }).getAttribute('id'));

    // A waiting step: Esc declines, Enter sends, wherever focus is in the trail but on another control.
    for (const [key, expected] of [['Escape', ['Done', 'Failed', 'Not started']], ['Enter', ['Done', 'Done', 'Not started']]]) {
      await page.goto(`${base}/iframe.html?id=patterns-agent-trail--needs-you&viewMode=story`);
      await page.getByRole('button', { name: /Send email/ }).waitFor();
      assert.equal(await page.getByRole('button', { name: /Decline/ }).getAttribute('aria-keyshortcuts'), 'Escape');
      assert.equal(await page.getByRole('button', { name: /Send email/ }).getAttribute('aria-keyshortcuts'), 'Enter');
      await page.locator('.ds-agent-trail__description').click();
      await page.keyboard.press(key);
      await settles(marks, expected, `${key} answers the waiting step`);
    }
    assert.equal(await page.locator('.ds-agent-trail__header .ds-badge').count(), 0, 'sent: the badge goes');

    await page.goto(`${base}/iframe.html?id=patterns-agent-trail--failed&viewMode=story`);
    await page.getByRole('button', { name: 'Retry step' }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Skip' }).count(), 1);
    assert.equal((await page.locator('.ds-agent-trail__header .ds-badge').textContent()).trim(), 'Failed');

    await page.goto(`${base}/iframe.html?id=patterns-agent-trail--long-run&viewMode=story`);
    const earlier = page.getByRole('button', { name: '6 earlier steps' });
    await earlier.waitFor();
    assert.equal(await earlier.getAttribute('aria-expanded'), 'false');
    assert.equal(await steps.locator(':scope > li').count(), 6, 'folded: 6 earlier, 2 done, the step at work, 1 ahead, 2 more');
    assert.equal((await steps.locator(':scope > li').last().textContent()).trim(), '2 more steps');
    await earlier.focus();
    await page.keyboard.press('Enter');
    await settles(() => steps.locator(':scope > li').count(), 11, 'opened: every done step');
    await settles(() => steps.evaluate((el) => document.activeElement === el), true, 'focus stays in the trail');

    await page.goto(`${base}/iframe.html?id=patterns-agent-trail--done&viewMode=story`);
    const show = page.getByRole('button', { name: 'Show steps' });
    await show.waitFor();
    assert.equal(await show.getAttribute('aria-expanded'), 'false');
    assert.equal(await steps.isVisible(), false, 'folded: the steps are hidden');
    await show.click();
    const hide = page.getByRole('button', { name: 'Hide steps' });
    await settles(() => hide.getAttribute('aria-expanded'), 'true');
    assert.equal(await steps.locator(':scope > li').count(), 5, 'opened: every step');
    await page.keyboard.press('Enter');
    await settles(() => page.getByRole('button', { name: 'Show steps' }).count(), 1, 'Enter folds it again');
  },
  'agent monitor: a named card with its status; a step opens its details; Esc and Enter answer the ask; it folds into a bar and back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-monitor--running&viewMode=story`);
    const card = page.locator('section.ds-agent-monitor');
    const steps = page.getByRole('list', { name: 'Finished steps' });
    await steps.waitFor();
    assert.equal(await card.getAttribute('aria-labelledby'), await page.getByRole('heading', { level: 3, name: 'Release agent' }).getAttribute('id'));
    assert.equal((await card.locator('.ds-agent-monitor__header .ds-badge').textContent()).trim(), 'Running');
    assert.equal((await page.getByRole('status').locator('.ds-agent-monitor__now').textContent()).trim(), 'Drafting the release notes');
    assert.equal((await page.getByRole('status').locator('.ds-agent-monitor__clock').textContent()).trim(), '0:42');
    assert.equal(await steps.locator(':scope > li').count(), 3);
    for (const name of ['Pause', 'Cancel', 'Log']) assert.equal(await card.locator('footer').getByRole('button', { name }).count(), 1, `footer: ${name}`);
    assert.equal(await card.locator('.ds-agent-monitor__segment').count(), 4, 'a segment per finished step and the current one');

    // A step opens its details (a named dialog); Escape closes them and returns focus to the step.
    const matched = page.getByRole('button', { name: /Matched them to 6 cards/ });
    assert.equal(await matched.getAttribute('aria-expanded'), 'false');
    await matched.click();
    const details = page.getByRole('dialog', { name: 'Trello' });
    await settles(() => details.isVisible(), true, 'the details open');
    assert.equal(await matched.getAttribute('aria-expanded'), 'true');
    assert.equal((await details.locator('.ds-agent-monitor__detail').textContent()).trim(), 'board: Design system · 6 cards');
    assert.equal(await card.locator('.ds-agent-monitor__segment').nth(1).evaluate((el) => el.classList.contains('ds-agent-monitor__segment--selected')), true, 'its segment of the strip is marked');
    await page.keyboard.press('Escape');
    await settles(() => details.isVisible(), false, 'Escape closes them');
    await settles(() => matched.evaluate((el) => document.activeElement === el), true, 'focus returns to the step');

    // Folds into a bar, which keeps the name, and opens back.
    await page.getByRole('button', { name: 'Fold' }).click();
    const unfold = page.getByRole('button', { name: 'Unfold' });
    await settles(() => unfold.getAttribute('aria-expanded'), 'false');
    assert.equal(await steps.count(), 0, 'folded: no steps');
    assert.equal((await card.locator('.ds-agent-monitor__bar .ds-agent-monitor__now').textContent()).trim(), 'Drafting the release notes');
    assert.equal(await card.locator('.ds-agent-monitor__tools .ds-agent-monitor__logo').count(), 3, 'the tools it has used');
    assert.equal(await card.getAttribute('aria-labelledby'), await page.getByRole('heading', { level: 3, name: 'Release agent' }).getAttribute('id'));
    await unfold.click();
    await settles(() => steps.locator(':scope > li').count(), 3, 'opened again');

    // The ask: Esc declines and Enter allows, wherever focus is in the card but on another control.
    for (const [key, badge] of [['Escape', 'Failed'], ['Enter', 'Running']]) {
      await page.goto(`${base}/iframe.html?id=patterns-agent-monitor--needs-you&viewMode=story`);
      const allow = page.getByRole('button', { name: /Allow/ });
      await allow.waitFor();
      assert.equal(await allow.getAttribute('aria-keyshortcuts'), 'Enter');
      assert.equal(await page.getByRole('button', { name: /Decline/ }).getAttribute('aria-keyshortcuts'), 'Escape');
      assert.equal(await page.getByRole('group', { name: 'Ready to publish v4.2.0' }).count(), 1);
      await page.locator('.ds-agent-monitor__command').click();
      await page.keyboard.press(key);
      await settles(async () => (await card.locator('.ds-agent-monitor__header .ds-badge').textContent()).trim(), badge, `${key} answers the ask`);
    }

    await page.goto(`${base}/iframe.html?id=patterns-agent-monitor--finished&viewMode=story`);
    await steps.waitFor();
    const labels = await steps.locator('.ds-agent-monitor__label').evaluateAll((els) => els.map((el) => el.textContent.trim()));
    assert.deepEqual(labels, ['Drafted the release notes', 'Published the release', 'Posted to #releases'], 'the last three, in the order they ran');
    assert.equal(await card.locator('.ds-agent-monitor__segment').count(), 6, 'finished: no current segment');
    assert.equal(await page.getByRole('button', { name: 'Run again' }).count(), 1);

    await page.goto(`${base}/iframe.html?id=patterns-agent-monitor--step-details&viewMode=story`);
    await settles(() => page.getByRole('dialog', { name: 'Trello' }).isVisible(), true, 'openStep starts with its details open');
  },
  'running now: the pill sums up what runs and what waits; it opens the Background tasks panel, where tasks are paused, resumed and opened; Escape closes it back to the pill': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-running-now--triggers&viewMode=story`);
    const pills = page.locator('.ds-running-now__trigger');
    await pills.first().waitFor();
    // Whitespace as one space; the separator's spacing is a CSS gap, so none around it.
    const clean = (s) => s.replace(/\s+/g, ' ').replace(/ ?· ?/g, ' · ').trim();
    const text = (locator) => locator.evaluate((el) => el.textContent).then(clean);
    assert.deepEqual((await pills.evaluateAll((els) => els.map((el) => el.textContent))).map(clean), ['2 running · 2 need you', '2 running · 1 needs you', '2 running', '2 paused', 'No tasks running']);

    await page.goto(`${base}/iframe.html?id=patterns-running-now--playground&viewMode=story`);
    const pill = page.locator('.ds-running-now__trigger');
    await pill.waitFor();
    const panel = page.getByRole('dialog', { name: 'Background tasks' });
    assert.equal(await pill.getAttribute('aria-expanded'), 'false');
    assert.equal(await panel.isVisible(), false, 'closed at first');
    await pill.click();
    await settles(() => panel.isVisible(), true, 'the pill opens the panel');
    assert.equal(await pill.getAttribute('aria-expanded'), 'true');
    assert.equal(await text(panel.locator('.ds-running-now__header')), 'Background tasks 5');
    assert.equal(await text(panel.locator('[data-task="refunds"] .ds-running-now__count')), '3/4');
    assert.equal(await text(panel.locator('[data-task="ana"] .ds-badge')), 'Needs you');

    // Pause and Resume a running task; the pill follows.
    await panel.getByRole('button', { name: 'Pause Refund queue' }).click();
    await settles(() => panel.locator('[data-task="refunds"]').getAttribute('class'), 'ds-running-now__task ds-running-now__task--paused', 'Pause pauses it');
    await settles(() => text(pill), '1 running · 2 need you', 'the pill counts one running');
    await panel.getByRole('button', { name: 'Resume Refund queue' }).click();
    await settles(() => text(pill), '2 running · 2 need you', 'Resume runs it again');

    // Open a task that needs you.
    await panel.getByRole('button', { name: 'Open Refund for Ana Silva' }).click();
    await settles(() => text(pill), '3 running · 1 needs you', 'answered, it runs');
    assert.equal(await panel.locator('[data-task="ana"] .ds-badge').count(), 0);

    // Escape closes the panel and focus goes back to the pill.
    await panel.getByRole('button', { name: 'Pause Weekly support report' }).focus();
    await page.keyboard.press('Escape');
    await settles(() => panel.isVisible(), false, 'Escape closes it');
    await settles(() => pill.evaluate((el) => document.activeElement === el), true, 'focus returns to the pill');

    await page.goto(`${base}/iframe.html?id=patterns-running-now--empty&viewMode=story`);
    const empty = page.getByRole('dialog', { name: 'Background tasks' });
    await empty.waitFor();
    assert.equal(await text(empty.locator('.ds-running-now__empty-title')), 'No tasks running');
    assert.equal(await text(empty.locator('.ds-running-now__empty > p:last-child')), 'Work you hand to an agent shows up here.');
    assert.equal(await empty.getByRole('button', { name: 'Open Tasks' }).count(), 0);
  },
  'agent checkpoints: a named card; the current checkpoint is marked; Rewind shows on hover or focus in place of the files and time and names its checkpoint; a rewind branches out and the checkpoint it left stays, read out as left behind': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-checkpoints--run&viewMode=story`);
    const card = page.locator('section.ds-agent-checkpoints');
    await card.waitFor();
    const [titleId, taskId] = (await card.getAttribute('aria-labelledby')).split(' ');
    assert.equal(titleId, await page.getByRole('heading', { level: 3, name: 'Checkpoints' }).getAttribute('id'));
    assert.equal((await page.locator(`[id="${taskId}"]`).textContent()).trim(), 'Update the pricing page');
    const list = card.getByRole('list', { name: 'Checkpoints' });
    const items = list.getByRole('listitem');
    assert.equal(await items.count(), 4);
    assert.deepEqual(await items.evaluateAll((els) => els.map((el) => el.getAttribute('aria-current'))), [null, null, null, 'step']);
    // Every checkpoint but the current one can be rewound to; the button is there for the keyboard but shows only on
    // hover or focus, in place of the files and the time.
    const table = list.locator('li[data-checkpoint="table"]');
    const rewind = table.getByRole('button', { name: 'Rewind' });
    assert.equal(await list.getByRole('button', { name: 'Rewind' }).count(), 3);
    assert.equal(await rewind.evaluate((el) => getComputedStyle(el).opacity), '0');
    assert.equal(await table.locator('.ds-agent-checkpoints__time').evaluate((el) => getComputedStyle(el).visibility), 'visible');
    assert.equal(await rewind.evaluate((el) => document.getElementById(el.getAttribute('aria-describedby')).textContent.trim()), 'Built the plan table');
    await rewind.focus();
    assert.equal(await rewind.evaluate((el) => getComputedStyle(el).opacity), '1');
    assert.equal(await table.locator('.ds-agent-checkpoints__time').evaluate((el) => getComputedStyle(el).visibility), 'hidden');
    assert.equal(await table.locator('.ds-agent-checkpoints__files').evaluate((el) => getComputedStyle(el).visibility), 'hidden');
    await rewind.blur();
    await list.locator('li[data-checkpoint="prices"]').hover();
    assert.equal(await list.locator('li[data-checkpoint="prices"] .ds-agent-checkpoints__rewind').evaluate((el) => getComputedStyle(el).opacity), '1');
    assert.equal(await rewind.evaluate((el) => getComputedStyle(el).opacity), '0');

    await page.goto(`${base}/iframe.html?id=patterns-agent-checkpoints--failed&viewMode=story`);
    await card.waitFor();
    const failed = list.locator('li[data-checkpoint="tests"]');
    assert.equal(await failed.getAttribute('aria-current'), 'step');
    assert.equal((await failed.locator('.ds-badge').textContent()).trim(), 'Failed');
    assert.equal(await failed.locator('.ds-agent-checkpoints__dot--failed').count(), 1);

    await page.goto(`${base}/iframe.html?id=patterns-agent-checkpoints--rewound&viewMode=story`);
    await card.waitFor();
    const left = list.locator('li[data-checkpoint="tests"]');
    assert.match(await left.getAttribute('class'), /ds-agent-checkpoints__checkpoint--abandoned/);
    assert.equal((await left.locator('.ds-agent-checkpoints__hidden').textContent()).trim(), 'left behind');
    assert.equal(await left.getByRole('button', { name: 'Rewind' }).count(), 0, 'a checkpoint left behind cannot be rewound to');
    assert.equal(await left.locator('path[d^="M6 0C"]').count(), 1, 'the branch curves out past it');
    assert.equal(await list.locator('li[data-checkpoint="design"]').getAttribute('aria-current'), 'step');
    assert.equal(await list.locator('li[data-checkpoint="design"] circle.ds-agent-checkpoints__dot').getAttribute('cx'), '22');

    await page.goto(`${base}/iframe.html?id=patterns-agent-checkpoints--stopped&viewMode=story`);
    await card.waitFor();
    assert.equal(await list.locator('li[data-checkpoint="prices"]').getAttribute('aria-current'), 'step');
    assert.equal((await list.locator('li[data-checkpoint="table"] .ds-agent-checkpoints__stopped').textContent()).trim(), 'Stopped');
  },
  'plan vs actual: a named card; each step reads its time, the plan and how far off it was; the bars, now, plan and ETA lines sit on the timeline; finished drops now and the ETA': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-plan-vs-actual--behind&viewMode=story`);
    const card = page.locator('section.ds-plan-vs-actual');
    await card.waitFor();
    // Named by what it compares and the run: "Plan vs actual Migrate the billing tables".
    const [titleId, taskId] = (await card.getAttribute('aria-labelledby')).split(' ');
    assert.equal(titleId, await page.getByRole('heading', { level: 3, name: 'Plan vs actual' }).getAttribute('id'));
    assert.equal((await page.locator(`[id="${taskId}"]`).textContent()).trim(), 'Migrate the billing tables');
    assert.match(await card.getAttribute('class'), /ds-plan-vs-actual--behind/);
    assert.equal((await card.locator('.ds-plan-vs-actual__header > .ds-badge').textContent()).trim(), '14s behind');
    const steps = card.getByRole('list', { name: 'Steps' });
    assert.deepEqual(await steps.getByRole('img').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label'))), ['Done', 'Done', 'Running', 'Not started', 'Not started', 'Not started']);
    assert.deepEqual(
      await steps.locator('.ds-plan-vs-actual__figures').evaluateAll((els) => els.map((el) => el.textContent)),
      ['0:16planned 0:20−4s', '1:18planned 1:00+18s', '0:14planned 0:20', '0:40planned', '0:30planned', '0:30planned'],
    );
    // The timeline runs 0–4:00: now at 1:48 (45%), the plan's end at 3:20, the ETA at 3:34.
    const left = (selector) => card.locator(selector).evaluate((el) => el.style.left);
    assert.equal(await left('.ds-plan-vs-actual__now'), '45%');
    assert.equal(await left('.ds-plan-vs-actual__plan-line'), '83.3333%');
    assert.equal(await left('.ds-plan-vs-actual__eta-line'), '89.1667%');
    assert.deepEqual(await card.locator('.ds-plan-vs-actual__tick').allTextContents(), ['0:30', '1:00', '1:30', '2:00', '2:30', '3:00', '3:30']);
    // The copy ran 18 s over: its blue bar stops at its plan, the amber one runs on from there.
    const copy = steps.locator('li[data-step="copy"]');
    const box = (selector) => copy.locator(selector).boundingBox();
    const actual = await box('.ds-plan-vs-actual__actual');
    const over = await box('.ds-plan-vs-actual__over');
    assert.ok(Math.abs(actual.x + actual.width + 2 - over.x) < 0.6, 'the amber bar starts 2 px after the blue one');
    assert.ok(Math.abs((await box('.ds-plan-vs-actual__planned')).width - actual.width - 2) < 0.6, 'the blue bar is as long as the plan');
    assert.equal((await card.locator('.ds-plan-vs-actual__key--eta').textContent()).trim(), 'ETA 3:34');

    await page.goto(`${base}/iframe.html?id=patterns-plan-vs-actual--ahead&viewMode=story`);
    await card.waitFor();
    assert.match(await card.getAttribute('class'), /ds-plan-vs-actual--ahead/);
    assert.equal((await card.locator('.ds-plan-vs-actual__header > .ds-badge').textContent()).trim(), '18s ahead');

    await page.goto(`${base}/iframe.html?id=patterns-plan-vs-actual--finished&viewMode=story`);
    await card.waitFor();
    assert.match(await card.getAttribute('class'), /ds-plan-vs-actual--finished/);
    assert.equal((await card.locator('.ds-plan-vs-actual__header > .ds-badge').textContent()).trim(), '13s over plan');
    assert.equal(await card.locator('.ds-plan-vs-actual__now, .ds-plan-vs-actual__eta-line').count(), 0);
    assert.equal((await card.locator('.ds-plan-vs-actual__key--finished').textContent()).trim(), 'Finished 3:33');
    assert.equal((await card.locator('.ds-plan-vs-actual__figure').first().textContent()).replace(/\s+/g, ''), 'Time3:33/3:20');
  },
  'agent steering: a named card with its steps; Enter queues the note and Ctrl+Enter interrupts, each emptying the field and keeping focus in it; Shift+Enter is a new line; a queued note has Now and Remove; paused and done change the header and the field': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-steering--writing&viewMode=story`);
    const card = page.locator('section.ds-agent-steering');
    await card.waitFor();
    assert.equal(await card.getAttribute('aria-labelledby'), await page.getByRole('heading', { level: 3, name: 'Update the pricing page' }).getAttribute('id'));
    assert.equal((await card.getByRole('status').textContent()).trim(), 'Running · 1:24');
    assert.equal(await card.getByRole('button', { name: 'Pause' }).count(), 1);
    const steps = card.getByRole('list', { name: 'Steps' });
    assert.deepEqual(await steps.getByRole('img').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label'))), ['Done', 'Running', 'Not started', 'Not started', 'Not started']);

    // The note goes out with Enter or Ctrl+Enter; each empties the field and keeps focus there.
    const field = card.getByRole('textbox', { name: 'Note for the agent' });
    assert.equal(await field.inputValue(), 'Use the 2026 prices from the finance sheet, not the old ones');
    assert.equal(await card.getByRole('button', { name: /Queue for next step/ }).getAttribute('aria-keyshortcuts'), 'Enter');
    assert.equal(await card.getByRole('button', { name: /Interrupt now/ }).getAttribute('aria-keyshortcuts'), 'Control+Enter Meta+Enter');
    await field.focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type('and round them');
    assert.equal(await field.inputValue(), 'Use the 2026 prices from the finance sheet, not the old ones\nand round them', 'Shift+Enter is a new line');
    await page.keyboard.press('Enter');
    await settles(() => field.inputValue(), '', 'Enter queues it and empties the field');
    assert.equal(await field.evaluate((el) => document.activeElement === el), true, 'focus stays in the field');
    await page.keyboard.press('Enter');
    assert.equal(await field.inputValue(), '', 'Enter on an empty field does nothing');
    await page.keyboard.type('Stop and check the totals');
    await page.keyboard.press('Control+Enter');
    await settles(() => field.inputValue(), '', 'Ctrl+Enter interrupts and empties the field');
    await field.fill('Skip the FAQ');
    await card.getByRole('button', { name: /Queue for next step/ }).click();
    await settles(() => field.inputValue(), '', 'Queue for next step empties it too');
    await settles(() => field.evaluate((el) => document.activeElement === el), true, 'and puts focus back in the field');

    // A queued note waits under the step it will join, named by its heading.
    await page.goto(`${base}/iframe.html?id=patterns-agent-steering--queued&viewMode=story`);
    const queued = page.getByRole('group', { name: 'Joins the next step' });
    await queued.waitFor();
    assert.equal(await queued.evaluate((el) => el.closest('li')?.dataset.step), 'faq');
    assert.equal((await queued.locator('.ds-agent-steering__queued-text').textContent()).trim(), 'Use the 2026 prices from the finance sheet, not the old ones');
    assert.equal(await queued.getByRole('button', { name: 'Now', exact: true }).count(), 1);
    assert.equal(await queued.getByRole('button', { name: 'Remove note' }).count(), 1);
    assert.equal(await page.getByRole('textbox', { name: 'Note for the agent' }).getAttribute('placeholder'), 'Add a note for the agent…');

    // Picked up: the note joins its step.
    await page.goto(`${base}/iframe.html?id=patterns-agent-steering--picked-up&viewMode=story`);
    const picked = page.locator('[data-step="faq"] .ds-agent-steering__picked');
    await picked.waitFor();
    assert.equal((await picked.textContent()).replace(/\s+/g, ' ').trim(), 'Your note: use the 2026 prices from the finance sheet Picked up');

    // Paused: Resume in the header, and the field says notes wait.
    await page.goto(`${base}/iframe.html?id=patterns-agent-steering--paused&viewMode=story`);
    await page.getByRole('button', { name: 'Resume' }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Pause' }).count(), 0);
    assert.equal(await page.getByRole('textbox', { name: 'Note for the agent' }).getAttribute('placeholder'), 'Notes wait until you resume');

    // Done: a badge and the done action, no field; the note stays with its step.
    await page.goto(`${base}/iframe.html?id=patterns-agent-steering--done&viewMode=story`);
    await page.getByRole('button', { name: 'Open pull request' }).waitFor();
    assert.equal((await page.locator('.ds-agent-steering__header .ds-badge').textContent()).trim(), 'Done');
    assert.equal(await page.getByRole('textbox').count(), 0);
    assert.equal(await page.getByRole('status').count(), 0);
    assert.equal((await page.locator('[data-step="faq"] .ds-agent-steering__used').textContent()).trim(), 'With your note: 2026 prices');
  },
  'smart recommendation: Alternatives opens a menu of radio items; picking one brings its reason, signal and Accept; Accept turns into a confirmation with Undo; the heading folds the card': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-smart-recommendation--playground&viewMode=story`);
    const card = page.locator('.ds-smart-recommendation');
    await card.waitFor();
    const clean = (s) => s.replace(/\s+/g, ' ').trim();
    const text = (locator) => locator.evaluate((el) => el.textContent).then(clean);
    assert.equal(await text(card.locator('.ds-smart-recommendation__reason strong')), 'Team plan', 'the reason names the option');
    assert.equal(await text(card.locator('.ds-smart-recommendation__signal')), 'Strong signal');

    // Alternatives: a menu of radio items, the shown one checked; picking one closes it and focus goes back.
    const alternatives = card.getByRole('button', { name: 'Alternatives' });
    await alternatives.click();
    const menu = page.getByRole('menu');
    await settles(() => menu.isVisible(), true, 'Alternatives opens the menu');
    const items = menu.getByRole('menuitemradio');
    assert.equal(await items.count(), 3);
    assert.equal(await items.nth(0).getAttribute('aria-checked'), 'true');
    assert.equal(await text(items.nth(0)), 'Team planRecommendedStrong signal', 'the name, the badge and the signal in words');
    assert.equal(await text(items.nth(2)), 'Stay on BusinessWeak signal');
    await items.nth(1).click();
    await settles(() => menu.isVisible(), false, 'picking closes the menu');
    await settles(() => alternatives.evaluate((el) => document.activeElement === el), true, 'focus goes back to Alternatives');
    assert.equal(await text(card.locator('.ds-smart-recommendation__reason strong')), 'Team, billed yearly', 'the reason follows the pick');
    assert.equal(await text(card.locator('.ds-smart-recommendation__signal')), 'Fair signal');

    // By keyboard: the menu opens on its first item.
    await page.keyboard.press('Enter');
    await settles(() => menu.isVisible(), true, 'Enter opens the menu');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await settles(() => text(card.locator('.ds-smart-recommendation__reason strong')), 'Stay on Business', 'Enter picks the item');

    // Accept turns into a confirmation with Undo, and back.
    await card.getByRole('button', { name: 'Accept Stay on Business' }).click();
    const status = card.getByRole('status');
    await settles(() => status.count(), 1, 'Accept shows the confirmation');
    assert.equal(await text(status), 'Stay on Business accepted');
    const undo = card.getByRole('button', { name: 'Undo' });
    await settles(() => undo.evaluate((el) => document.activeElement === el), true, 'focus goes to Undo');
    assert.equal(await alternatives.count(), 0, 'no Alternatives once accepted');
    await undo.click();
    const accept = card.getByRole('button', { name: 'Accept Stay on Business' });
    await settles(() => accept.count(), 1, 'Undo brings Accept back');
    await settles(() => accept.evaluate((el) => document.activeElement === el), true, 'focus goes back to Accept');

    // The heading folds the card and opens it again.
    const toggle = card.getByRole('button', { name: 'Smart recommendation' });
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await toggle.click();
    await settles(() => toggle.getAttribute('aria-expanded'), 'false', 'the heading folds the card');
    assert.equal(await card.locator('.ds-smart-recommendation__reason').isVisible(), false);
    await toggle.click();
    await settles(() => card.locator('.ds-smart-recommendation__reason').isVisible(), true, 'and opens it again');
  },
  'parallel attempts: once all have finished the best leads and is picked; Use this one picks another, which leads as Your pick with Undo back to the best; focus moves to the footer': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-parallel-attempts--playground&viewMode=story`);
    const card = page.locator('section.ds-parallel-attempts');
    const list = page.getByRole('list', { name: 'Attempts' });
    await list.waitFor();
    const clean = (s) => s.replace(/\s+/g, ' ').trim();
    const order = () => list.locator('li').evaluateAll((els) => els.map((el) => el.dataset.attempt).join(''));
    const note = card.getByRole('status');
    assert.equal(await page.getByRole('region', { name: 'Best of 3 Speed up the search page' }).count(), 1, 'the card is named by its heading and task');
    assert.equal(clean(await card.locator('.ds-parallel-attempts__progress').textContent()), '3 of 3 done$0.54');
    assert.equal(await order(), 'acb', 'ranked by score, failed last');
    assert.equal(clean(await list.locator('[data-attempt="a"] .ds-badge').textContent()), 'Best');
    assert.equal(clean(await note.textContent()), 'Picked A: the fastest page with every test passing');
    assert.equal(await card.getByRole('button', { name: 'Undo' }).count(), 0, 'no Undo while the best is picked');
    assert.equal(await list.locator('[data-attempt="b"] button').count(), 0, 'a failed one cannot be picked');

    // Use this one: C leads as Your pick, A keeps Best score; focus moves to Undo.
    const use = list.locator('[data-attempt="c"]').getByRole('button', { name: 'Use this one' });
    assert.equal(clean(await page.locator(`[id="${await use.getAttribute('aria-describedby')}"]`).textContent()), 'Haiku·Load results in pages', 'Use this one is described by its attempt');
    await use.click();
    await settles(order, 'cab', 'your pick leads');
    assert.equal(clean(await list.locator('[data-attempt="c"] .ds-badge').textContent()), 'Your pick');
    assert.equal(clean(await list.locator('[data-attempt="a"] .ds-badge').textContent()), 'Best score');
    assert.equal(clean(await note.textContent()), 'You picked C instead of the best score');
    const undo = card.getByRole('button', { name: 'Undo' });
    await settles(() => undo.evaluate((el) => document.activeElement === el), true, 'focus goes to Undo');

    // Undo goes back to the best; focus moves to Open the change.
    await page.keyboard.press('Enter');
    await settles(order, 'acb', 'Undo goes back to the best');
    assert.equal(await undo.count(), 0);
    const open = card.getByRole('button', { name: 'Open the change' });
    await settles(() => open.evaluate((el) => document.activeElement === el), true, 'focus goes to Open the change');
  },
  'agent handoff: agents in relay order with the handoffs between them; a handoff opens to its items and a lost one is added back; a handoff is dragged, or moved with Alt+→, only further down the relay': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-handoff--playground&viewMode=story`);
    const relay = page.getByRole('region', { name: 'Agent handoff' });
    await relay.waitFor();
    const clean = (s) => s.replace(/\s+/g, ' ').trim();
    const agents = () => relay.locator('article').evaluateAll((els) => els.map((el) => el.dataset.agent).join(' '));
    const column = (name) => relay.getByRole('region', { name });
    const cards = (name) => column(name).locator('li[data-handoff]').evaluateAll((els) => els.map((el) => el.dataset.handoff).join(' '));
    assert.equal(await agents(), 'researcher writer checker');
    assert.equal(await relay.getByRole('heading', { level: 3 }).count(), 3);
    assert.equal(await cards('Researcher to Writer'), 'pricing refund changelog-brief', 'latest on top');
    assert.equal(clean(await column('Researcher to Writer').locator('.ds-agent-handoff__count').textContent()), '3');
    assert.equal(clean(await relay.locator('[data-agent="writer"] .ds-badge').textContent()), 'Working');
    assert.equal(await relay.locator('[data-handoff="changelog-brief"] button').isDisabled(), true, 'a past handoff cannot be opened');

    // Open: the items; the lost one says why; Add back keeps focus on the card.
    const refund = column('Researcher to Writer').getByRole('button', { name: 'Refund reply macro' });
    assert.equal(await refund.getAttribute('aria-expanded'), 'false');
    await refund.click();
    await settles(() => refund.getAttribute('aria-expanded'), 'true', 'the card opens');
    const card = relay.locator('[data-handoff="refund"]');
    assert.deepEqual(await card.locator('.ds-agent-handoff__item .ds-agent-handoff__label').allTextContents(), ['refund-policy.md', '50 good replies from #support', 'Tone notes']);
    assert.equal(clean(await card.locator('.ds-agent-handoff__why').textContent()), 'Over the writer’s context budget');
    await card.getByRole('button', { name: 'Add back' }).click();
    await settles(() => card.locator('.ds-agent-handoff__item--lost').count(), 0, 'the item is back');
    await settles(() => refund.evaluate((el) => document.activeElement === el), true, 'focus stays on the card');
    await page.keyboard.press('Enter');
    await settles(() => refund.getAttribute('aria-expanded'), 'false', 'Enter closes it');
    assert.equal(clean(await card.locator('.ds-agent-handoff__status').textContent()), 'Looks good');

    // Drag: not back up the relay; onto the checker, which shows it takes it.
    const box = async (locator) => locator.boundingBox();
    const from = await box(card);
    const researcher = await box(relay.locator('[data-agent="researcher"]'));
    const checker = await box(relay.locator('[data-agent="checker"]'));
    await page.mouse.move(from.x + 40, from.y + 30);
    await page.mouse.down();
    await page.mouse.move(from.x + 60, from.y + 10, { steps: 3 });
    await settles(() => relay.locator('.ds-agent-handoff__card--ghost').count(), 1, 'the card follows the pointer');
    await page.mouse.move(researcher.x + 120, researcher.y + 80, { steps: 4 });
    assert.equal(await relay.locator('.ds-agent-handoff__agent--drop').count(), 0, 'not back up the relay');
    await page.mouse.move(checker.x + 120, checker.y + 80, { steps: 4 });
    await settles(() => relay.locator('[data-agent="checker"] .ds-badge').textContent().then(clean), 'Drop to give', 'the checker takes it');
    assert.equal(clean(await relay.locator('[data-agent="checker"] .ds-agent-handoff__task').textContent()), 'Give “Refund reply macro”');
    await page.mouse.up();
    await settles(() => cards('Writer to Checker'), 'refund macro changelog', 'it goes to the checker, on top');
    assert.equal(await relay.locator('.ds-agent-handoff__card--ghost').count(), 0);
    assert.equal(clean(await relay.locator('[data-agent="checker"] .ds-badge').textContent()), 'Idle');
    assert.equal(await refund.count(), 0, 'and leaves the writer');

    // Keyboard: Alt+→ gives the pricing copy on to the checker; the last agent takes nothing further.
    const pricing = column('Researcher to Writer').getByRole('button', { name: 'Pricing page copy' });
    assert.equal(await pricing.getAttribute('aria-keyshortcuts'), 'Alt+ArrowRight');
    await pricing.focus();
    await page.keyboard.press('Alt+ArrowRight');
    await settles(() => cards('Writer to Checker'), 'pricing refund macro changelog', 'Alt+→ gives it on');
    assert.equal(clean(await relay.locator('.ds-agent-handoff__hidden').textContent()), 'Pricing page copy given to Checker');
    const moved = column('Writer to Checker').getByRole('button', { name: 'Pricing page copy' });
    await settles(() => moved.evaluate((el) => document.activeElement === el), true, 'focus follows the card');
    assert.equal(await moved.getAttribute('aria-keyshortcuts'), null, 'nothing after the checker');
  },
  'agent inbox: columns count what needs you, runs and is done; a task opens in place to its last steps and one next step; answering it moves it and focus follows; List groups the same tasks': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-inbox--playground&viewMode=story`);
    const inbox = page.getByRole('region', { name: 'Agent inbox' });
    await inbox.waitFor();
    const clean = (s) => s.replace(/\s+/g, ' ').trim();
    const column = (name) => inbox.locator(`.ds-agent-inbox__column--${name} li`).evaluateAll((els) => els.map((el) => el.dataset.task).join(' '));
    assert.equal(clean(await inbox.locator('.ds-agent-inbox__summary').textContent()), '2 need you · 2 running');
    assert.equal(await column('needs'), 'renewals crm', 'a waiting and a failed task need you');
    assert.equal(await column('running'), 'review release');
    assert.equal(await column('done'), 'migrate digest');
    const renewals = inbox.locator('[data-task="renewals"]');
    assert.equal(clean(await renewals.locator('.ds-agent-inbox__footer').textContent()), 'Waiting 4m33 sources99 tool calls');
    assert.equal(await renewals.getByRole('img', { name: 'Needs you' }).count(), 1);

    // A click anywhere on the card opens it: the last steps and Approve, Reject.
    const title = renewals.getByRole('button', { name: 'Send renewal emails' });
    assert.equal(await title.getAttribute('aria-expanded'), 'false');
    await renewals.click({ position: { x: 40, y: 60 } });
    await settles(() => title.getAttribute('aria-expanded'), 'true', 'the card opens');
    assert.equal(clean(await renewals.getByRole('list', { name: 'Last steps' }).textContent()), 'Found 48 renewals in June9mDrafted 48 emails6mWaiting for your OK4m');
    assert.equal(await page.locator(`[id="${await title.getAttribute('aria-controls')}"]`).count(), 1, 'the title controls the steps');

    // Approve: it moves to Running, focus follows its title.
    await renewals.getByRole('button', { name: 'Approve' }).click();
    await settles(() => column('running'), 'renewals review release', 'approved, it runs');
    await settles(() => page.evaluate(() => document.activeElement?.textContent), 'Send renewal emails', 'focus follows the task');
    assert.equal(clean(await inbox.locator('.ds-agent-inbox__summary').textContent()), '1 needs you · 3 running');

    // Opening another closes the first; Retry by keyboard.
    const crm = inbox.locator('[data-task="crm"]');
    await crm.getByRole('button', { name: 'Clean up CRM contacts' }).focus();
    await page.keyboard.press('Enter');
    await settles(() => crm.getByRole('button', { name: 'Retry' }).count(), 1, 'the failed task offers Retry');
    assert.equal(await inbox.getByRole('button', { name: 'Send renewal emails' }).getAttribute('aria-expanded'), 'false');
    await crm.getByRole('button', { name: 'Retry' }).click();
    await settles(() => column('needs'), '', 'nothing needs you');
    assert.equal(clean(await inbox.locator('.ds-agent-inbox__column--needs .ds-badge').textContent()), '0');

    // List: a group per state, the same tasks.
    await inbox.getByRole('button', { name: 'List' }).click();
    await settles(() => inbox.locator('.ds-agent-inbox__group > span:first-child').evaluateAll((els) => els.map((el) => el.textContent).join(', ')), 'Running, Done', 'empty groups are left out');
    assert.equal(await inbox.locator('.ds-agent-inbox__row').count(), 6);
    assert.equal(await inbox.getByRole('button', { name: 'List' }).getAttribute('aria-pressed'), 'true');
  },
  'agent fleet: the header counts agents, what runs and needs you; a card sums up its sub-agents; a click opens an agent to its linked sub-agents and dims the rest; Resolve and Review answer a sub-agent; Escape closes and focus goes back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-fleet--playground&viewMode=story`);
    const fleet = page.getByRole('region', { name: 'Fleet' });
    await fleet.waitFor();
    const clean = (s) => s.replace(/\s+/g, ' ').trim();
    const summary = () => fleet.locator('.ds-agent-fleet__summary').evaluate((el) => [...el.children].map((c) => c.textContent).join(' | '));
    assert.equal(await summary(), '4 agents · 13 sub-agents | 7 running | 1 needs you | $4.80');
    const note = (agent) => fleet.locator(`[data-agent="${agent}"] .ds-agent-fleet__note`).textContent();
    assert.deepEqual(await Promise.all(['launch', 'support', 'release', 'market'].map(note)), ['1 needs you', '2 of 4 running', '1 failed', 'All 3 done']);
    const release = fleet.locator('[data-agent="release"]');
    assert.equal(clean(await release.locator('.ds-agent-fleet__footer').textContent()), '1 failed$0.64· 38m 12s');
    assert.equal(await release.getByRole('img', { name: 'GitHub, Slack' }).count(), 1, 'the tools are read out by name');

    // A click anywhere on the card opens the agent: its sub-agents, linked, and the other agents dimmed.
    const name = release.getByRole('button', { name: 'Release manager' });
    assert.equal(await name.getAttribute('aria-expanded'), 'false');
    await release.click({ position: { x: 150, y: 90 } });
    await settles(() => name.getAttribute('aria-expanded'), 'true', 'the agent opens');
    const subs = fleet.getByRole('list', { name: 'Release manager’s sub-agents' });
    assert.equal(await subs.getAttribute('id'), await name.getAttribute('aria-controls'));
    assert.deepEqual(await subs.locator('li').evaluateAll((els) => els.map((el) => el.dataset.subAgent)), ['changelog', 'ios', 'screenshots']);
    assert.equal(await fleet.locator('.ds-agent-fleet__agent--dimmed').count(), 3, 'the other agents step back');
    await settles(() => fleet.locator('.ds-agent-fleet__links path').count(), 4, 'a stub and a connector per sub-agent');
    const [cy, middle] = await Promise.all([
      fleet.locator('.ds-agent-fleet__links circle').evaluate((el) => el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2),
      release.evaluate((el) => el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2),
    ]);
    assert.ok(Math.abs(cy - middle) <= 1, `the dot sits at the agent's middle (${cy} vs ${middle})`);

    // Resolve answers the failed sub-agent; the lead's footer follows.
    await subs.getByRole('button', { name: 'Resolve' }).click();
    await settles(() => note('release'), '2 of 3 running', 'nothing failed any more');
    assert.equal(await subs.getByRole('button', { name: 'Resolve' }).count(), 0);

    // Opening another agent switches; Escape closes and focus goes back to it.
    const launch = fleet.locator('[data-agent="launch"]');
    await launch.getByRole('button', { name: 'Launch lead' }).focus();
    await page.keyboard.press('Enter');
    await settles(() => fleet.getByRole('list', { name: 'Launch lead’s sub-agents' }).count(), 1, 'Launch lead opens');
    assert.equal(await name.getAttribute('aria-expanded'), 'false');
    await fleet.getByRole('button', { name: 'Review' }).click();
    await settles(() => summary(), '4 agents · 13 sub-agents | 9 running | $4.80', 'nothing needs you');
    await page.keyboard.press('Escape');
    await settles(() => fleet.locator('.ds-agent-fleet__subs').count(), 0, 'Escape closes it');
    await settles(() => page.evaluate(() => document.activeElement?.textContent), 'Launch lead', 'focus goes back to the agent');
  },
  'agent queue: the stats count what waits and runs; Pause keeps focus and parks every worker; − and + ask for a worker less or more within the limits; Retry clears the failure; the chart names the depth now': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-queue--playground&viewMode=story`);
    const queue = page.getByRole('region', { name: 'Queue' });
    await queue.waitFor();
    const stats = () => queue.locator('.ds-agent-queue__stat').evaluateAll((els) => els.map((el) => `${el.querySelector('dt').textContent} ${el.querySelector('dd').textContent}`));
    assert.deepEqual(await stats(), ['Waiting 9', 'Running 4/4', 'Throughput 72/min', 'Wait p95 7s']);
    assert.equal(await queue.locator('.ds-agent-queue__pool .ds-agent-queue__aside').textContent(), '4 of 4 busy');
    assert.equal(await queue.getByRole('img', { name: 'Queue depth over the last 2 minutes: 9 jobs waiting now' }).count(), 1);
    assert.equal(await queue.getByRole('listitem').filter({ hasText: 'Extract invoice fields #2215' }).count(), 1);
    assert.equal(await queue.locator('.ds-agent-queue__more').textContent(), '+7 more');

    // Pause: every worker parks, nothing runs, and focus stays on the toggle, now Resume.
    await queue.getByRole('button', { name: 'Pause' }).click();
    await settles(() => queue.locator('.ds-agent-queue__header .ds-badge').textContent(), 'Paused', 'the badge says paused');
    assert.deepEqual(await stats(), ['Waiting 9', 'Running 0/4', 'Throughput 0/min', 'Wait p95 7s']);
    assert.equal(await queue.locator('.ds-agent-queue__state').count(), 4, 'every worker shows Paused');
    assert.equal(await queue.locator('.ds-agent-queue__slot').count(), 0);
    assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), 'Resume', 'focus stays on the toggle');
    await page.keyboard.press('Enter');
    await settles(() => queue.locator('.ds-agent-queue__slot').count(), 4, 'Resume puts the workers back to work');

    // − and +: one worker more or fewer, within 1 and 8.
    const count = () => queue.locator('.ds-agent-queue__count').textContent();
    await queue.getByRole('button', { name: 'More workers' }).click();
    await settles(count, '5', 'a worker more');
    assert.equal(await queue.locator('[data-worker="worker-5"]').count(), 1);
    const fewer = queue.getByRole('button', { name: 'Fewer workers' });
    for (const n of ['4', '3', '2', '1']) {
      await fewer.click();
      await settles(count, n, `down to ${n}`);
    }
    assert.equal(await fewer.isDisabled(), true, 'no fewer than one worker');

    // Retry: the failure goes, the job queues again.
    assert.equal(await queue.locator('.ds-agent-queue__total--alert').count(), 1);
    await queue.getByRole('button', { name: 'Retry' }).click();
    await settles(() => queue.locator('.ds-agent-queue__failure').count(), 0, 'the failure goes');
    assert.equal((await stats())[0], 'Waiting 10');
    assert.equal(await queue.locator('.ds-agent-queue__total--alert').count(), 0);
  },
  'agent lanes: the header counts what runs and needs you; blocks sit on the time axis with their hand-offs; a block that needs you opens its question, Escape closes it and focus goes back; Reject fails it and Retry runs it again': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-lanes--playground&viewMode=story`);
    const lanes = page.getByRole('region', { name: 'Agents' });
    await lanes.waitFor();
    const summary = () => lanes.locator('.ds-agent-lanes__summary').evaluate((el) => [...el.children].map((c) => c.textContent).join(' | '));
    assert.equal(await summary(), '2 running | 1 needs you');
    const status = (lane) => lanes.locator(`[data-lane="${lane}"] .ds-agent-lanes__status`).allTextContents();
    assert.deepEqual(await Promise.all(['researcher', 'ops', 'writer', 'reviewer'].map(status)), [[], ['Needs you'], ['Idle'], []]);
    const ops = lanes.getByRole('list', { name: 'Ops’s work' });
    assert.deepEqual(await ops.getByRole('listitem').allTextContents(), ['Sync CRM', 'Rotate API keysNeeds you']);
    assert.equal(await lanes.getByRole('img', { name: 'Notion, Slack' }).count(), 1, 'the tools are read out by name');
    assert.equal(await lanes.getByRole('img', { name: 'Running' }).count(), 2, 'two blocks run up to now');
    assert.equal(await lanes.locator('.ds-agent-lanes__handoffs path').count(), 2);
    // Competitor pricing: the first 10 of 30 minutes; it ends where Draft pricing page's hand-off starts.
    const [axis, block] = await Promise.all([
      lanes.locator('[data-lane="researcher"] .ds-agent-lanes__track').evaluate((el) => el.getBoundingClientRect().width),
      lanes.locator('[data-block="competitor"]').evaluate((el) => el.getBoundingClientRect().width),
    ]);
    assert.ok(Math.abs(block - axis / 3) <= 0.5, `a third of the axis (${block} of ${axis})`);

    // A click on the block opens its question; Escape closes it and puts focus back on the block.
    const rotate = ops.getByRole('button', { name: 'Rotate API keys' });
    assert.equal(await rotate.getAttribute('aria-expanded'), 'false');
    await lanes.locator('[data-block="rotate"]').click({ position: { x: 200, y: 13 } });
    await settles(() => rotate.getAttribute('aria-expanded'), 'true', 'the question opens');
    const question = lanes.getByRole('group', { name: 'Rotate 3 production API keys?' });
    assert.equal(await question.getAttribute('id'), await rotate.getAttribute('aria-controls'));
    await question.getByRole('button', { name: 'Reject' }).focus();
    await page.keyboard.press('Escape');
    await settles(() => question.count(), 0, 'Escape closes it');
    await settles(() => page.evaluate(() => document.activeElement?.textContent), 'Rotate API keys', 'focus goes back to the block');

    // Reject fails the block: Retry runs it again. Focus lands on the lane when the block's button goes.
    await page.keyboard.press('Enter');
    await question.getByRole('button', { name: 'Reject' }).click();
    await settles(() => summary(), '2 running | 1 failed', 'the block failed');
    await settles(() => page.evaluate(() => document.activeElement?.dataset.lane), 'ops', 'focus goes to the lane');
    assert.deepEqual(await status('ops'), ['Failed']);
    assert.equal(await lanes.getByRole('img', { name: 'Failed' }).count(), 1);
    await ops.getByRole('button', { name: 'Retry' }).click();
    await settles(() => summary(), '3 running', 'the block runs again');
    assert.equal(await ops.getByRole('button', { name: 'Retry' }).count(), 0);
  },
  'fanout grid: the header and legend count the tasks; hovering a cell opens its card; the arrow keys move through the grid and open each cell’s card, Escape closes it; Retry failed sends the failed ones again': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-fan-out-grid--playground&viewMode=story`);
    const fanout = page.getByRole('region', { name: 'Fan-out' });
    await fanout.waitFor();
    const progress = () => fanout.locator('.ds-fanout-grid__progress').evaluate((el) => [...el.children].map((c) => c.textContent).join(' | '));
    assert.equal(await progress(), '131 | / 240 | $1.77 | ~8.6s left');
    const legend = () => fanout.locator('.ds-fanout-grid__count').allTextContents();
    assert.deepEqual(await legend(), ['131done', '14running', '2retrying', '1failed', '92waiting']);
    const grid = fanout.getByRole('grid', { name: 'Tasks' });
    assert.equal(await grid.getByRole('row').count(), 6);
    assert.equal(await grid.getByRole('gridcell').count(), 240);
    assert.equal(await grid.locator('[tabindex="0"]').count(), 1, 'one cell in the tab order');

    // Hover: the cell's card, which describes it; leaving the grid closes it.
    const tip = fanout.getByRole('tooltip');
    await grid.locator('[data-task="lead-58"]').hover();
    await settles(() => tip.locator('.ds-fanout-grid__tip-label').textContent(), 'Lead #58 · Initech', 'the card opens');
    assert.equal(await tip.getByRole('img', { name: 'failed' }).count(), 1);
    assert.equal(await grid.getByRole('gridcell', { name: 'Lead #58 · Initech: failed' }).getAttribute('aria-describedby'), await tip.getAttribute('id'));
    await page.mouse.move(0, 0);
    await settles(() => tip.count(), 0, 'leaving the grid closes it');

    // Keyboard: arrows and End move through the grid and open each cell's card; Escape closes it.
    await grid.locator('[tabindex="0"]').focus();
    await settles(() => tip.locator('.ds-fanout-grid__tip-label').textContent(), 'Lead #1 · Globex', 'focus opens the card');
    const focused = () => page.evaluate(() => document.activeElement?.dataset.task);
    await page.keyboard.press('ArrowDown');
    await settles(focused, 'lead-41', 'down a row');
    await page.keyboard.press('End');
    await settles(focused, 'lead-80', 'to the end of the row');
    await settles(() => tip.locator('.ds-fanout-grid__tip-label').textContent(), 'Lead #80 · Acme', 'its card opens');
    assert.equal(await grid.locator('[tabindex="0"]').getAttribute('data-task'), 'lead-80');
    await page.keyboard.press('Escape');
    await settles(() => tip.count(), 0, 'Escape closes the card');
    assert.equal(await focused(), 'lead-80', 'focus stays on the cell');

    // Retry failed: the failed task retries.
    await fanout.getByRole('button', { name: 'Retry failed' }).click();
    await settles(legend, ['131done', '14running', '3retrying', '92waiting'], 'the failed task retries');
    assert.equal(await fanout.getByRole('button', { name: 'Retry failed' }).count(), 0);
  },
  'delegate board: Enter picks a task up and focuses the first agent; the arrow keys choose one, which previews its new busy until; Escape puts the task back; Enter hands it over; the Auto switch changes the hint': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-delegate-board--playground&viewMode=story`);
    const board = page.getByRole('region', { name: 'Delegate' });
    await board.waitFor();
    const count = () => board.locator('.ds-delegate-board__count').textContent();
    const focused = () => page.evaluate(() => document.activeElement?.dataset.agent ?? document.activeElement?.textContent?.trim());
    const live = board.locator('[aria-live="polite"]');
    assert.equal(await count(), '3');
    assert.equal(await board.getByRole('list', { name: 'Unassigned' }).getByRole('button').count(), 3);
    assert.equal(await board.getByRole('list', { name: 'Writer’s queue' }).getByRole('listitem').count(), 2);

    // Enter picks Reply to 12 tickets up: focus goes to the first agent.
    await board.getByRole('button', { name: 'Reply to 12 tickets' }).focus();
    await page.keyboard.press('Enter');
    await settles(focused, 'researcher', 'the first agent is focused');
    await settles(count, '2', 'the task leaves the unassigned column');
    assert.match(await live.textContent(), /^Reply to 12 tickets picked up\./);
    const researcher = board.locator('[data-agent="researcher"]');
    assert.equal(await researcher.getAttribute('class'), 'ds-delegate-board__agent ds-delegate-board__agent--over');
    assert.deepEqual(await researcher.locator('.ds-delegate-board__busy').evaluate((el) => [...el.children].map((c) => c.textContent.trim())), ['Busy until', '13:08', '13:20']);

    // ArrowDown: Writer previews 13:17 + 12 minutes.
    await page.keyboard.press('ArrowDown');
    await settles(focused, 'writer', 'down to Writer');
    const writer = board.locator('[data-agent="writer"]');
    await settles(() => writer.locator('.ds-delegate-board__busy .ds-badge__label').textContent(), '13:29', 'Writer previews its new busy until');
    assert.equal(await live.textContent(), 'Reply to 12 tickets to Writer, busy until 13:29');
    assert.equal(await researcher.locator('.ds-delegate-board__busy').count(), 0);

    // Escape puts it back.
    await page.keyboard.press('Escape');
    await settles(focused, 'Reply to 12 tickets', 'focus goes back to the task');
    assert.equal(await count(), '3');
    assert.equal(await live.textContent(), 'Reply to 12 tickets put back.');

    // Enter, ArrowDown, Enter: Writer takes it; focus moves on to the next task.
    await page.keyboard.press('Enter');
    await settles(focused, 'researcher', 'picked up again');
    await page.keyboard.press('ArrowDown');
    await settles(focused, 'writer', 'over Writer');
    await page.keyboard.press('Enter');
    await settles(() => board.getByRole('list', { name: 'Writer’s queue' }).locator('.ds-delegate-board__label').allTextContents(), ['Write release notes', 'Clean up CRM duplicates', 'Reply to 12 tickets'], 'Writer queues it');
    await settles(() => writer.locator('.ds-delegate-board__until').textContent(), 'Busy until 13:29', 'Writer is busy longer');
    assert.equal(await count(), '2');
    assert.equal(await live.textContent(), 'Reply to 12 tickets handed to Writer.');
    await settles(focused, 'Draft pricing FAQ', 'focus moves to the next task');

    // Auto: the hint says new tasks go to whoever is free first.
    const hint = () => board.locator('.ds-delegate-board__hint').textContent();
    assert.equal(await hint(), 'Drag a task onto an agent');
    await board.getByRole('switch', { name: 'Auto' }).click();
    await settles(hint, 'New tasks go to whoever is free first', 'Auto changes the hint');
    assert.equal(await board.getByRole('switch', { name: 'Auto' }).isChecked(), true);
  },
  'collaboration stream: each message names who it is from and for; a filter shows one agent’s messages and the composer writes to it; Details opens a message’s rows; Reply answers a question in the composer and an answer goes to the asker': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-collaboration-stream--playground&viewMode=story`);
    const stream = page.getByRole('region', { name: 'Agent conversation' });
    await stream.waitFor();
    const messages = stream.getByRole('list', { name: 'Messages' });
    const shown = () => messages.locator(':scope > li').evaluateAll((els) => els.map((el) => el.dataset.item));
    const target = () => stream.locator('.ds-collaboration-stream__target').textContent();
    const filters = stream.getByRole('group', { name: 'Show messages of' });
    assert.deepEqual(await shown(), ['brief', 'started', 'copy', 'prices', 'too-long', 'cut', 'which-price', 'writing']);
    assert.equal(await filters.getByRole('button', { name: 'Everyone' }).getAttribute('aria-pressed'), 'true');
    assert.equal(await target(), 'to everyone');
    const head = (item) => item.locator('.ds-collaboration-stream__head').evaluate((el) => [...el.children].map((c) => c.textContent.replace(/\s+/g, ' ').trim()).join(' | '));
    assert.equal(await head(messages.locator('[data-item="prices"]')), 'Researcher | to Orchestrator | Handoff | 14:06');
    assert.equal(await head(messages.locator('[data-item="which-price"]')), 'Coder | to you | Needs you | 14:11');

    // Filter to Writer: what Writer sent or got, no events; the composer writes to Writer. Pressing it again keeps it.
    await filters.getByRole('button', { name: 'Writer' }).click();
    await settles(shown, ['copy', 'too-long', 'cut'], 'Writer’s messages');
    await filters.getByRole('button', { name: 'Writer' }).click();
    await settles(() => filters.getByRole('button', { name: 'Writer' }).getAttribute('aria-pressed'), 'true', 'the filter stays on');
    assert.equal(await target(), 'to Writer');
    await filters.getByRole('button', { name: 'Everyone' }).click();
    await settles(() => shown().then((ids) => ids.length), 8, 'everyone again');

    // Details: the toggle opens the message’s rows.
    const toggle = messages.locator('[data-item="prices"]').getByRole('button', { name: 'Details' });
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    await toggle.click();
    await settles(() => toggle.getAttribute('aria-expanded'), 'true', 'Details opens');
    const rows = page.locator(`#${await toggle.getAttribute('aria-controls')}`);
    assert.deepEqual(await rows.locator('dt').allTextContents(), ['Model', 'Tokens', 'Cost', 'Tools', 'Took']);
    assert.equal(await rows.locator('dd').first().textContent(), 'Sonnet 5.5');
    await toggle.click();
    await settles(() => toggle.getAttribute('aria-expanded'), 'false', 'and closes');

    // Reply: the composer answers Coder, quoting the question; Stop answering ends it.
    const question = messages.locator('[data-item="which-price"]');
    await question.getByRole('button', { name: 'Reply' }).click();
    const answering = stream.locator('.ds-collaboration-stream__answering');
    await settles(() => answering.evaluate((el) => [...el.children].map((c) => c.textContent.trim()).filter(Boolean).join(' | ')), 'Answering Coder: | Which one do I ship?', 'the composer answers Coder');
    assert.equal(await target(), 'to Coder');
    await settles(() => page.evaluate(() => document.activeElement?.tagName), 'TEXTAREA', 'the composer has focus');
    await stream.getByRole('button', { name: 'Stop answering' }).click();
    await settles(() => answering.count(), 0, 'Stop answering');
    assert.equal(await target(), 'to everyone');

    // An answer goes to the agent that asked.
    await question.getByRole('button', { name: '$12' }).click();
    await settles(() => shown().then((ids) => ids.length), 9, 'the answer is sent');
    const last = messages.locator(':scope > li').last();
    assert.equal(await last.locator('.ds-collaboration-stream__text').textContent(), '$12');
    assert.equal(await head(last), 'You | to Coder | 14:13');
  },
  'agent cursors: the bar names the document, the agents in it and what waits; a suggestion opens its card (Escape closes it), Accept and Reject settle it and the count follows; answering a comment clears it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-cursors--playground&viewMode=story`);
    const doc = page.getByRole('region', { name: 'Shared document' });
    await doc.waitFor();
    const path = doc.getByRole('navigation', { name: 'Document' });
    assert.deepEqual(await path.getByRole('listitem').allTextContents(), ['Product', 'Launches']);
    assert.equal(await path.getByRole('listitem').last().getAttribute('aria-current'), 'page');
    assert.deepEqual(await doc.getByRole('list', { name: 'In this document' }).getByRole('listitem').allTextContents(), ['Writer', 'Designer', 'Coder']);
    const pending = () => doc.locator('.ds-agent-cursors__pending').evaluateAll((els) => els.map((el) => el.textContent).join(''));
    assert.equal(await pending(), '2 suggestions · 1 comment');
    assert.equal(await doc.locator('.ds-agent-cursors__cost').textContent(), '$1.00');

    // Writer’s suggestion: its card says who, what it cost and why; Escape closes it and focus goes back.
    const plan = doc.getByRole('button', { name: /^removed brief added plan\s*, suggested by Writer$/ });
    assert.equal(await plan.getAttribute('aria-expanded'), 'false');
    await plan.click();
    await settles(() => plan.getAttribute('aria-expanded'), 'true', 'the suggestion opens');
    const card = page.locator(`#${await plan.getAttribute('aria-controls')}`);
    assert.equal(await card.getAttribute('role'), 'group');
    assert.equal(await card.getAttribute('aria-label'), 'Writer’s suggestion');
    assert.equal(await card.locator('.ds-agent-cursors__who').evaluate((el) => [...el.children].map((c) => c.textContent).filter(Boolean).join(' | ')), 'Writer | $0.02');
    assert.equal(await card.locator('.ds-agent-cursors__reason').textContent(), '“plan” fits the page: it covers dates and owners, not only the pitch.');
    await card.getByRole('button', { name: 'Accept' }).focus();
    await page.keyboard.press('Escape');
    await settles(() => plan.getAttribute('aria-expanded'), 'false', 'Escape closes it');
    await settles(() => plan.evaluate((el) => el === document.activeElement), true, 'focus goes back to the suggestion');

    // Accept keeps “plan”; the count follows.
    await plan.click();
    await doc.getByRole('group', { name: 'Writer’s suggestion' }).getByRole('button', { name: 'Accept' }).click();
    const title = doc.locator('.ds-agent-cursors__title');
    await settles(() => title.textContent(), 'Pulse 2.0 launch plan', 'Accept keeps the new word');
    await settles(pending, '1 suggestion · 1 comment', 'one suggestion left');

    // Reject keeps the old date; with no suggestion left Accept all goes.
    await doc.getByRole('button', { name: /^removed second week of November added Nov 10\s*, suggested by Coder$/ }).click();
    await doc.getByRole('group', { name: 'Coder’s suggestion' }).getByRole('button', { name: 'Reject' }).click();
    await settles(() => doc.locator('.ds-agent-cursors__line').nth(2).textContent(), '  everyone: "second week of November",', 'Reject keeps the old words');
    await settles(pending, '1 comment', 'no suggestion left');
    assert.equal(await doc.getByRole('button', { name: 'Accept all' }).count(), 0);

    // Coder’s comment outlines its block until it is answered.
    const comment = doc.getByRole('note', { name: 'Comment from Coder' });
    assert.equal(await comment.locator('.ds-badge').textContent(), 'Needs you');
    assert.match(await doc.locator('[data-block="rollout"]').getAttribute('class'), /ds-agent-cursors__block--commented/);
    await comment.getByRole('button', { name: 'Use Nov 11' }).click();
    await settles(() => comment.count(), 0, 'the answered comment goes');
    await settles(pending, '', 'nothing waits');
    assert.doesNotMatch(await doc.locator('[data-block="rollout"]').getAttribute('class'), /--commented/);
  },
  'agent findings: the header adds up the agents’ checks, critical issues and warnings; each agent shows its progress and counts; a finding opens to its detail and Dismiss removes it; when all are done the feed is most severe first; a clean run says so': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-findings--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Verification' });
    await card.waitFor();
    assert.equal(await card.locator('.ds-agent-findings__checks').textContent(), '32 of 64 checks');
    assert.equal(await card.locator('.ds-agent-findings__totals').evaluate((el) => [...el.children].map((c) => c.textContent).join(' | ')), '2 critical | 2 warnings');
    const agents = card.getByRole('list', { name: 'Agents' }).getByRole('listitem');
    assert.deepEqual(await agents.locator('.ds-agent-findings__agent-name').allTextContents(), ['Auditor', 'Fuzzer', 'Prover', 'Gas review']);
    const auditor = agents.first();
    assert.equal(await auditor.locator('.ds-agent-findings__task').textContent(), 'Checking access control on mint');
    assert.equal(await auditor.locator('.ds-agent-findings__count').textContent(), '11/24 checks');
    assert.deepEqual(await auditor.locator('.ds-agent-findings__tally').allTextContents(), ['1 critical', '1 warning']);
    assert.equal(await auditor.locator('.ds-agent-findings__progress svg').count(), 1);
    assert.match(await agents.nth(1).locator('.ds-agent-findings__tally--critical').getAttribute('class'), /--zero/);

    // The feed: newest first, each with its severity, agent and place.
    const feed = card.getByRole('list', { name: 'Latest findings' });
    const titles = () => feed.locator('.ds-agent-findings__finding-title').allTextContents();
    assert.deepEqual(await titles(), ['totalSupply can differ from the sum of balances', 'Owner can mint without a cap', 'Loop reads storage on every pass', 'Return value of transfer is not checked']);
    assert.deepEqual(await feed.locator('.ds-badge').allTextContents(), ['Critical', 'Warning', 'Note', 'Warning']);
    const supply = feed.getByRole('button', { name: /^Critical totalSupply can differ from the sum of balances now Prover Token\.sol:204$/ });
    assert.equal(await supply.getAttribute('aria-expanded'), 'false');

    // It opens to its detail; another one closes it; Dismiss removes it.
    await supply.click();
    await settles(() => supply.getAttribute('aria-expanded'), 'true', 'the finding opens');
    const detail = page.locator(`#${await supply.getAttribute('aria-controls')}`);
    assert.match(await detail.locator('.ds-agent-findings__text').textContent(), /^Burn lowers a balance/);
    assert.equal(await detail.getByRole('button', { name: 'Open in editor' }).count(), 1);
    const mint = feed.getByRole('button', { name: /^Warning Owner can mint without a cap/ });
    await mint.click();
    await settles(() => supply.getAttribute('aria-expanded'), 'false', 'opening another closes it');
    await settles(() => mint.getAttribute('aria-expanded'), 'true', 'the other opens');
    await feed.getByRole('button', { name: 'Dismiss' }).click();
    await settles(titles, ['totalSupply can differ from the sum of balances', 'Loop reads storage on every pass', 'Return value of transfer is not checked'], 'Dismiss removes it');

    // Done: every finding, most severe first; each agent shows a check.
    await page.goto(`${base}/iframe.html?id=patterns-agent-findings--done-with-findings&viewMode=story`);
    const done = page.getByRole('region', { name: 'Verification' });
    await done.waitFor();
    assert.equal(await done.locator('.ds-agent-findings__checks').textContent(), '64 of 64 checks');
    assert.equal(await done.locator('.ds-agent-findings__status').count(), 4);
    assert.deepEqual(await done.getByRole('list', { name: 'All findings' }).locator('.ds-badge').allTextContents(), ['Critical', 'Critical', 'Warning', 'Warning', 'Note']);

    // Clean: nothing found.
    await page.goto(`${base}/iframe.html?id=patterns-agent-findings--clean&viewMode=story`);
    const clean = page.getByRole('region', { name: 'Verification' });
    await clean.waitFor();
    assert.equal(await clean.locator('.ds-agent-findings__totals').textContent(), 'No findings');
    assert.equal((await clean.locator('.ds-agent-findings__empty').textContent()).trim(), 'No findings. All 64 checks passed.');
  },
  'agent plan: a named card with its steps; in review a step is renamed (Enter or a double-click), moved (arrows or a drag on its grip), removed and added; ⌘↵ runs it; running, failed and done mark each step': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-plan--review&viewMode=story`);
    const card = page.locator('section.ds-agent-plan');
    const steps = page.getByRole('list', { name: 'Steps' });
    await steps.waitFor();
    const labels = () => steps.locator('.ds-agent-plan__label').evaluateAll((els) => els.map((el) => el.textContent.trim()));
    const hint = card.locator('footer [role="status"]');
    assert.equal(await card.getAttribute('aria-labelledby'), await page.getByRole('heading', { level: 3, name: 'Move the help center to the new domain' }).getAttribute('id'));
    assert.equal((await card.locator('.ds-agent-plan__meta > span').first().textContent()).trim(), 'Plan · 5 steps');
    assert.deepEqual(await labels(), ['Export every article', 'Rewrite the internal links', 'Import into the new help center', 'Check for broken links', 'Tell the support team']);
    assert.equal((await hint.textContent()).trim(), 'Drag to reorder');
    assert.equal(await page.getByRole('button', { name: /Run plan/ }).getAttribute('aria-keyshortcuts'), 'Meta+Enter Control+Enter');

    // The grip and Remove show on the row under the pointer.
    const grip2 = page.getByRole('button', { name: 'Move step 2', exact: true });
    const opacity = (locator) => locator.evaluate((el) => getComputedStyle(el).opacity);
    assert.equal(await opacity(grip2), '0', 'no grip until hovered');
    await steps.locator('[data-step="rewrite"]').hover();
    await settles(() => opacity(grip2), '1', 'hover shows the grip');
    assert.equal(await opacity(page.getByRole('button', { name: 'Remove step 2' })), '1', 'and Remove');

    // ArrowUp on a grip moves the step; focus stays on its grip.
    await grip2.focus();
    assert.equal(await grip2.getAttribute('aria-keyshortcuts'), 'ArrowUp ArrowDown');
    await page.keyboard.press('ArrowUp');
    await settles(async () => (await labels())[0], 'Rewrite the internal links', 'ArrowUp moves it up');
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Move step 1', 'focus stays on its grip');
    assert.equal((await hint.textContent()).trim(), 'Moved to step 1');
    await page.keyboard.press('ArrowDown');
    await settles(async () => (await labels())[1], 'Rewrite the internal links', 'ArrowDown moves it back');

    // Enter on a name renames it: Enter saves, Escape cancels; focus returns to the name.
    const exportName = page.getByRole('button', { name: /^Export every article, Rename step 1$/ });
    await exportName.focus();
    await page.keyboard.press('Enter');
    const field = page.getByRole('textbox', { name: 'Rename step 1' });
    await settles(() => field.evaluate((el) => document.activeElement === el), true, 'the Input takes focus');
    assert.equal(await field.inputValue(), 'Export every article');
    assert.equal((await hint.textContent()).trim(), 'Enter to save · Esc to cancel');
    await field.fill('Export the articles');
    await page.keyboard.press('Escape');
    await settles(async () => (await labels())[0], 'Export every article', 'Escape keeps the old name');
    await settles(() => page.evaluate(() => document.activeElement?.classList.contains('ds-agent-plan__label')), true, 'focus returns to the name');
    await page.getByRole('button', { name: /Rewrite the internal links, Rename step 2/ }).dblclick();
    await page.getByRole('textbox', { name: 'Rename step 2' }).fill('Rewrite every link');
    await page.keyboard.press('Enter');
    await settles(async () => (await labels())[1], 'Rewrite every link', 'a double-click renames, Enter saves');

    // A drag on a grip lifts the step, shows where it lands, and moves it there.
    await steps.locator('[data-step="export"]').hover();
    const grip1 = page.getByRole('button', { name: 'Move step 1', exact: true });
    const from = await grip1.boundingBox();
    const to = await steps.locator('[data-step="import"]').boundingBox();
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width / 2, to.y + to.height - 4, { steps: 6 });
    await settles(() => card.locator('.ds-agent-plan__drop').count(), 1, 'the drop line shows');
    assert.equal(await card.locator('.ds-agent-plan__step--lifted').count(), 1, 'the step is lifted');
    assert.equal((await hint.textContent()).trim(), 'Drop to move step 3');
    await page.mouse.up();
    await settles(async () => (await labels()).slice(0, 3).join(' | '), 'Rewrite every link | Import into the new help center | Export every article', 'dropped after Import');
    assert.equal(await card.locator('.ds-agent-plan__drop, .ds-agent-plan__step--lifted').count(), 0);

    // Remove, then Add step (its name opens in an Input).
    await steps.locator('[data-step="tell"]').hover();
    await page.getByRole('button', { name: 'Remove step 5' }).click();
    await settles(async () => (await labels()).length, 4, 'Remove takes the step out');
    assert.equal((await card.locator('.ds-agent-plan__meta > span').first().textContent()).trim(), 'Plan · 4 steps');
    await page.getByRole('button', { name: 'Add step' }).click();
    const added = page.getByRole('textbox', { name: 'Rename step 5' });
    await settles(() => added.evaluate((el) => document.activeElement === el), true, 'Add step opens its name');
    await added.fill('Close the old help center');
    await page.keyboard.press('Enter');
    await settles(async () => (await labels())[4], 'Close the old help center');

    // ⌘↵ (Ctrl+Enter) runs the plan.
    await page.goto(`${base}/iframe.html?id=patterns-agent-plan--playground&viewMode=story`);
    await steps.waitFor();
    await page.getByRole('button', { name: /Export every article, Rename/ }).focus();
    await page.keyboard.press('Control+Enter');
    await settles(() => card.evaluate((el) => el.classList.contains('ds-agent-plan--running')), true, 'Ctrl+Enter runs it');
    assert.equal(await card.locator('.ds-agent-plan__step--running .ds-spinner').count(), 1);
    assert.equal(await page.getByRole('button', { name: 'Pause' }).count(), 1);

    await page.goto(`${base}/iframe.html?id=patterns-agent-plan--running&viewMode=story`);
    await steps.waitFor();
    const marks = await steps.locator(':scope > li').evaluateAll((els) => els.map((el) => el.className.replace('ds-agent-plan__step ds-agent-plan__step--', '')));
    assert.deepEqual(marks, ['done', 'done', 'running', 'pending', 'pending']);
    assert.equal((await steps.locator('.ds-agent-plan__activity').textContent()).trim(), 'Importing');
    assert.equal((await hint.textContent()).trim(), '2 of 5 done');
    assert.equal(await page.getByRole('button', { name: /^Move step/ }).count(), 0, 'no grips while it runs');
    assert.equal(await page.getByRole('button', { name: 'Add step' }).count(), 0);

    await page.goto(`${base}/iframe.html?id=patterns-agent-plan--failed&viewMode=story`);
    await steps.waitFor();
    const failed = steps.locator('.ds-agent-plan__step--failed');
    assert.equal((await failed.locator('.ds-agent-plan__activity').textContent()).trim(), 'Failed');
    assert.equal((await failed.locator('.ds-agent-plan__error').textContent()).trim(), '14 links still point to help.old.io.');
    for (const name of ['Retry from here', 'Show links']) assert.equal(await failed.getByRole('button', { name }).count(), 1, name);
    for (const name of ['Edit plan', 'Cancel']) assert.equal(await card.locator('footer').getByRole('button', { name }).count(), 1, name);

    await page.goto(`${base}/iframe.html?id=patterns-agent-plan--done&viewMode=story`);
    await steps.waitFor();
    assert.equal((await hint.textContent()).trim(), 'All 5 steps done');
    assert.equal(await steps.locator('.ds-agent-plan__detail').count(), 0, 'done: one line per step');
    assert.equal(await page.getByRole('button', { name: 'Run again' }).count(), 1);
  },
  'switch: role switch; label click and Space toggle; disabled does not; error describes it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-switch--with-description&viewMode=story`);
    const onboarding = page.getByRole('switch', { name: 'User onboarding emails' });
    await onboarding.waitFor();
    assert.equal(await onboarding.isChecked(), true);
    await page.getByText('User onboarding emails').click();
    await settles(() => onboarding.isChecked(), false, 'the label toggles it');
    await onboarding.focus();
    await page.keyboard.press('Space');
    await settles(() => onboarding.isChecked(), true, 'Space toggles it');
    const thumb = page.locator('.ds-switch__thumb').first();
    assert.notEqual(await thumb.evaluate((el) => getComputedStyle(el).translate), 'none', 'the thumb moves to the end when on');
    const disabled = page.getByRole('switch', { name: 'Product update notifications' });
    await page.getByText('Product update notifications').click({ force: true });
    assert.equal(await disabled.isChecked(), false, 'a disabled switch does not toggle');
    const disabledField = page.locator('.ds-field').filter({ has: disabled });
    assert.equal(await disabledField.locator('.ds-field__label').evaluate((el) => getComputedStyle(el).opacity), '0.5', 'the disabled label fades');
    assert.equal(await disabledField.locator('.ds-field__caption').evaluate((el) => getComputedStyle(el).opacity), '0.5', 'and so does its description');
    await page.goto(`${base}/iframe.html?id=components-switch--invalid&viewMode=story`);
    const twoFactor = page.getByRole('switch', { name: 'Two-factor authentication' });
    assert.equal(await twoFactor.getAttribute('aria-invalid'), 'true');
    const switchShadow = () => twoFactor.evaluate((el) => getComputedStyle(el).boxShadow);
    assert.match(await switchShadow(), /^rgb\(193, 0, 7\)/, 'Invalid: a red stroke');
    assert.doesNotMatch(await switchShadow(), / 0px 0px 0px 3px/, 'and no ring at rest');
    await page.keyboard.press('Tab');
    assert.match(await switchShadow(), /^rgb\(193, 0, 7\).* 0px 0px 0px 3px/, 'keyboard focus adds the ring');
    assert.equal(await page.locator(`#${await twoFactor.getAttribute('aria-describedby')}`).textContent(), 'Required for admins — turn it on to keep the role.');
  },
  'popover: the trigger controls a named non-modal dialog; focus moves in; Escape returns focus; a click outside and a close button close it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-popover--filters&viewMode=story`);
    const trigger = page.getByRole('button', { name: 'Filters' });
    await trigger.waitFor();
    assert.equal(await trigger.getAttribute('aria-haspopup'), 'dialog');
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.getByRole('dialog').count(), 0, 'closed at first');
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Filters' });
    await dialog.waitFor();
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(await trigger.getAttribute('aria-controls'), await dialog.getAttribute('id'), 'the trigger controls the panel');
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('type')), 'checkbox', 'focus moves to the first control');
    const [t, d] = await Promise.all([trigger.boundingBox(), dialog.boundingBox()]);
    assert.equal(Math.round(d.y - (t.y + t.height)), 4, '4 px under the trigger');
    assert.equal(Math.round(d.x), Math.round(t.x), 'align start lines up with the trigger');
    await page.keyboard.press('Escape');
    await settles(() => dialog.isVisible(), false, 'Escape closes it');
    await settles(() => page.evaluate(() => document.activeElement?.textContent.trim()), 'Filters', 'focus returns to the trigger');
    await trigger.click();
    await dialog.waitFor();
    await page.mouse.click(700, 500);
    await settles(() => dialog.isVisible(), false, 'a click outside closes it');
    await trigger.click();
    await dialog.waitFor();
    await dialog.getByRole('button', { name: 'Show 128 stays' }).click();
    await settles(() => dialog.isVisible(), false, 'a close button closes it');
    await settles(() => page.evaluate(() => document.activeElement?.textContent.trim()), 'Filters', 'and focus returns to the trigger');
  },
  'message actions: a named group; Copy turns into Copied; Regenerate adds a version to switch between; thumbs are pressed toggles, down asks what was wrong in a Popover; Read aloud is pressed while it reads': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-message-actions--in-a-message&viewMode=story`);
    const bar = page.getByRole('group', { name: 'Message actions' });
    await bar.waitFor();
    await bar.getByRole('button', { name: 'Copy' }).click();
    await bar.getByRole('button', { name: 'Copied' }).waitFor();
    await settles(async () => (await bar.getByRole('status').textContent()).trim(), 'Copied', 'Copied is read out');
    await bar.getByRole('button', { name: 'Copy' }).waitFor({ timeout: 4000 });
    assert.equal(await bar.getByRole('group', { name: /^Version/ }).count(), 0, 'one version: no ‹ 1 / 1 ›');
    await bar.getByRole('button', { name: 'Regenerate' }).click();
    const versions = bar.getByRole('group', { name: 'Version 2 of 2' });
    await versions.waitFor();
    assert.equal(await versions.getByRole('button', { name: 'Next version' }).isDisabled(), true);
    await versions.getByRole('button', { name: 'Previous version' }).click();
    await bar.getByRole('group', { name: 'Version 1 of 2' }).waitFor();
    const good = bar.getByRole('button', { name: 'Good response' });
    const bad = bar.getByRole('button', { name: 'Bad response' });
    await good.click();
    await settles(() => good.getAttribute('aria-pressed'), 'true');
    await bad.click();
    await settles(() => good.getAttribute('aria-pressed'), 'false', 'one rating at a time');
    assert.equal(await bad.getAttribute('aria-pressed'), 'true');
    const dialog = page.getByRole('dialog', { name: 'What was wrong?' });
    await dialog.waitFor();
    assert.equal(await bad.getAttribute('aria-expanded'), 'true');
    await settles(() => page.evaluate(() => document.activeElement?.textContent.trim()), 'Not true', 'focus moves to the first reason');
    await dialog.getByRole('button', { name: 'Too long' }).click();
    await settles(() => dialog.isVisible(), false, 'a reason closes it');
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Bad response', 'focus goes back to thumbs down');
    await bad.click();
    await settles(() => bad.getAttribute('aria-pressed'), 'false', 'pressed again takes the rating back');
    assert.equal(await dialog.isVisible(), false, 'and does not ask');
    const read = bar.getByRole('button', { name: 'Read aloud' });
    await read.click();
    await settles(() => read.getAttribute('aria-pressed'), 'true');
    await bar.locator('.ds-message-actions__wave').waitFor();
    assert.equal(await bar.locator('.ds-message-actions__wave').getAttribute('aria-hidden'), 'true');
    await read.click();
    await settles(() => bar.locator('.ds-message-actions__wave').count(), 0, 'Pause stops it');
    await page.goto(`${base}/iframe.html?id=patterns-message-actions--thumbs-down&viewMode=story`);
    await page.getByRole('button', { name: 'Bad response' }).click();
    await page.getByRole('dialog', { name: 'What was wrong?' }).waitFor();
    await settles(() => page.evaluate(() => document.activeElement?.textContent.trim()), 'Not true');
    await page.keyboard.press('Escape');
    await settles(() => page.getByRole('dialog', { name: 'What was wrong?' }).isVisible(), false, 'Escape closes it');
    assert.equal((await page.getByText(/^Rating:/).textContent()).trim(), 'Rating: down', 'the rating stays');
    await page.getByRole('button', { name: 'Good response' }).click();
    await settles(async () => (await page.getByText(/^Rating:/).textContent()).trim(), 'Rating: up');
  },
  'model picker: the trigger opens a named menu; arrows point at a model and show its speed, quality and cost; Enter chooses it; the thinking switch opens the effort and marks the trigger; Escape closes': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-model-picker--alone&viewMode=story`);
    const trigger = page.getByRole('button', { name: 'Sonnet 4.5', exact: true });
    await trigger.waitFor();
    assert.equal(await trigger.getAttribute('aria-haspopup'), 'dialog');
    await trigger.click();
    const menu = page.getByRole('dialog', { name: 'Model' });
    await menu.waitFor();
    const list = menu.getByRole('listbox', { name: 'Models' });
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('role')), 'listbox', 'focus moves to the models');
    assert.equal(await list.getByRole('option', { selected: true }).getAttribute('id'), await list.getByRole('option', { name: 'Sonnet 4.5' }).getAttribute('id'), 'the chosen model is selected');
    await page.keyboard.press('ArrowDown');
    const sonnetId = await list.getByRole('option', { name: 'Sonnet 4.5' }).getAttribute('id');
    await settles(() => list.getAttribute('aria-activedescendant'), sonnetId, 'the first arrow points at the chosen model');
    await page.keyboard.press('ArrowDown');
    const opus = list.getByRole('option', { name: 'Opus 4.1' });
    const opusId = await opus.getAttribute('id');
    await settles(() => list.getAttribute('aria-activedescendant'), opusId);
    assert.equal(await opus.locator('dt').allTextContents().then((t) => t.join(',')), 'Speed,Quality,Cost', 'pointing shows the bars');
    assert.match(await opus.locator('dd').first().textContent(), /1 of 5/);
    assert.match(await menu.locator('.ds-model-picker__note').textContent(), /\$15/, 'the note follows the model pointed at');
    await page.keyboard.press('Enter');
    await settles(() => menu.isVisible(), false, 'Enter chooses and closes');
    const chosen = page.getByRole('button', { name: 'Opus 4.1', exact: true });
    await chosen.waitFor();
    await settles(() => page.evaluate(() => document.activeElement?.textContent.trim()), 'Opus 4.1', 'focus goes back to the trigger');
    await chosen.click();
    await menu.waitFor();
    const thinking = menu.getByRole('switch', { name: 'Extended thinking' });
    assert.equal(await menu.getByRole('group', { name: 'Effort' }).count(), 0, 'no effort while thinking is off');
    await thinking.click();
    await settles(() => thinking.isChecked(), true);
    const effort = menu.getByRole('group', { name: 'Effort' });
    await effort.waitFor();
    assert.equal(await effort.getByRole('button', { name: 'Medium' }).getAttribute('aria-pressed'), 'true');
    assert.match(await menu.locator('.ds-model-picker__note').textContent(), /\+ thinking$/);
    await page.getByRole('button', { name: 'Opus 4.1 · Thinking' }).waitFor();
    await page.keyboard.press('Escape');
    await settles(() => menu.isVisible(), false, 'Escape closes it');
    await page.getByRole('button', { name: 'Opus 4.1 · Thinking' }).click();
    await menu.getByRole('option', { name: 'Haiku 4.5' }).click();
    await page.getByRole('button', { name: 'Haiku 4.5 · Thinking' }).waitFor();
  },
  'context window: a named region; the parts are a list with their sizes; Files opens into files to remove, which frees their room; Compact shows Compacting… and shrinks the conversation; nearly full turns amber': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-context-window--in-use&viewMode=story`);
    const card = page.getByRole('region', { name: 'Context window' });
    await card.waitFor();
    assert.equal(await card.locator('.ds-context-window__amount').textContent(), '136.4K');
    assert.equal((await card.locator('.ds-context-window__share').textContent()).trim(), '68%');
    const parts = card.getByRole('list', { name: 'What fills the context' });
    assert.equal(await parts.locator(':scope > li').count(), 5);
    assert.equal(await card.locator('.ds-context-window__cell').count(), 200, 'every cell a slice of the window');
    assert.equal(await card.locator('.ds-context-window__cell:not(.ds-context-window__cell--free)').count(), 137, 'used cells follow the sizes');
    const files = card.getByRole('button', { name: 'Files' });
    assert.equal(await files.getAttribute('aria-expanded'), 'false');
    await files.click();
    await settles(() => files.getAttribute('aria-expanded'), 'true');
    const list = card.locator(`[id="${await files.getAttribute('aria-controls')}"]`);
    assert.equal(await list.locator('li').count(), 3);
    await card.getByRole('button', { name: 'Remove orders-2026.csv' }).click();
    await settles(() => list.locator('li').count(), 2, 'the file is gone');
    assert.equal(await card.locator('.ds-context-window__amount').textContent(), '94.8K', 'and its room is free');
    assert.equal(await card.locator('.ds-context-window__left').textContent(), '105.2K left');
    await card.getByRole('button', { name: 'Compact' }).click();
    await card.getByRole('status').filter({ hasText: 'Compacting…' }).waitFor();
    await card.getByRole('button', { name: 'Compact' }).waitFor({ timeout: 5000 });
    await settles(() => parts.locator(':scope > li').nth(3).locator('.ds-context-window__size').textContent(), '8.4K', 'the conversation is a summary now');
    await page.goto(`${base}/iframe.html?id=patterns-context-window--nearly-full&viewMode=story`);
    const full = page.getByRole('region', { name: 'Context window' });
    await full.waitFor();
    assert.equal(await full.locator('.ds-context-window__left').textContent(), '24.4K left · it will start forgetting soon');
    assert.match(await full.getByRole('button', { name: 'New chat' }).getAttribute('class'), /ds-button--default/, 'New chat comes first');
  },
  'ai answer: an article named by its question; the sources a numbered list of links; related questions in a named group; streaming it is busy with Stop, stopped it says so with Continue, then it finishes': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-ai-answer--answered&viewMode=story`);
    const answer = page.getByRole('article', { name: 'How long does a refund to a card take?' });
    await answer.waitFor();
    const sources = answer.getByRole('list', { name: 'Sources' });
    assert.equal(await sources.getByRole('link').count(), 3, 'each source is a link');
    assert.match((await sources.getByRole('link').first().textContent()).replace(/\s/g, ''), /^Notion1Refundpolicy/);
    assert.equal((await sources.getByRole('button').textContent()).replace(/\s/g, ''), '+3more');
    assert.equal(await answer.getByRole('group', { name: 'Related' }).getByRole('button').count(), 2);
    assert.equal(await answer.getByRole('group', { name: 'Message actions' }).count(), 1, 'the actions are Message Actions');
    assert.equal((await answer.locator('.ds-ai-answer__meta').textContent()).trim(), 'Answered in 3.4 s');
    await page.goto(`${base}/iframe.html?id=patterns-ai-answer--streaming&viewMode=story`);
    const live = page.getByRole('article', { name: 'How long does a refund to a card take?' });
    await live.waitFor();
    assert.equal(await live.getAttribute('aria-busy'), 'true', 'busy while it streams');
    assert.match(await live.getByRole('list', { name: 'Sources' }).textContent(), /Searching…/, 'the sources still load');
    await live.getByRole('button', { name: 'Stop' }).click();
    await live.getByText('Stopped – the answer may be incomplete').waitFor();
    await settles(() => live.getAttribute('aria-busy'), null);
    await live.getByRole('button', { name: 'Continue' }).click();
    await live.getByText('Answered in 3.4 s').waitFor({ timeout: 8000 });
    await settles(() => live.locator('.ds-ai-answer__caret').count(), 0, 'no caret once done');
  },
  'cited answer: pointing at a citation lights its sentences and source and says where it is cited; a click opens the passage it quotes, the source chip shows it pressed and closes it again': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-cited-answer--at-rest&viewMode=story`);
    const card = page.locator('.ds-cited-answer');
    await card.waitFor();
    const status = card.locator('.ds-cited-answer__status');
    assert.equal((await status.textContent()).trim(), 'Ask about any sentence');
    const cite2 = card.getByRole('button', { name: 'Source 2, Refund policy' }).first();
    await cite2.hover();
    await settles(async () => /ds-cited-answer--focused/.test(await card.getAttribute('class')), true, 'the rest fades');
    assert.equal(await card.locator('.ds-cited-answer__claim[data-lit]').count(), 2, 'both sentences citing source 2 light up');
    assert.equal((await status.textContent()).trim(), 'Refund policy · cited in 2 sentences');
    assert.equal((await card.locator('.ds-cited-answer__source[data-active]').textContent()).replace(/\s/g, ''), 'Refundpolicy2');
    await page.mouse.move(0, 0);
    await settles(async () => (await status.textContent()).trim(), 'Ask about any sentence', 'moving away puts it back');
    const cite1 = card.getByRole('button', { name: 'Source 1, Help center' });
    await cite1.click();
    await settles(() => cite1.getAttribute('aria-expanded'), 'true');
    const passage = card.locator(`[id="${await cite1.getAttribute('aria-controls')}"]`);
    assert.match(await passage.locator('figcaption').textContent(), /Help center · Refunds and returns/);
    assert.match(await passage.locator('blockquote').textContent(), /within 5–10 working days/);
    await page.mouse.move(0, 0);
    const chip = card.getByRole('list', { name: 'Sources' }).getByRole('button', { name: /Help center/ });
    assert.equal(await chip.getAttribute('aria-pressed'), 'true', 'its source shows it is open');
    await settles(async () => (await status.textContent()).trim(), 'Help center · cited in 1 sentence');
    await chip.click();
    await settles(() => card.locator('figure').count(), 0, 'pressing the source again closes the passage');
    // The passage closing moves the chips under the mouse; take the mouse away so only focus points.
    await page.mouse.move(0, 0);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Source 3, #support', 'the citations are reachable with Tab, the last one just before the sources');
    await settles(async () => (await status.textContent()).trim(), '#support · cited in 1 sentence', 'focus lights it as pointing does');
  },
  'inline diff: each edit is a named group with del and ins; Y accepts and N rejects the focused edit and focus moves on; Accept all closes it out with a summary; Undo steps back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-inline-diff--reviewing&viewMode=story`);
    const card = page.locator('.ds-inline-diff');
    await card.waitFor();
    const text = card.locator('.ds-inline-diff__text');
    const count = card.locator('.ds-inline-diff__count');
    assert.equal((await count.textContent()).trim(), '3');
    const first = card.getByRole('group', { name: 'Edit 1 of 3' });
    assert.equal(await first.locator('del').textContent(), 'we are very excited to announce that');
    assert.equal(await card.locator('.ds-inline-diff__popover').count(), 1, 'one popover, on the focused edit');
    assert.match(await card.locator('.ds-inline-diff__popover').textContent(), /Reject\s*N\s*Accept\s*Y/);
    await first.focus();
    await page.keyboard.press('y');
    await settles(async () => (await count.textContent()).trim(), '2', 'Y accepts');
    assert.match((await text.textContent()).replace(/\s+/g, ' ').trim(), /^Hi everyone, the new dashboard is live/, 'the struck words leave');
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Edit 1 of 2', 'focus moves to the next edit');
    await page.keyboard.press('n');
    await settles(async () => (await count.textContent()).trim(), '1');
    assert.match((await text.textContent()).replace(/\s+/g, ' ').trim(), /It loads a lot faster than before and/, 'N rejects: the old words stay');
    assert.equal((await count.textContent()).trim(), '1');
    assert.equal(await card.getByRole('button', { name: 'Next edit' }).isDisabled(), true, 'one edit left: nothing to move to');
    await card.getByRole('button', { name: 'Accept all' }).click();
    await settles(async () => (await card.getByRole('status').textContent()).trim(), '2 edits accepted · 1 rejected');
    assert.match((await text.textContent()).replace(/\s+/g, ' ').trim(), /CSV in one click\.$/);
    await card.getByRole('button', { name: /^Undo/ }).click();
    await settles(async () => (await count.textContent()).trim(), '1', 'Undo brings the last step back');
    await card.getByRole('group', { name: 'Edit 1 of 1' }).locator('.ds-inline-diff__popover').getByRole('button', { name: /^Reject/ }).click();
    await settles(async () => (await card.getByRole('status').textContent()).trim(), '1 edit accepted · 2 rejected');
  },
  'prompt library: a named list of templates, the chosen one aria-current; typing into the gaps fills the preview and the count; Use prompt turns on once all are filled (and ⌘↵ uses it); search filters, nothing matching offers New prompt; another template starts empty': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-prompt-library--library&viewMode=story`);
    const card = page.getByRole('region', { name: /^Prompts/ });
    await card.waitFor();
    const list = card.getByRole('list', { name: /^Prompts/ });
    assert.equal(await list.getByRole('listitem').count(), 4);
    assert.equal(await list.getByRole('button', { name: /^Reply to a complaint/ }).getAttribute('aria-current'), 'true');
    const template = card.getByRole('group', { name: 'Reply to a complaint' });
    assert.match(await template.textContent(), /1 of 3 filled/);
    const use = card.getByRole('button', { name: /^Use prompt/ });
    assert.equal(await use.isDisabled(), true, 'off until every gap is filled');
    assert.equal(await use.getAttribute('aria-keyshortcuts'), 'Meta+Enter Control+Enter');
    await template.getByRole('textbox', { name: 'customer' }).fill('Ana Silva');
    await settles(async () => /reply to Ana Silva who is upset about \{problem\}/.test(await card.locator('.ds-prompt-library__prompt').textContent()), true);
    assert.match((await card.locator('.ds-prompt-library__tokens').textContent()).trim(), /1 left to fill$/);
    await template.getByRole('textbox', { name: 'problem' }).fill('a late refund');
    await settles(async () => /3 of 3 filled/.test(await template.textContent()), true);
    assert.match((await card.locator('.ds-prompt-library__tokens').textContent()).trim(), /ready$/);
    assert.equal(await use.isDisabled(), false);
    await page.keyboard.press('Control+Enter');
    await page.getByText('Used: Write a friendly reply to Ana Silva who is upset about a late refund. Keep it under 120 words.').waitFor();
    await card.getByRole('button', { name: /^Copy/ }).click();
    await page.getByText('Copied.').waitFor();
    const search = card.getByRole('searchbox', { name: 'Search templates' });
    await search.fill('sales');
    await settles(() => list.getByRole('listitem').count(), 1, 'a category matches too');
    await search.fill('xyz');
    await card.getByText('No prompts match “xyz”').waitFor();
    await card.getByRole('button', { name: 'New prompt' }).click();
    await page.getByText('New prompt: xyz').waitFor();
    await search.fill('');
    await list.getByRole('button', { name: /^Summarise a call/ }).click();
    const call = card.getByRole('group', { name: 'Summarise a call' });
    await call.waitFor();
    assert.match(await call.textContent(), /0 of 2 filled/, 'another template starts empty');
    assert.equal(await use.isDisabled(), true);
  },
  'memory panel: a named panel with a switch and category filters; Tab reaches the Edit, Pause and Forget; edit in place (Enter saves, Escape cancels); pause shows Paused; forget leaves Undo (focus moves to it) and Undo brings it back; New memory adds one; off, the footer says so': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-memory-panel--panel&viewMode=story`);
    const panel = page.getByRole('region', { name: 'Memory' });
    await panel.waitFor();
    const use = panel.getByRole('switch', { name: 'Use memory' });
    assert.equal(await use.isChecked(), true);
    const tabs = panel.getByRole('group', { name: 'Categories' });
    assert.equal(await tabs.getByRole('button', { name: 'All 8' }).getAttribute('aria-pressed'), 'true');
    await tabs.getByRole('button', { name: 'Work 3' }).click();
    await settles(() => panel.locator('.ds-memory-panel__memory').count(), 3, 'only Work');
    await tabs.getByRole('button', { name: 'All 8' }).click();
    await settles(() => panel.locator('.ds-memory-panel__memory').count(), 8);
    const edit = panel.getByRole('button', { name: 'Edit: Prefers TypeScript examples over plain JavaScript' });
    await edit.focus();
    assert.equal(await panel.locator('.ds-memory-panel__memory').first().locator('.ds-memory-panel__actions').evaluate((el) => getComputedStyle(el).opacity), '1', 'focus shows the actions');
    await page.keyboard.press('Enter');
    const field = panel.getByRole('textbox', { name: 'Edit' });
    await field.waitFor();
    await settles(() => field.evaluate((el) => el === document.activeElement), true, 'the field takes focus');
    await page.keyboard.press('End');
    await page.keyboard.type(', with strict types');
    await page.keyboard.press('Escape');
    await settles(() => panel.getByText('Prefers TypeScript examples over plain JavaScript', { exact: true }).count(), 1, 'Escape keeps the old words');
    await settles(() => edit.evaluate((el) => el === document.activeElement), true, 'focus back on Edit');
    await page.keyboard.press('Enter');
    await settles(() => field.evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press('End');
    await page.keyboard.type(', with strict types');
    await page.keyboard.press('Enter');
    await panel.getByText('Prefers TypeScript examples over plain JavaScript, with strict types').waitFor();
    await panel.getByRole('button', { name: /^Pause: Designs with Inter/ }).click();
    await settles(async () => /Paused/.test(await panel.locator('.ds-memory-panel__memory', { hasText: 'Designs with Inter' }).textContent()), true);
    assert.equal((await panel.locator('footer').textContent()).trim(), '8 memories · 2 paused');
    await panel.getByRole('button', { name: 'Forget: Ships every second Thursday' }).click();
    const forgot = panel.getByRole('status').filter({ hasText: 'Forgot “Ships every second Thursday”' });
    await forgot.waitFor();
    const undo = forgot.getByRole('button', { name: 'Undo' });
    await settles(() => undo.evaluate((el) => el === document.activeElement), true, 'focus moves to Undo');
    assert.equal((await tabs.getByRole('button', { name: /^All/ }).textContent()).replace(/\s+/g, ' ').trim(), 'All 7');
    await page.keyboard.press('Enter');
    await panel.getByText('Ships every second Thursday', { exact: true }).waitFor();
    assert.equal(await forgot.count(), 0);
    await panel.getByRole('button', { name: 'New memory' }).click();
    await settles(() => page.evaluate(() => document.activeElement?.localName), 'textarea');
    await page.keyboard.type('Writes in Polish and English');
    await page.keyboard.press('Enter');
    await panel.getByText('Writes in Polish and English').waitFor();
    assert.equal((await panel.locator('footer').textContent()).trim(), '9 memories · 2 paused');
    await use.click();
    await settles(async () => (await panel.locator('footer').textContent()).trim(), 'Memory is off – it keeps what it knows but learns nothing new');
  },
  'ai chat composer: past 8 lines the prompt scrolls and Expand grows it; dictating shows the waveform, Stop transcribes and the words land in the prompt': async (page, base) => {
    const url = (id) => `${base}/iframe.html?id=components-ai-chat-composer--${id}&viewMode=story`;
    await page.goto(url('long-text'));
    const expand = page.getByRole('button', { name: 'Expand' });
    await expand.waitFor();
    const long = page.getByRole('textbox', { name: 'Message' });
    const before = (await long.boundingBox()).height;
    assert.ok(await long.evaluate((el) => el.scrollHeight > el.clientHeight), 'past 8 lines the prompt scrolls');
    await expand.click();
    await page.getByRole('button', { name: 'Collapse' }).waitFor();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.ok((await long.boundingBox()).height > before, 'expanded, the prompt grows');
    assert.equal(await page.getByRole('button', { name: 'Collapse' }).getAttribute('aria-pressed'), 'true');

    await page.goto(url('dictation'));
    await page.getByRole('button', { name: 'Dictate' }).click();
    await page.getByRole('button', { name: 'Stop recording' }).waitFor();
    assert.ok(await page.locator('.ds-ai-composer__waveform i').count() > 10, 'recording shows the waveform');
    await page.getByRole('button', { name: 'Stop recording' }).click();
    await page.getByRole('status').filter({ hasText: 'Transcribing' }).waitFor();
    await page.waitForFunction(() => document.querySelector('.ds-ai-composer__input')?.value.includes('vendor review'));
    assert.equal(await page.getByRole('button', { name: 'Dictate' }).count(), 1, 'back to typing');
  },
  'bubble: a long message shows 8 lines and a Show more toggle that opens and closes it; short messages get none': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-bubble--long-message&viewMode=story`);
    const more = page.getByRole('button', { name: 'Show more' });
    await more.waitFor();
    assert.equal(await more.getAttribute('aria-expanded'), 'false');
    const text = page.locator(`#${await more.getAttribute('aria-controls')}`);
    assert.equal(Math.round((await text.boundingBox()).height), 160, 'the long message shows 8 lines');
    await more.click();
    const less = page.getByRole('button', { name: 'Show less' });
    await less.waitFor();
    assert.equal(await less.getAttribute('aria-expanded'), 'true');
    assert.ok((await text.boundingBox()).height > 160, 'Show more expands it');
    await less.click();
    await more.waitFor();
    await settles(async () => Math.round((await text.boundingBox()).height), 160, 'Show less collapses it');
    assert.equal(await page.locator('.ds-bubble__more').count(), 1, 'short messages get no toggle');
  },
  'thinking loader: in a chat, what it is doing is a status that rolls through the phases, then says how long it thought': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-thinking-loader--in-chat&viewMode=story`);
    const status = page.getByRole('status');
    await status.filter({ hasText: 'Reading 4 files…' }).waitFor();
    assert.equal(await page.locator('.ds-thinking .ds-spinner').getAttribute('aria-hidden'), 'true', 'the spinner is only a picture');
    await status.filter({ hasText: 'Searching the docs…' }).waitFor({ timeout: 4000 });
    await status.filter({ hasText: 'Thought for 5 s' }).waitFor({ timeout: 8000 });
    assert.equal(await page.locator('.ds-thinking--done svg').getAttribute('aria-hidden'), 'true');
  },
  'writing assistant: a named panel quoting the selection; a suggestion starts the reply, busy while it streams with Stop; ready, Enter replaces and Insert below and Copy are there; Close closes': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-writing-assistant--writing&viewMode=story`);
    const panel = page.getByRole('region', { name: 'Writing assistant' });
    await panel.waitFor();
    assert.equal(await panel.getAttribute('aria-describedby') !== null, true, 'it says what it works on');
    assert.match((await panel.locator('blockquote').textContent()).trim(), /^Your refund has been processed/);
    const suggestions = panel.getByRole('group', { name: 'What should I do with it?' });
    assert.equal(await suggestions.getByRole('button').count(), 4);
    await suggestions.getByRole('button', { name: 'Sound more friendly' }).click();
    await settles(async () => (await panel.locator('.ds-writing-assistant__ask').textContent()).trim(), 'Sound more friendly');
    const conversation = panel.locator('.ds-writing-assistant__conversation');
    assert.equal(await conversation.getAttribute('aria-busy'), 'true', 'busy while it streams');
    await panel.getByRole('button', { name: 'Stop' }).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement?.classList.contains('ds-writing-assistant__conversation')), true, 'focus stays in the panel');
    const replace = panel.getByRole('button', { name: /^Replace/ });
    await replace.waitFor({ timeout: 8000 });
    assert.equal(await conversation.getAttribute('aria-busy'), null);
    assert.equal(await replace.getAttribute('aria-keyshortcuts'), 'Enter');
    await page.keyboard.press('Enter');
    await page.getByText('Replaced the selection.').waitFor();
    await panel.getByRole('button', { name: 'Insert below' }).click();
    await page.getByText('Inserted below the selection.').waitFor();
    await panel.getByRole('button', { name: 'Copy' }).click();
    await page.getByText('Copied.').waitFor();
    await panel.getByRole('button', { name: 'Close' }).click();
    await suggestions.waitFor();
  },
  'email draft: a card named by its subject; a tone rewrites it (busy, status) and lands; the pencil edits in place and Escape leaves; the attachment comes off; Ctrl+Enter sends and folds with Undo (focus follows), Undo brings it back; Discard folds with Restore; Undo runs out': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-email-draft--review&viewMode=story`);
    const card = page.getByRole('region', { name: 'INV-3021' });
    await card.waitFor();
    const send = card.getByRole('button', { name: /^Send email/ });
    assert.equal(await send.getAttribute('aria-keyshortcuts'), 'Meta+Enter Control+Enter');
    assert.equal(await card.getByRole('combobox', { name: 'To' }).count(), 1, 'the recipient is a select named To');
    const tone = card.getByRole('group', { name: 'Tone' });
    await tone.getByRole('button', { name: 'Short' }).click();
    await card.getByRole('status').filter({ hasText: 'Rewriting it shorter…' }).waitFor();
    await settles(() => card.locator('.ds-email-draft__body').getAttribute('aria-busy'), 'true');
    await card.locator('.ds-email-draft__body:not([aria-busy])').waitFor({ timeout: 4000 });
    assert.equal(await card.locator('.ds-email-draft__rewriting').count(), 0, 'the status goes once it lands');
    await settles(async () => /^Hi Mira, invoice INV-3021 \(€2,400\) was due on 3 November\./.test((await card.locator('.ds-email-draft__text').textContent()).trim()), true);
    const edit = card.getByRole('button', { name: 'Edit the text' });
    await edit.click();
    await settles(() => edit.getAttribute('aria-pressed'), 'true');
    const field = card.getByRole('textbox', { name: 'Edit the text' });
    await settles(() => field.evaluate((el) => el === document.activeElement), true, 'the field takes focus');
    await page.keyboard.press('End');
    await page.keyboard.type(' Thanks!');
    await page.keyboard.press('Escape');
    await settles(() => field.count(), 0);
    assert.match((await card.locator('.ds-email-draft__text').textContent()).trim(), /View invoice Thanks!$/);
    await card.getByRole('button', { name: 'Remove INV-3021.pdf' }).click();
    await settles(() => card.getByText('INV-3021.pdf').count(), 0);
    await tone.getByRole('button', { name: 'Short' }).focus();
    await page.keyboard.press('Control+Enter');
    const sent = page.getByRole('region', { name: 'Sent to Mira Holt' });
    await sent.waitFor();
    assert.match(await sent.textContent(), /Invoice reminder · Undo for 5 s/);
    const undo = sent.getByRole('button', { name: 'Undo' });
    await settles(() => undo.evaluate((el) => el === document.activeElement), true, 'focus moves to Undo');
    await page.keyboard.press('Enter');
    await card.waitFor();
    await settles(() => send.evaluate((el) => el === document.activeElement), true, 'focus comes back to Send');
    await card.getByRole('button', { name: 'Discard' }).click();
    const discarded = page.getByRole('region', { name: 'Draft discarded' });
    await discarded.getByText('The billing agent will not send it').waitFor();
    await discarded.getByRole('button', { name: 'Restore' }).click();
    await send.click();
    await page.getByText('Sent for good.').waitFor({ timeout: 8000 });
    assert.equal(await page.getByRole('region', { name: 'Sent to Mira Holt' }).getByRole('button').count(), 0, 'Undo is gone once it runs out');
  },
  'field: wires label, description and error to Input and native controls; disabled and required pass down': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-field--states&viewMode=story`);
    const inputs = page.getByRole('textbox', { name: 'Label' });
    await inputs.first().waitFor();
    assert.equal(await inputs.count(), 3, 'the Field label names each Input');
    assert.equal(await page.getByRole('textbox', { name: 'Label', description: 'Description This field is required.' }).getAttribute('aria-invalid'), 'true', 'Invalid: described by the description and the error, marked invalid');
    assert.equal(await page.locator('.ds-field--invalid > .ds-field__label').evaluate((el) => getComputedStyle(el).color), 'rgb(193, 0, 7)', 'and the label turns red');
    // The ring is the shadow's second layer: "rgb(…) 0px 0px 0px 1px inset, rgba(…) 0px 0px 0px 2px, …".
    const invalidRing = () => page.locator('.ds-input--invalid').evaluate((el) => / 0px 0px 0px 2px(,|$)/.test(getComputedStyle(el).boxShadow));
    assert.equal(await invalidRing(), false, 'an error at rest has no ring');
    await inputs.nth(1).focus();
    assert.equal(await invalidRing(), true, 'a focused one has it');
    assert.equal(await inputs.nth(2).isDisabled(), true, 'Disabled: the Input is disabled');
    assert.equal(await page.locator('.ds-field--disabled > .ds-field__label').evaluate((el) => getComputedStyle(el).opacity), '0.5');
    await page.goto(`${base}/iframe.html?id=components-field--validation&viewMode=story`);
    const username = page.getByRole('textbox', { name: 'Username' });
    await username.waitFor();
    assert.equal(await username.getAttribute('required'), '', 'Required: the control is required');
    assert.equal(await page.locator('.ds-field__required').getAttribute('aria-hidden'), 'true', 'the asterisk is not read');
    assert.equal(await username.getAttribute('aria-invalid'), 'true');
    await username.fill('ada.lovelace');
    assert.equal(await username.getAttribute('aria-invalid'), null, 'a valid value clears the error');
    assert.equal(await page.locator('.ds-field__caption--error').count(), 0);
    await page.goto(`${base}/iframe.html?id=components-field--date-input&viewMode=story`);
    await page.locator('.ds-input input[type=date]').waitFor();
    assert.equal(await page.getByLabel('Birthday').getAttribute('aria-describedby') !== null, true, 'a date Input takes the label and the description');
    await page.goto(`${base}/iframe.html?id=components-field--native-element&viewMode=story`);
    const quality = page.getByRole('combobox', { name: 'Audio quality', description: 'A plain <select>, drawn by the browser.' });
    await quality.waitFor();
    assert.equal(await quality.evaluate((el) => el.tagName), 'SELECT', 'a native element gets the id and the description as attributes');
  },
  'radio: arrows move the choice within the group; labels select; disabled is skipped': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-radio--list&viewMode=story`);
    const radio = (name) => page.getByRole('radio', { name, exact: true });
    await page.waitForSelector('.ds-radio__input');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.value), 'Normal · 160 kbps', 'Tab reaches the checked radio');
    await page.keyboard.press('ArrowDown');
    assert.equal(await radio('High · 320 kbps').isChecked(), true, 'ArrowDown checks the next radio');
    await page.keyboard.press('ArrowDown');
    assert.equal(await radio('Automatic').isChecked(), true, 'the disabled Lossless is skipped and the arrows wrap');
    await page.getByText('Low · 96 kbps').click();
    assert.equal(await radio('Low · 96 kbps').isChecked(), true, 'the label selects');
    assert.equal(await radio('Automatic').isChecked(), false, 'one choice at a time');
    assert.equal(await page.locator('input[type="radio"]:not([disabled])').evaluateAll((els) => new Set(els.map((e) => e.name)).size), 1, 'the radios share one name');
  },
  'radio: choice cards select on click and show focus on the card; errors describe every radio': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-radio--choice-cards&viewMode=story`);
    const card = page.locator('.ds-field--card').first();
    const box = await card.boundingBox();
    await page.mouse.click(box.x + 20, box.y + box.height - 10);
    assert.equal(await page.getByRole('radio', { name: 'Monthly' }).isChecked(), true, 'a click on the card selects it');
    await page.keyboard.press('ArrowDown');
    const focused = page.locator('.ds-field--card').nth(1);
    assert.match(await focused.evaluate((el) => getComputedStyle(el).boxShadow), /rgb\(10, 10, 10\) 0px 0px 0px 1px inset/, 'keyboard focus puts the foreground stroke on the card');
    assert.equal(await page.locator('.ds-field--card .ds-radio__input').nth(1).evaluate((el) => getComputedStyle(el).boxShadow.startsWith('rgba(0, 0, 0, 0)')), true, 'not on the radio');
    await page.goto(`${base}/iframe.html?id=components-radio--invalid&viewMode=story`);
    const group = page.locator('fieldset').nth(1);
    const first = group.getByRole('radio', { name: 'Everyone' });
    assert.equal(await first.getAttribute('aria-invalid'), 'true');
    assert.equal(await first.getAttribute('required'), '', 'a required group makes its radios required');
    const ids = (await first.getAttribute('aria-describedby')).split(' ');
    assert.equal(await page.locator(`#${ids[ids.length - 1]}`).textContent(), 'Pick one to finish setting up your profile.', 'the error describes each radio');
  },
  'textarea: the label names it; the count follows typing and maxLength stops it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-textarea--character-limit&viewMode=story`);
    const post = page.getByRole('textbox', { name: 'Post' });
    const count = page.locator('.ds-textarea__count').first();
    assert.equal(await count.locator('[aria-hidden]').first().textContent(), '195', '280 − 85 characters left');
    const ring = count.locator('.ds-progress-circle');
    assert.equal(await ring.getAttribute('aria-hidden'), 'true', 'the ring is the Progress circle, hidden: the count is read out');
    assert.equal(await ring.getAttribute('aria-valuenow'), '85');
    assert.deepEqual(await ring.evaluate((el) => [el.getBoundingClientRect().width, getComputedStyle(el).getPropertyValue('--progress-circle-thickness').trim()]), [16, '15']);
    assert.match(await page.locator(`#${(await post.getAttribute('aria-describedby')).split(' ').pop()}`).textContent(), /195 of 280 characters left/, 'the count describes the textarea');
    await post.focus();
    await page.keyboard.press('End');
    await page.keyboard.type('!!');
    await settles(() => count.locator('[aria-hidden]').first().textContent(), '193', 'the count follows typing');
    await post.fill('x'.repeat(300));
    assert.equal((await post.inputValue()).length, 280, 'maxLength stops at the limit');
    await settles(() => ring.getAttribute('aria-valuenow'), '280', 'full at the limit');
    await settles(() => count.locator('[aria-hidden]').first().textContent(), '0');
  },
  'textarea: a soft limit goes negative and marks it invalid; focus draws the ring; it grows with its text': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-textarea--character-limit&viewMode=story`);
    const tagline = page.getByRole('textbox', { name: 'Tagline' });
    assert.equal(await tagline.getAttribute('aria-invalid'), 'true', 'over the soft limit');
    assert.equal(await page.locator('.ds-textarea__count--over [aria-hidden]').first().textContent(), '-6');
    const over = page.locator('.ds-textarea__count--over .ds-progress-circle__indicator').first();
    assert.equal(await over.evaluate((el) => getComputedStyle(el).stroke), await page.evaluate(() => { const p = document.createElement('p'); p.style.color = 'var(--ds-destructive-foreground)'; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; }), 'over the limit the ring is red');
    await tagline.fill('Ship small.');
    await settles(() => tagline.getAttribute('aria-invalid'), null, 'back under the limit');
    await page.goto(`${base}/iframe.html?id=components-textarea--field&viewMode=story`);
    const summary = page.getByRole('textbox', { name: 'Summary' });
    await summary.waitFor();
    await page.keyboard.press('Tab');
    assert.equal(await summary.evaluate((el) => el === document.activeElement), true, 'Tab reaches the textarea');
    assert.match(await summary.evaluate((el) => getComputedStyle(el).boxShadow), /0px 0px 0px 2px/, 'focus ring');
    const before = (await summary.boundingBox()).height;
    assert.equal(before, 64, 'at least 64 px tall');
    await summary.fill('One\nTwo\nThree\nFour\nFive');
    await settles(async () => (await summary.boundingBox()).height > before, true, 'grows with its text');
  },
  'card: the title is a heading; the muted footer is a fill-1 band 20 px under the content; media is rounded with the card': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-card--with-action&viewMode=story`);
    await page.waitForSelector('.ds-card');
    await settles(() => page.getByRole('heading', { level: 3, name: 'Upcoming bills' }).count(), 1, 'the title is an h3 by default');
    const footer = page.locator('.ds-card__footer--muted');
    const style = await footer.evaluate((el) => ({ margin: getComputedStyle(el).marginTop, radius: getComputedStyle(el).borderBottomLeftRadius }));
    assert.deepEqual(style, { margin: '20px', radius: '16px' });
    await page.goto(`${base}/iframe.html?id=components-card--with-image&viewMode=story`);
    await page.waitForSelector('.ds-card__media');
    const media = await page.locator('.ds-card__media').evaluate((el) => ({ radius: getComputedStyle(el).borderTopLeftRadius, ratio: (el.getBoundingClientRect().width / el.getBoundingClientRect().height).toFixed(2) }));
    assert.deepEqual(media, { radius: '16px', ratio: (16 / 9).toFixed(2) }, 'a 16:9 picture rounded with the card');
  },
  'tabs: a tablist with one Tab stop; arrows, Home and End move and select, skipping disabled tabs; panels are labelled by their tab; vertical lists use Up and Down': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-tabs--order&viewMode=story`);
    const list = page.getByRole('tablist', { name: 'Order' });
    await list.waitFor();
    const tabs = list.getByRole('tab');
    await settles(() => tabs.evaluateAll((els) => els.map((el) => [el.textContent, el.getAttribute('aria-selected'), el.tabIndex])), [['Overview', 'true', 0], ['Tracking', 'false', -1], ['Invoice', 'false', -1], ['Address', 'false', -1]], 'one Tab stop, on the selected tab');
    const panel = page.getByRole('tabpanel', { name: 'Overview' });
    await settles(() => panel.isVisible(), true, 'the panel is named by its tab');
    await settles(() => list.evaluate((el) => getComputedStyle(el).backgroundColor), 'rgba(115, 115, 115, 0.08)', 'Default draws a fill-2 track');
    await page.keyboard.press('Tab');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Overview', 'Tab lands on the selected tab');
    await page.keyboard.press('ArrowRight');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Tracking', 'ArrowRight moves on');
    await settles(() => page.getByRole('tab', { name: 'Tracking' }).getAttribute('aria-selected'), 'true', 'and selects (automatic activation)');
    await settles(() => page.getByRole('tabpanel', { name: 'Tracking' }).isVisible(), true, 'showing its panel');
    await settles(() => page.getByRole('tabpanel', { includeHidden: true, name: 'Overview' }).isHidden(), true, 'and hiding the other');
    await page.keyboard.press('End');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Address', 'End goes to the last');
    await page.keyboard.press('ArrowRight');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Overview', 'and wraps');
    await page.keyboard.press('Tab');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('role')), 'tabpanel', 'Tab moves to the panel');
    await page.getByRole('tab', { name: 'Invoice' }).click();
    await settles(() => page.getByRole('tabpanel', { name: 'Invoice' }).isVisible(), true, 'a click selects');

    await page.goto(`${base}/iframe.html?id=components-tabs--disabled&viewMode=story`);
    const report = page.getByRole('tablist', { name: 'Report' });
    await report.waitFor();
    await report.getByRole('tab', { name: 'Activity' }).focus();
    await page.keyboard.press('ArrowRight');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Settings', 'arrows skip the disabled tab');
    await settles(() => report.getByRole('tab', { name: 'Analytics' }).isDisabled(), true);

    await page.goto(`${base}/iframe.html?id=components-tabs--vertical&viewMode=story`);
    const settings = page.getByRole('tablist', { name: 'Settings' });
    await settings.waitFor();
    await settles(() => settings.getAttribute('aria-orientation'), 'vertical');
    await settings.getByRole('tab', { name: 'Notifications' }).focus();
    await page.keyboard.press('ArrowDown');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Billing', 'ArrowDown moves in a vertical list');
    await page.keyboard.press('ArrowRight');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Billing', 'ArrowRight does nothing there');
    const bar = await page.getByRole('tab', { name: 'Billing' }).evaluate((el) => { const s = getComputedStyle(el, '::after'); return [s.width, s.height]; });
    assert.deepEqual(bar, ['2px', '20px'], 'Line Vertical draws a 2 × 20 bar');

    await page.goto(`${base}/iframe.html?id=components-tabs--full-width&viewMode=story`);
    const account = page.getByRole('tablist', { name: 'Account' });
    await account.waitFor();
    const widths = await account.getByRole('tab').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
    assert.equal(widths[0], widths[1], 'full width: the tabs share the width');
    await account.getByRole('tab', { name: 'Create account' }).click();
    await settles(() => page.getByRole('textbox', { name: 'Work email' }).isVisible(), true, 'the controlled tabs switch the form');
  },
  'accordion: headings hold buttons with aria-expanded; panels are labelled regions; single closes the others, multiple keeps them; Up/Down/Home/End move between triggers; disabled items are skipped': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-accordion--card&viewMode=story`);
    const first = page.getByRole('button', { name: 'When will my order arrive?' });
    await first.waitFor();
    await settles(() => first.evaluate((el) => el.parentElement.tagName), 'H3', 'the trigger sits in a heading');
    await settles(() => first.evaluate((el) => getComputedStyle(el).webkitTapHighlightColor), 'rgba(0, 0, 0, 0)', 'no grey tap flash on phones');
    await settles(() => first.getAttribute('aria-expanded'), 'true');
    const region = page.getByRole('region', { name: 'When will my order arrive?' });
    await settles(() => region.isVisible(), true, 'the open panel is a region named by its trigger');
    const second = page.getByRole('button', { name: 'Can I change my delivery address?' });
    await second.click();
    await settles(() => second.getAttribute('aria-expanded'), 'true');
    await settles(() => first.getAttribute('aria-expanded'), 'false', 'single: opening one closes the other');
    await region.waitFor({ state: 'hidden' });
    const collapsed = await page.locator('.ds-accordion__panel').first().evaluate((el) => [el.getBoundingClientRect().height, getComputedStyle(el).visibility]);
    assert.deepEqual(collapsed, [0, 'hidden'], 'and collapses its panel to 0 px, then hides it');
    await second.click();
    await settles(() => second.getAttribute('aria-expanded'), 'false', 'collapsible: the open item closes');
    await first.focus();
    await page.keyboard.press('ArrowDown');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Can I change my delivery address?', 'Down moves to the next trigger');
    await page.keyboard.press('End');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'How do returns work?', 'End moves to the last');
    await page.keyboard.press('ArrowDown');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'When will my order arrive?', 'Down wraps to the first');
    await page.keyboard.press('Enter');
    await settles(() => first.getAttribute('aria-expanded'), 'true', 'Enter opens it');
    const heights = [];
    for (let i = 0; i < 4; i++) {
      heights.push(await page.locator('.ds-accordion__panel').first().evaluate((el) => el.getBoundingClientRect().height));
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(250);
    const full = await page.locator('.ds-accordion__panel').first().evaluate((el) => el.getBoundingClientRect().height);
    assert.ok(heights[0] < full && heights.some((h) => h > 0 && h < full), `the panel grows to ${full} px instead of jumping (${heights.join(', ')})`);
    const dividers = await page.locator('.ds-accordion__item').evaluateAll((els) => els.map((el) => getComputedStyle(el).boxShadow !== 'none'));
    assert.deepEqual(dividers, [true, true, false], 'a divider under every item but the last');

    await page.goto(`${base}/iframe.html?id=components-accordion--states&viewMode=story`);
    const closed = page.getByRole('button', { name: 'Closed' });
    await closed.waitFor();
    await settles(() => page.getByRole('button', { name: 'Disabled' }).isDisabled(), true);
    await closed.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Closed', 'Down skips the disabled item and wraps');
    await closed.click();
    await settles(() => page.getByRole('button', { name: 'Open', exact: true }).getAttribute('aria-expanded'), 'true', 'multiple: other items stay open');

    await page.goto(`${base}/iframe.html?id=components-accordion--controlled&viewMode=story`);
    await page.getByRole('button', { name: 'Next: Invite your team' }).click();
    await settles(() => page.getByRole('button', { name: 'Invite your team', exact: true }).getAttribute('aria-expanded'), 'true', 'value / onValueChange open the next step');
    await settles(() => page.getByRole('button', { name: 'Your trial ends in 3 days' }).getAttribute('aria-expanded'), 'false');
  },
  'field: a click on the label focuses the Select it names; the Field describes the Input in a Card': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-field--new-project&viewMode=story`);
    const region = page.getByRole('combobox', { name: 'Region' });
    await region.waitFor();
    await page.getByText('Region', { exact: true }).click();
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('aria-labelledby') && document.getElementById(document.activeElement.getAttribute('aria-labelledby'))?.textContent), 'Region', 'a click on the label focuses the Select it names');
    await settles(async () => (await page.getByRole('textbox', { name: 'Project name' }).getAttribute('aria-describedby')) !== null, true, 'the description describes the Input');
  },
  'dropdown-menu: keyboard opens, moves, picks and returns focus': async (page, base) => {
    const { menuButton, focusedItem, rootMenu } = menuHelpers(page, base);
    const trigger = await menuButton('components-dropdown-menu--default', 'Open');
    await trigger.focus();
    await page.keyboard.press('Enter');
    await settles(() => trigger.getAttribute('aria-expanded'), 'true');
    await settles(() => focusedItem(), 'Profile', 'Enter focuses the first item');
    await page.keyboard.press('ArrowDown');
    await settles(() => focusedItem(), 'Billing');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await settles(() => focusedItem(), 'Support', 'ArrowUp wraps and skips the disabled API item');
    await page.keyboard.press('Home');
    await settles(() => focusedItem(), 'Profile');
    await page.keyboard.press('c');
    await settles(() => focusedItem(), 'Changelog', 'type-ahead');
    await page.keyboard.press('Escape');
    await settles(() => rootMenu.isVisible(), false);
    await settles(() => page.evaluate(() => document.activeElement?.textContent), 'Open', 'Escape returns focus to the trigger');
    await page.keyboard.press('ArrowUp');
    await settles(() => focusedItem(), 'Support', 'ArrowUp opens on the last item');
    await page.keyboard.press('Enter');
    await settles(() => trigger.getAttribute('aria-expanded'), 'false', 'picking an item closes the menu');
    await settles(() => page.evaluate(() => document.activeElement?.textContent), 'Open');
    await trigger.click();
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('role')), 'menu', 'a click focuses the menu, not an item');
    await page.keyboard.press('ArrowDown');
    await settles(() => focusedItem(), 'Profile');
    await page.keyboard.press('Tab');
    await settles(() => rootMenu.isVisible(), false, 'Tab closes the menu');
  },
  'dropdown-menu: submenus open with → or hover and close with ←, Escape or another item': async (page, base) => {
    const { menuButton, focusedItem, rootMenu } = menuHelpers(page, base);
    const trigger = await menuButton('components-dropdown-menu--submenus', 'Menu');
    const widgets = page.getByRole('menuitem', { name: 'Widgets', exact: true });
    const development = page.getByRole('menuitem', { name: 'Development', exact: true });
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('w');
    await settles(() => focusedItem(), 'Widgets');
    await page.keyboard.press('ArrowRight');
    await settles(() => widgets.getAttribute('aria-expanded'), 'true');
    await settles(() => focusedItem(), 'Development', '→ opens the submenu on its first item');
    await page.keyboard.press('Enter');
    await settles(() => focusedItem(), 'New widget', 'Enter on a sub trigger opens it too');
    await page.keyboard.press('ArrowLeft');
    await settles(() => focusedItem(), 'Development', '← closes the submenu');
    await settles(() => development.getAttribute('aria-expanded'), 'false');
    await page.keyboard.press('Escape');
    await settles(() => focusedItem(), 'Widgets', 'Escape closes only the submenu');
    await settles(() => widgets.getAttribute('aria-expanded'), 'false');
    await page.keyboard.press('Escape');
    await settles(() => rootMenu.isVisible(), false);

    await trigger.click();
    await widgets.hover();
    await settles(() => development.isVisible(), true, 'hover opens the submenu');
    // The submenu starts 4 px right of the menu (Figma); the pointer crosses that gap on its way in.
    const [menuBox, subBox] = await Promise.all([rootMenu.boundingBox(), page.locator('#storybook-root [role="menu"]').nth(1).boundingBox()]);
    assert.equal(Math.round(subBox.x - (menuBox.x + menuBox.width)), 4, 'a 4 px gap between the menus');
    assert.equal(Math.round(subBox.y - (await widgets.boundingBox()).y), -4, 'the first sub item is level with the trigger');
    const target = await development.boundingBox();
    await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 12 });
    await settles(() => focusedItem(), 'Development', 'crossing the gap keeps the submenu open');
    await page.getByRole('menuitem', { name: 'Manage widgets' }).hover();
    await settles(() => focusedItem(), 'Manage widgets');
    await page.mouse.move(5, 5);
    await settles(() => development.isVisible(), true, 'leaving the submenu keeps it open');
    await page.getByRole('menuitem', { name: 'Cursor chat' }).hover();
    await settles(() => development.isVisible(), false, 'another item of the parent menu closes it');
    await page.mouse.click(5, 5);
    await settles(() => rootMenu.isVisible(), false, 'a click outside closes the menu');
    await settles(() => trigger.getAttribute('aria-expanded'), 'false');
  },
  'dropdown-menu: checkbox and radio items toggle and keep the menu open': async (page, base) => {
    const { menuButton, focusedItem, rootMenu } = menuHelpers(page, base);
    await menuButton('components-dropdown-menu--checkboxes', 'Notifications');
    await page.getByRole('button', { name: 'Notifications', exact: true }).click();
    const email = page.getByRole('menuitemcheckbox', { name: 'Email' });
    await settles(() => email.getAttribute('aria-checked'), 'false');
    await email.click();
    await settles(() => email.getAttribute('aria-checked'), 'true');
    await settles(() => rootMenu.isVisible(), true, 'checking keeps the menu open');
    const sms = page.getByRole('menuitemcheckbox', { name: 'SMS' });
    await sms.hover();
    await page.keyboard.press(' ');
    await settles(() => sms.getAttribute('aria-checked'), 'false', 'Space toggles a controlled item');

    await menuButton('components-dropdown-menu--radio', 'Panel');
    await page.getByRole('button', { name: 'Panel', exact: true }).click();
    await page.getByRole('menuitemradio', { name: 'Left' }).click();
    await settles(() => page.getByRole('menuitemradio', { name: 'Left' }).getAttribute('aria-checked'), 'true');
    await settles(() => page.getByRole('menuitemradio', { name: 'Bottom' }).getAttribute('aria-checked'), 'false');
  },
  'diff: a figure named by its file; diffLines finds the changed lines of two versions and diffWords their changed words; a fold is a button that shows its lines; accepting or rejecting a change keeps one side and updates the counts': async (page, base) => {
    const url = (id) => `${base}/iframe.html?id=components-diff--${id}&viewMode=story`;
    await page.goto(url('from-two-versions'));
    const figure = page.getByRole('figure', { name: /package\.json/ });
    await figure.waitFor();
    await settles(() => figure.locator('.ds-diff-line--added').count(), 6);
    await settles(() => figure.locator('.ds-diff-line--removed').count(), 5);
    assert.deepEqual(await figure.locator('.ds-diff-line--added .ds-diff-word').allTextContents(), ['4', ' --turbopack', ',', '16', '0', '2']);
    assert.ok((await figure.locator('.ds-diff-line--added .ds-diff-line__code').first().textContent()).startsWith('Added: '), 'an added line says so to assistive technology');

    await page.goto(url('folded-context'));
    const fold = page.getByRole('button', { name: 'Show 5 unchanged lines' });
    await fold.waitFor();
    const before = await page.locator('.ds-diff-line--context').count();
    await fold.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Show 5 unchanged lines' }).waitFor({ state: 'detached' });
    await settles(() => page.locator('.ds-diff-line--context').count(), before + 5, 'the fold shows its five lines');

    await page.goto(url('review-an-agents-edit'));
    const stats = page.locator('.ds-diff__stats');
    await stats.waitFor();
    await settles(() => stats.textContent(), '+10−3');
    await page.getByRole('button', { name: 'Accept' }).first().click();
    await settles(() => stats.textContent(), '+3−1', 'the accepted change leaves the counts');
    await settles(() => page.getByRole('button', { name: 'Accept' }).count(), 1, 'its actions go away');
    await page.getByRole('button', { name: 'Reject' }).click();
    await settles(() => page.locator('.ds-diff-line--added, .ds-diff-line--removed').count(), 0, 'nothing is left to review');
    assert.ok((await page.locator('.ds-diff__lines').textContent()).includes('return [...notes].sort((a, b) => b.updatedAt - a.updatedAt)'), 'the rejected change keeps the old line');
  },

  'ai trace: a step that opens is a button with aria-expanded and aria-controls; click, Enter and Space open and close it; running, failed and pending steps say so; a link step opens its page': async (page, base) => {
    const url = (id) => `${base}/iframe.html?id=components-ai-trace--${id}&viewMode=story`;
    await page.goto(url('collapsible'));
    const trigger = page.getByRole('button', { name: 'Ran node --version' });
    await trigger.waitFor();
    await settles(() => trigger.getAttribute('aria-expanded'), 'true', 'it starts open');
    const content = page.locator(`#${await trigger.getAttribute('aria-controls')}`);
    assert.ok(await content.isVisible(), 'aria-controls points at the visible content');
    await trigger.click();
    await settles(() => trigger.getAttribute('aria-expanded'), 'false');
    await settles(() => content.isHidden(), true, 'closed, the content is hidden');
    await page.keyboard.press('Enter');
    await settles(() => trigger.getAttribute('aria-expanded'), 'true', 'Enter opens it');
    await page.keyboard.press('Space');
    await settles(() => trigger.getAttribute('aria-expanded'), 'false', 'Space closes it');
    await settles(() => trigger.evaluate((el) => getComputedStyle(el).boxShadow.includes('rgba')), true, 'focus shows the ring');

    await page.goto(url('status'));
    await page.locator('.ds-trace').waitFor();
    const lines = await page.locator('.ds-trace-line').evaluateAll((els) => els.map((el) => el.textContent));
    assert.deepEqual(lines, ['Ran pnpm install', 'Failed to start the dev server, Failed', 'Running the test suite, In progress', 'Deploy a preview, Not started']);
    await settles(() => page.locator('.ds-trace-line__status').first().evaluate((el) => el.getBoundingClientRect().width), 1, 'the status is visually hidden');

    await page.goto(url('link'));
    const link = page.getByRole('link', { name: 'Read the Base UI install guide' });
    await link.waitFor();
    await settles(() => link.getAttribute('target'), '_blank');
    await settles(() => link.getAttribute('rel'), 'noreferrer');
  },

  'carousel: a named carousel region of "n of total" slides; Previous / Next (disabled at the ends), the arrow keys, Home and End on the viewport, indicators and outside controls move it; slides out of view are hidden and inert; overlay controls are white over near-black pictures and dark over grey and light ones': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-carousel--demo&viewMode=story`);
    const region = page.getByRole('region', { name: 'Destinations' });
    await region.waitFor();
    await settles(() => region.getAttribute('aria-roledescription'), 'carousel');
    const previous = region.getByRole('button', { name: 'Previous slide' });
    const next = region.getByRole('button', { name: 'Next slide' });
    assert.ok(await previous.isDisabled(), 'Previous starts disabled');
    const slide = (n) => region.locator('.ds-carousel__slide').nth(n);
    await settles(() => slide(0).getAttribute('aria-label'), '1 of 3');
    await settles(() => slide(1).getAttribute('aria-hidden'), 'true', 'slides out of view are hidden');
    await settles(() => slide(1).evaluate((el) => el.inert), true, 'and inert');
    await next.click();
    await settles(() => slide(1).getAttribute('aria-hidden'), null);
    await settles(() => slide(0).getAttribute('aria-hidden'), 'true');
    await settles(() => previous.isDisabled(), false);
    await page.waitForTimeout(400);
    const viewport = region.locator('.ds-carousel__viewport');
    const [vb, sb] = [await viewport.boundingBox(), await slide(1).boundingBox()];
    assert.ok(Math.abs(vb.x - sb.x) < 1, 'the second slide moved into the viewport');
    await next.click();
    await settles(() => next.isDisabled(), true, 'Next is disabled on the last slide');
    await viewport.focus();
    await page.keyboard.press('ArrowLeft');
    await settles(() => slide(1).getAttribute('aria-hidden'), null, 'Arrow Left goes back');
    await page.keyboard.press('Home');
    await settles(() => slide(0).getAttribute('aria-hidden'), null);
    await page.keyboard.press('End');
    await settles(() => slide(2).getAttribute('aria-hidden'), null);

    await page.goto(`${base}/iframe.html?id=components-carousel--multiple-items&viewMode=story`);
    const albums = page.getByRole('region', { name: 'New albums' });
    await albums.waitFor();
    await settles(() => albums.locator('.ds-carousel__slide:not([aria-hidden])').count(), 3, 'three slides in view');
    await albums.getByRole('button', { name: 'Next slide' }).click();
    await albums.getByRole('button', { name: 'Next slide' }).click();
    await settles(() => albums.getByRole('button', { name: 'Next slide' }).isDisabled(), true, 'it stops when the last slide is in view');

    await page.goto(`${base}/iframe.html?id=components-carousel--with-indicators&viewMode=story`);
    const steps = page.getByRole('region', { name: 'Getting started' });
    await steps.waitFor();
    await steps.getByRole('button', { name: 'Slide 3 of 3' }).click();
    await settles(() => steps.getByRole('button', { name: 'Slide 3 of 3' }).getAttribute('aria-current'), 'true');
    await settles(() => steps.locator('.ds-carousel__slide').nth(2).getAttribute('aria-hidden'), null, 'a dot moves to its slide');

    await page.goto(`${base}/iframe.html?id=components-carousel--in-a-card&viewMode=story`);
    const reviews = page.getByRole('region', { name: 'Reviews' });
    await reviews.waitFor();
    await settles(() => reviews.getByRole('button').count(), 0, 'controls="none" renders no buttons');
    await page.getByRole('button', { name: 'Next review' }).click();
    await settles(() => reviews.locator('.ds-carousel__slide').nth(1).getAttribute('aria-hidden'), null, 'buttons outside drive it through index');

    await page.goto(`${base}/iframe.html?id=components-carousel--adaptive-controls&viewMode=story`);
    const pictures = page.getByRole('region', { name: 'Pictures' });
    await pictures.waitFor();
    const nextPicture = pictures.getByRole('button', { name: 'Next slide' });
    const isLight = (el) => el.evaluate((node) => node.classList.contains('ds-carousel__control--light'));
    await page.waitForFunction(() => document.querySelector('.ds-carousel__next')?.classList.contains('ds-carousel__control--light'));
    assert.ok(await isLight(nextPicture), 'over the night picture the control is light');
    await nextPicture.click();
    await page.waitForFunction(() => !document.querySelector('.ds-carousel__next')?.classList.contains('ds-carousel__control--light'));
    assert.ok(!(await isLight(nextPicture)), 'over the snow picture it turns dark');
    assert.ok(!(await pictures.locator('.ds-carousel__indicators').evaluate((n) => n.classList.contains('ds-carousel__indicators--light'))), 'and so does the dot pill');
    await nextPicture.click();
    await nextPicture.click();
    await page.waitForTimeout(450);
    assert.ok(!(await isLight(pictures.getByRole('button', { name: 'Previous slide' }))), 'over the grey picture it stays dark');
  },
  'date picker with min and max at noon: the first and last allowed days can be typed; a day outside is dropped': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-date-picker--input-with-limits&viewMode=story`);
    const input = page.getByRole('textbox', { name: 'Delivery date' });
    await input.waitFor();
    await input.fill('2026-09-01');
    await page.keyboard.press('Tab');
    await settles(() => input.inputValue(), 'September 1, 2026', 'the first allowed day');
    await input.fill('2026-09-30');
    await page.keyboard.press('Tab');
    await settles(() => input.inputValue(), 'September 30, 2026', 'the last allowed day');
    await input.fill('2026-10-01');
    await page.keyboard.press('Tab');
    await settles(() => input.inputValue(), 'September 30, 2026', 'a day after max is dropped');
    await input.fill('2026-08-31');
    await page.keyboard.press('Tab');
    await settles(() => input.inputValue(), 'September 30, 2026', 'a day before min is dropped');
  },
  'date picker: the trigger opens a calendar dialog with focus on the day; picking closes it and returns focus; Escape and outside clicks close it; a range closes after the second date; the input parses typed dates; forms get YYYY-MM-DD': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-date-picker--default&viewMode=story`);
    await page.getByRole('button', { name: 'Review due Mar 27, 2026' }).waitFor();
    const trigger = page.getByRole('button', { name: /^Review due/ });
    assert.deepEqual(await trigger.evaluate((el) => [el.getAttribute('aria-haspopup'), el.getAttribute('aria-expanded')]), ['dialog', 'false'], 'the Field label and the date name the trigger');
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Choose a date' });
    await dialog.waitFor();
    await settles(() => trigger.getAttribute('aria-expanded'), 'true');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Friday, March 27, 2026', 'focus moves to the picked day');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await settles(() => dialog.isVisible(), false, 'picking closes it');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Mar 28, 2026', 'focus returns to the trigger, which shows the new date');
    await page.keyboard.press('Enter');
    await dialog.waitFor();
    await page.keyboard.press('Escape');
    await settles(() => dialog.isVisible(), false, 'Escape closes it');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('aria-haspopup')), 'dialog', 'and returns focus');
    await trigger.click();
    await dialog.waitFor();
    await page.mouse.click(600, 30);
    await settles(() => dialog.isVisible(), false, 'a click outside closes it');

    await page.goto(`${base}/iframe.html?id=components-date-picker--range-picker&viewMode=story`);
    const range = page.getByRole('button', { name: /Trip dates/ });
    await range.waitFor();
    await range.click();
    const rdialog = page.getByRole('dialog', { name: 'Choose dates' });
    await rdialog.waitFor();
    await settles(() => rdialog.getByRole('grid').count(), 2, 'two months side by side');
    const [a, b] = await rdialog.getByRole('grid').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
    assert.equal(a, b, 'on one row');
    await rdialog.getByRole('button', { name: 'Monday, March 2, 2026' }).click();
    await settles(() => rdialog.isVisible(), true, 'the first date keeps it open');
    await rdialog.getByRole('button', { name: 'Thursday, March 5, 2026' }).click();
    await settles(() => rdialog.isVisible(), false, 'the second closes it');
    await page.getByRole('button', { name: 'Trip dates, Mar 2, 2026 - Mar 5, 2026' }).waitFor();

    await page.goto(`${base}/iframe.html?id=components-date-picker--input&viewMode=story`);
    const input = page.getByRole('textbox', { name: 'Subscription date' });
    await input.waitFor();
    await settles(() => input.inputValue(), 'September 20, 2026');
    await input.fill('2026-10-05');
    await page.keyboard.press('Enter');
    await page.getByText('Value: Mon Oct 05 2026').waitFor();
    await settles(() => input.inputValue(), 'October 5, 2026', 'a typed date is read and written back in the format');
    await input.fill('not a date');
    await page.keyboard.press('Tab');
    await settles(() => input.inputValue(), 'October 5, 2026', 'text that is not a date is dropped');
    await page.getByRole('button', { name: 'Choose a date, October 5, 2026' }).click();
    await page.getByRole('dialog', { name: 'Choose a date' }).waitFor();
    await page.getByRole('button', { name: 'Tuesday, October 13, 2026' }).click();
    await settles(() => input.inputValue(), 'October 13, 2026');

    await page.goto(`${base}/iframe.html?id=components-date-picker--states&viewMode=story`);
    const deadline = page.getByRole('button', { name: /Deadline/ });
    await deadline.waitFor();
    await settles(() => deadline.getAttribute('aria-invalid'), 'true', 'a Field error makes it invalid');
    await settles(() => page.getByRole('button', { name: /Locked/ }).isDisabled(), true, 'a disabled Field disables it');

    await page.goto(`${base}/iframe.html?id=components-date-picker--in-a-form&viewMode=story`);
    await page.getByRole('button', { name: 'Book' }).click();
    await page.getByText('stay=2026-03-20&stay=2026-03-23', { exact: true }).waitFor();
  },
  'message scroller: a named, focusable log; the end button shows while there is more below and jumps to the end (focus stays on the log); a new anchored turn settles at the top edge; streaming follows the live edge; loading earlier messages keeps the place; it opens at start / end; commands jump to a message; the scroll state is reported': async (page, base) => {
    const url = (id) => `${base}/iframe.html?id=components-message-scroller--${id}&viewMode=story`;
    const viewport = () => page.locator('.ds-message-scroller__viewport').first();
    const atEnd = () => viewport().evaluate((v) => v.scrollHeight - v.scrollTop - v.clientHeight <= 2);
    const topOf = (sel) => page.evaluate((s) => { const v = document.querySelector('.ds-message-scroller__viewport'); return document.querySelector(s).getBoundingClientRect().top - v.getBoundingClientRect().top; }, sel);

    await page.goto(url('playground'));
    const log = page.getByRole('log', { name: 'Design system thread' });
    await log.waitFor();
    assert.equal(await log.getAttribute('tabindex'), '0', 'the log is focusable for the keyboard');
    assert.equal(await viewport().evaluate((v) => v.scrollTop), 0, 'Playground opens at the start');
    const toEnd = page.getByRole('button', { name: 'Scroll to latest message' });
    assert.ok(await toEnd.isVisible(), 'the end button shows while there is more below');
    await toEnd.click();
    await page.waitForFunction(() => { const v = document.querySelector('.ds-message-scroller__viewport'); return v.scrollHeight - v.scrollTop - v.clientHeight <= 2; });
    // The edge state follows the scroll event, a render later: wait for it rather than read it at once.
    await toEnd.waitFor({ state: 'hidden', timeout: 2000 }).catch(() => assert.fail('and hides at the end'));
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('role')), 'log', 'focus moves to the log');

    await page.goto(url('demo'));
    const send = page.getByRole('button', { name: 'Send' });
    await send.click();
    await page.waitForTimeout(4500);
    await send.click();
    await page.waitForFunction(() => { const v = document.querySelector('.ds-message-scroller__viewport'); const a = [...v.querySelectorAll('[data-scroll-anchor]')].pop(); return a && Math.abs(a.getBoundingClientRect().top - v.getBoundingClientRect().top) < 2; }, null, { timeout: 3000 });
    await page.waitForTimeout(2500);
    const pinned = await page.evaluate(() => { const v = document.querySelector('.ds-message-scroller__viewport'); const a = [...v.querySelectorAll('[data-scroll-anchor]')].pop(); return a.getBoundingClientRect().top - v.getBoundingClientRect().top; });
    assert.ok(Math.abs(pinned) < 2, `the new question stays at the top edge while its reply streams (${pinned})`);

    await page.goto(url('following-the-live-edge'));
    await page.getByRole('button', { name: 'Send' }).click();
    for (let i = 0; i < 6; i++) {
      await page.waitForTimeout(500);
      assert.ok(await atEnd(), 'streaming keeps the live edge in view');
    }

    await page.goto(url('loading-earlier-messages'));
    await viewport().waitFor();
    await viewport().evaluate((v) => (v.scrollTop = 150));
    await page.waitForTimeout(100);
    const before = await topOf('#l3');
    await page.getByRole('button', { name: 'Load History' }).click();
    await page.waitForTimeout(200);
    assert.ok(Math.abs((await topOf('#l3')) - before) < 1, 'earlier messages load above without moving the reader');
    assert.ok((await viewport().evaluate((v) => v.scrollTop)) > 150);

    await page.goto(url('opening-saved-threads'));
    await viewport().waitFor();
    assert.ok(await atEnd(), 'last-anchor opens a short last turn at the end');
    await page.getByRole('button', { name: 'start', exact: true }).click();
    await page.waitForTimeout(200);
    assert.equal(await viewport().evaluate((v) => v.scrollTop), 0, 'start opens at the first message');

    await page.goto(url('jumping-to-messages'));
    await page.getByRole('button', { name: 'Jump to…' }).click();
    await page.getByRole('menuitem', { name: 'Question 2' }).click();
    await page.waitForFunction(() => { const v = document.querySelector('.ds-message-scroller__viewport'); return Math.abs(document.getElementById('saved-user-1').getBoundingClientRect().top - v.getBoundingClientRect().top) < 2; }, null, { timeout: 3000 });

    await page.goto(url('reading-scroll-state'));
    const status = page.getByRole('status');
    await status.waitFor();
    assert.equal(await status.textContent(), 'You are at the top. You can only scroll down.');
    assert.ok(await page.getByRole('button', { name: 'Scroll to first message' }).isHidden(), 'no start button at the top');
    await viewport().evaluate((v) => (v.scrollTop = 100));
    await page.waitForFunction(() => document.querySelector('[role="status"]').textContent === 'You can scroll up and down.');
    assert.ok(await page.getByRole('button', { name: 'Scroll to first message' }).isVisible(), 'the start button shows below the top');
  },
  'chart: a named plot shows the hovered category in a tooltip (band highlight on bars, cursor and dot on lines) and hides it when the pointer leaves; arrows, Home, End and Escape do the same from the keyboard; every chart carries its data as a table; pies and rings are named images': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-chart--revenue&viewMode=story`);
    const plot = page.getByRole('group', { name: 'Revenue from subscriptions' });
    await plot.waitFor();
    const tooltip = plot.getByRole('status');
    assert.match(await tooltip.innerText(), /July[\s\S]*\$4,170/, 'July starts highlighted, as in Figma');
    assert.equal(await plot.locator('.ds-chart__band--active').count(), 1);
    const box = await plot.boundingBox();
    await page.mouse.move(box.x + box.width * (1.5 / 12), box.y + box.height - 4);
    await settles(async () => /February[\s\S]*\$5,840/.test(await tooltip.innerText()), true, 'hovering a band shows its month');
    assert.equal(await plot.getAttribute('aria-describedby'), await tooltip.getAttribute('id'), 'the tooltip describes the plot');
    await page.mouse.move(0, 0);
    await tooltip.waitFor({ state: 'detached' });
    await plot.focus();
    await page.keyboard.press('ArrowRight');
    await settles(async () => /January/.test(await tooltip.innerText()), true, 'Arrow Right from nothing starts at the first month');
    await page.keyboard.press('End');
    await settles(async () => /December/.test(await tooltip.innerText()), true, 'December');
    await page.keyboard.press('ArrowLeft');
    await settles(async () => /November/.test(await tooltip.innerText()), true, 'November');
    await page.keyboard.press('Escape');
    await tooltip.waitFor({ state: 'detached' });
    const table = page.locator('figure.ds-chart table').first();
    assert.equal(await table.locator('tbody tr').count(), 12, 'the data is in a table for screen readers');
    assert.equal(await table.locator('caption').innerText(), 'Revenue from subscriptions');

    await page.goto(`${base}/iframe.html?id=components-chart--active-users&viewMode=story`);
    const users = page.getByRole('group', { name: 'Active users' });
    await users.waitFor();
    await settles(async () => /Mar 16[\s\S]*4,260/.test(await users.getByRole('status').innerText()), true, '16 March starts hovered, as in Figma');
    const ub = await users.boundingBox();
    await page.mouse.move(ub.x + 1, ub.y + ub.height / 2);
    await settles(async () => /Jan 5/.test(await users.getByRole('status').innerText()), true, 'the nearest point follows the pointer');
    assert.equal(await users.locator('.ds-chart__cursor').count(), 1, 'a line chart draws a cursor');
    await page.mouse.move(0, 0);

    await page.goto(`${base}/iframe.html?id=components-chart--top-destinations&viewMode=story`);
    const trips = page.getByRole('group', { name: 'Top destinations' });
    await trips.waitFor();
    await trips.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await settles(async () => /Lisbon[\s\S]*1,210/.test(await trips.getByRole('status').innerText()), true, 'horizontal bars move with Arrow Down');

    await page.goto(`${base}/iframe.html?id=components-chart--daily-goal&viewMode=story`);
    await page.getByRole('img', { name: '7,240 of 10,000 steps' }).waitFor();
  },
  'sonner: a toast shows in a polite live region, closes after its duration and waits while the pointer is over it': async (page, base) => {
    await page.mouse.move(0, 0);
    await page.goto(`${base}/iframe.html?id=components-sonner--playground&viewMode=story&args=duration:1000;action:!false`);
    const show = page.getByRole('button', { name: 'Show toast' });
    await show.waitFor();
    const region = page.getByRole('region', { name: 'Notifications' });
    assert.equal(await region.getAttribute('aria-keyshortcuts'), 'Alt+T');
    assert.equal(await region.locator('ol').getAttribute('aria-live'), 'polite', 'the list is a live region before any toast');
    await show.click();
    const item = region.locator('li', { hasText: 'Table booked for 4' });
    await item.waitFor();
    await page.waitForTimeout(1500);
    assert.equal(await item.count(), 0, 'it closes after 1 s');
    await show.click();
    await item.waitFor();
    await item.hover();
    await page.waitForTimeout(1500);
    assert.equal(await item.count(), 1, 'it waits while the pointer is over it');
    await page.mouse.move(0, 0);
    await page.waitForTimeout(1500);
    assert.equal(await item.count(), 0, 'and closes after the pointer leaves');
  },
  'sonner: action and cancel close it; Alt+T moves focus to the toasts and Escape back; promise turns loading into success; close button': async (page, base) => {
    await page.mouse.move(0, 0);
    await page.goto(`${base}/iframe.html?id=components-sonner--toasts&viewMode=story`);
    const trigger = page.getByRole('button', { name: 'Action and cancel' });
    await trigger.waitFor();
    await trigger.click();
    const region = page.getByRole('region', { name: 'Notifications' });
    const invite = region.locator('li', { hasText: 'Maya invited you to a trip' });
    await invite.waitFor();
    await page.keyboard.press('Alt+t');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Notifications', 'Alt+T focuses the region');
    await page.keyboard.press('Tab');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Decline');
    await page.keyboard.press('Escape');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Action and cancel', 'Escape returns focus');
    await invite.getByRole('button', { name: 'Join' }).click();
    await region.locator('li', { hasText: "You've joined Weekend in Porto" }).waitFor();
    await page.waitForTimeout(300);
    assert.equal(await invite.count(), 0, 'the action closes it');
    await page.getByRole('button', { name: 'Promise' }).click();
    const upload = region.locator('li.ds-toast--loading', { hasText: 'Uploading 12 photos…' });
    await upload.waitFor();
    await region.locator('li.ds-toast--success', { hasText: '12 photos uploaded' }).waitFor({ timeout: 4000 });
    await page.goto(`${base}/iframe.html?id=components-sonner--with-close-button&viewMode=story`);
    await page.getByRole('button', { name: 'Show toast' }).click();
    const driver = page.locator('li', { hasText: 'Your driver is 3 minutes away' });
    await driver.getByRole('button', { name: 'Close notification' }).click();
    await page.waitForTimeout(300);
    assert.equal(await driver.count(), 0, 'the close button closes it');
  },
  'sonner: stacked piles toasts behind the newest (14 px out, smaller, its height) and hover or focus spreads them out': async (page, base) => {
    await page.mouse.move(0, 0);
    await page.goto(`${base}/iframe.html?id=components-sonner--stacked&viewMode=story`);
    const three = page.getByRole('button', { name: 'Show three' });
    await three.waitFor();
    await three.click();
    await page.mouse.move(0, 0);
    const items = page.locator('.ds-toaster li');
    await page.waitForFunction(() => document.querySelectorAll('.ds-toaster li').length === 3);
    await page.waitForTimeout(500);
    const boxes = () => items.evaluateAll((els) => els.map((el) => ({ top: el.getBoundingClientRect().top, bottom: el.getBoundingClientRect().bottom, h: el.offsetHeight, front: el.hasAttribute('data-front') })));
    const piled = await boxes();
    const front = piled.find((b) => b.front);
    assert.equal(piled.indexOf(front), 2, 'the newest is in front');
    assert.deepEqual(piled.map((b) => b.h), [front.h, front.h, front.h], 'the ones behind take its height');
    assert.ok(Math.abs(front.bottom - piled[1].bottom - 14) < 2 && Math.abs(piled[1].bottom - piled[0].bottom - 14) < 2, 'each peeks 14 px out (bottom edges 14 px apart)');
    await items.nth(2).hover();
    await page.waitForTimeout(500);
    const spread = await boxes();
    assert.ok(spread[0].bottom <= spread[1].top - 13 && spread[1].bottom <= spread[2].top - 13, 'hover spreads them 14 px apart');
    assert.equal(spread[1].h, 52, 'each takes its own height again (the warning has no description)');
    await page.mouse.move(0, 0);
    await page.waitForTimeout(500);
    await page.keyboard.press('Alt+t');
    await page.keyboard.press('Tab');
    await page.waitForTimeout(500);
    const focused = await boxes();
    assert.ok(focused[0].bottom <= focused[1].top - 13, 'focus inside spreads them too');
  },
  'navigation menu: a named nav with triggers (aria-expanded) and links; click, Arrow Down and resting the mouse open a panel, one at a time; Escape, Tab out and a click outside close it (a pending hover does not reopen it); Arrow Left / Right move between items': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-navigation-menu--default&viewMode=story`);
    const nav = page.getByRole('navigation', { name: 'Main' });
    await nav.waitFor();
    const product = nav.getByRole('button', { name: 'Product' });
    const solutions = nav.getByRole('button', { name: 'Solutions' });
    await settles(() => product.getAttribute('aria-expanded'), 'true', 'Product starts open');
    const productPanel = nav.locator('.ds-navigation-menu__content').first();
    await settles(() => productPanel.isVisible(), true);
    await settles(() => productPanel.getByRole('link').count(), 4, 'the panel holds four links');
    await page.waitForTimeout(300); // the panel slides 4 px in when it opens
    const [tb, pb] = [await product.boundingBox(), await productPanel.boundingBox()];
    assert.equal(Math.round(pb.y - (tb.y + tb.height)), 8, 'the panel opens 8 px under its trigger');
    assert.equal(Math.round(pb.width), 288, '288 px wide');
    assert.equal(Math.round(tb.height), 32, 'triggers are 32 px');

    await solutions.click();
    await settles(() => solutions.getAttribute('aria-expanded'), 'true', 'a click opens another panel');
    await settles(() => product.getAttribute('aria-expanded'), 'false', 'and closes the first');
    await page.keyboard.press('Escape');
    await settles(() => solutions.getAttribute('aria-expanded'), 'false', 'Escape closes it');
    await settles(() => solutions.evaluate((el) => el === document.activeElement), true, 'and focus is on the trigger');
    // Resting the mouse after Escape opens the panel again (a hover flag used to stay stuck and block it).
    const sb = await solutions.boundingBox();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);
    await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2);
    await page.waitForTimeout(300);
    await settles(() => solutions.getAttribute('aria-expanded'), 'true', 'resting the mouse after Escape opens it again');
    await page.keyboard.press('Escape');
    // A click and Escape decide over a pending hover: resting the mouse starts a 150 ms timer, and when the click and
    // Escape land before it fires (a busy main thread runs input before timers, as on CI) it must not reopen the panel.
    await page.mouse.move(0, 0);
    await page.waitForTimeout(400);
    await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2);
    await page.mouse.down();
    await page.mouse.up();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await settles(() => solutions.getAttribute('aria-expanded'), 'false', 'a pending hover does not reopen the panel after Escape');

    await page.keyboard.press('ArrowRight');
    const resources = nav.getByRole('button', { name: 'Resources' });
    await settles(() => resources.evaluate((el) => el === document.activeElement), true, 'Arrow Right moves to the next item');
    await page.keyboard.press('ArrowDown');
    await settles(() => resources.getAttribute('aria-expanded'), 'true', 'Arrow Down opens the panel');
    await page.waitForFunction(() => document.activeElement?.classList.contains('ds-navigation-menu__link'));
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Documentation', 'and focuses the first link');
    for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Pricing', 'Tab past the last link reaches the next item');
    await settles(() => resources.getAttribute('aria-expanded'), 'false', 'and closes the panel');
    await settles(() => nav.getByRole('link', { name: 'Pricing' }).getAttribute('aria-expanded'), null, 'a top-level link has no panel');

    await product.hover();
    await page.waitForTimeout(400);
    await settles(() => product.getAttribute('aria-expanded'), 'true', 'resting the mouse opens a panel');
    await product.click();
    await settles(() => product.getAttribute('aria-expanded'), 'true', 'the click right after hovering keeps it open');
    await page.mouse.click(700, 400);
    await settles(() => product.getAttribute('aria-expanded'), 'false', 'a click outside closes it');

    await page.goto(`${base}/iframe.html?id=components-navigation-menu--states&viewMode=story`);
    const states = page.getByRole('navigation', { name: 'States' });
    await states.waitFor();
    await settles(() => states.getByRole('button', { name: 'Disabled' }).isDisabled(), true);
    await settles(() => states.getByRole('link', { name: 'Current', exact: true }).getAttribute('aria-current'), 'page', 'the current page link');
    await settles(() => states.getByRole('link', { name: 'Disabled link' }).getAttribute('aria-disabled'), 'true');
  },
  'context-menu: a right-click opens it at the pointer; arrows move; Escape closes and returns focus': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-context-menu--photo&viewMode=story`);
    const area = page.getByText('Right-click the photo');
    await area.waitFor();
    const menu = page.getByRole('menu', { name: 'Photo' });
    await settles(() => menu.isVisible(), false, 'closed at first');
    const box = await area.boundingBox();
    await page.mouse.click(box.x + 40, box.y + 30, { button: 'right' });
    await settles(() => menu.isVisible(), true, 'a right-click opens it');
    const at = await menu.boundingBox();
    assert.deepEqual([Math.round(at.x), Math.round(at.y)], [Math.round(box.x + 40), Math.round(box.y + 30)], 'at the pointer');
    await settles(() => menu.evaluate((el) => el === document.activeElement), true, 'focus moves onto the menu');
    await page.keyboard.press('ArrowDown');
    await settles(() => page.evaluate(() => document.activeElement?.textContent), 'Copy image⌘C', 'ArrowDown reaches the first item');
    await page.keyboard.press('Escape');
    await settles(() => menu.isVisible(), false, 'Escape closes it');
    await settles(() => area.evaluate((el) => el === document.activeElement), true, 'focus goes back to the area');
    await page.mouse.click(box.x + box.width - 4, box.y + box.height - 4, { button: 'right' });
    await page.mouse.click(box.x + 4, box.y + box.height + 120);
    await settles(() => menu.isVisible(), false, 'a click outside closes it');
  },
  'context-menu: Shift+F10 opens it with the first item focused; an item runs and closes it; it stays in the viewport': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-context-menu--chat-message&viewMode=story`);
    const area = page.getByText('Right-click the message');
    await area.waitFor();
    await area.focus();
    await page.keyboard.press('Shift+F10');
    const menu = page.getByRole('menu', { name: 'Message' });
    await settles(() => menu.isVisible(), true, 'Shift+F10 opens it');
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Smile', 'the first item takes focus');
    await settles(() => page.getByRole('group', { name: 'Reactions' }).getByRole('menuitem').count(), 6);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await settles(() => menu.isVisible(), false, 'picking an item closes the menu');
    await settles(() => page.getByText('Reaction: 😴').count(), 1, 'the item ran');
    const viewport = page.viewportSize();
    // A narrow viewport leaves less than the menu's width right of the area.
    await page.setViewportSize({ width: 600, height: viewport.height });
    // Resizing closes an open menu; let the resize event pass before opening it again.
    await page.waitForFunction(() => window.innerWidth === 600);
    await page.evaluate(() => new Promise((r) => setTimeout(r, 100)));
    const box = await area.boundingBox();
    await page.mouse.click(box.x + box.width - 2, box.y + 10, { button: 'right' });
    const at = await menu.boundingBox();
    assert.equal(at.x + at.width <= 600, true, 'near the right edge it opens to the left of the pointer');
    await page.setViewportSize(viewport);
  },
  'hover card: opens after resting on the link, not on a quick pass; stays while moving onto the card; closes after leaving; keyboard focus opens it, Tab into it keeps it, Escape closes it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-hover-card--profile&viewMode=story`);
    const trigger = page.getByRole('link', { name: '@maya.travels' });
    await trigger.waitFor();
    const card = page.locator('.ds-hover-card__content');
    await settles(() => card.isVisible(), false, 'closed at first');
    await trigger.hover();
    await page.waitForTimeout(300);
    await page.mouse.move(5, 5);
    await page.waitForTimeout(600);
    await settles(() => card.isVisible(), false, 'a quick pass does not open it');
    await trigger.hover();
    await page.waitForTimeout(800);
    await settles(() => card.isVisible(), true, 'resting on the link opens it');
    const [t, c] = await Promise.all([trigger.boundingBox(), card.boundingBox()]);
    assert.equal(Math.round(c.y - (t.y + t.height)), 4, '4 px under the link');
    assert.equal(Math.round(c.x), Math.round(t.x), 'align start');
    assert.equal(Math.round(c.width), 288, '288 px wide');
    await page.mouse.move(c.x + 40, c.y + 40, { steps: 4 });
    await page.waitForTimeout(400);
    await settles(() => card.isVisible(), true, 'moving onto the card keeps it open');
    await page.mouse.move(c.x + c.width + 120, c.y + c.height + 80);
    await page.waitForTimeout(450);
    await settles(() => card.isVisible(), false, 'leaving closes it after the delay');

    await page.goto(`${base}/iframe.html?id=components-hover-card--avatar-trigger&viewMode=story`);
    await page.getByRole('link', { name: 'Leo Park' }).waitFor();
    await page.keyboard.press('Tab');
    const leo = page.locator('.ds-hover-card__content');
    await settles(() => leo.isVisible(), true, 'keyboard focus opens it at once');
    await page.keyboard.press('Tab');
    await settles(() => page.evaluate(() => document.activeElement.textContent), 'Follow', 'Tab moves into the card');
    await settles(() => leo.isVisible(), true, 'and keeps it open');
    await page.keyboard.press('Escape');
    await settles(() => leo.isVisible(), false, 'Escape closes it');
    await page.keyboard.press('Shift+Tab');
    await page.evaluate(() => document.body.appendChild(Object.assign(document.createElement('button'), { textContent: 'Outside' })).focus());
    await settles(() => leo.isVisible(), false, 'focus leaving closes it');
  },
  'menubar: a named menubar with one Tab stop; Arrow Left / Right move between triggers; Enter and Arrow Down open a menu on its first item; with a menu open, Arrow Left / Right and the pointer switch menus; Escape and a click outside close it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-menubar--default&viewMode=story`);
    const bar = page.getByRole('menubar', { name: 'Browser' });
    await bar.waitFor();
    const triggers = bar.locator('.ds-menubar__trigger');
    await settles(() => triggers.count(), 4, 'four triggers');
    assert.deepEqual(await triggers.evaluateAll((els) => els.map((el) => [el.getAttribute('role'), el.tabIndex])), [['menuitem', 0], ['menuitem', -1], ['menuitem', -1], ['menuitem', -1]], 'menu items with one Tab stop');
    const file = bar.getByRole('menuitem', { name: 'File', exact: true });
    await settles(() => file.getAttribute('aria-expanded'), 'true', 'File starts open');
    const fileMenu = page.getByRole('menu', { name: 'File' });
    const [tb, mb] = [await file.boundingBox(), await fileMenu.boundingBox()];
    assert.equal(Math.round(mb.y - (tb.y + tb.height)), 8, 'the menu opens 8 px under its trigger');
    assert.equal(Math.round(tb.height), 26, 'triggers are 26 px');
    assert.equal(Math.round((await bar.boundingBox()).height), 32, 'the bar is 32 px');

    await page.getByRole('menuitem', { name: /New Tab/ }).focus();
    await page.keyboard.press('Escape');
    await settles(() => file.getAttribute('aria-expanded'), 'false', 'Escape closes the menu');
    await settles(() => file.evaluate((el) => el === document.activeElement), true, 'and focus is on its trigger');
    await page.keyboard.press('ArrowRight');
    const edit = bar.getByRole('menuitem', { name: 'Edit', exact: true });
    await settles(() => edit.evaluate((el) => el === document.activeElement), true, 'Arrow Right moves to the next trigger');
    await settles(() => edit.evaluate((el) => el.tabIndex), 0, 'which takes the Tab stop');
    await settles(() => edit.getAttribute('aria-expanded'), 'false', 'without opening it while no menu is open');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement?.textContent?.startsWith('Undo'));
    await settles(() => edit.getAttribute('aria-expanded'), 'true', 'Enter opens the menu on its first item');
    await page.keyboard.press('ArrowRight');
    const view = bar.getByRole('menuitem', { name: 'View', exact: true });
    await page.waitForFunction(() => document.activeElement?.textContent?.startsWith('Always Show Bookmarks'));
    await settles(() => view.getAttribute('aria-expanded'), 'true', 'Arrow Right in an open menu opens the next one');
    await settles(() => edit.getAttribute('aria-expanded'), 'false', 'and closes this one');
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction(() => document.activeElement?.textContent?.startsWith('Undo'));
    await settles(() => edit.getAttribute('aria-expanded'), 'true', 'Arrow Left goes back');
    await page.keyboard.press('Escape');
    await page.keyboard.press('End');
    await settles(() => bar.getByRole('menuitem', { name: 'Profiles', exact: true }).evaluate((el) => el === document.activeElement), true, 'End moves to the last trigger');
    await page.keyboard.press('ArrowRight');
    await settles(() => file.evaluate((el) => el === document.activeElement), true, 'and Arrow Right wraps to the first');

    await view.click();
    await settles(() => view.getAttribute('aria-expanded'), 'true');
    await bar.getByRole('menuitem', { name: 'Profiles', exact: true }).hover();
    await settles(() => bar.getByRole('menuitem', { name: 'Profiles', exact: true }).getAttribute('aria-expanded'), 'true', 'pointing at another trigger switches menus');
    await settles(() => view.getAttribute('aria-expanded'), 'false');
    const luis = page.getByRole('menuitemradio', { name: 'Luis' });
    await luis.click();
    await settles(() => luis.getAttribute('aria-checked'), 'true', 'a radio item picks the profile (the menu stays open)');
    await page.mouse.click(700, 380);
    await settles(() => bar.getByRole('menuitem', { name: 'Profiles', exact: true }).getAttribute('aria-expanded'), 'false', 'a click outside closes the menu');
  },
  'table: a named table with column headers; rows are 36 px (header 40) with lines between; a checkbox selects a row; sort buttons set aria-sort; expand buttons open a details row; the card draws its body box': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-table--default&viewMode=story`);
    const table = page.getByRole('table', { name: /Web adoption/ });
    await table.waitFor();
    await settles(() => table.getByRole('columnheader').count(), 3, 'three column headers');
    assert.deepEqual(
      await table.locator('tr').evaluateAll((rows) => rows.map((r) => Math.round(r.getBoundingClientRect().height))),
      [40, 36, 36, 36, 36],
      'header 40 px, body and footer rows 36 px',
    );
    const body = table.locator('tbody tr');
    assert.match(await body.first().locator('td').first().evaluate((el) => getComputedStyle(el).boxShadow), /inset/, 'a line under a body row');
    await settles(() => body.last().locator('td').first().evaluate((el) => getComputedStyle(el).boxShadow), 'none', 'none under the last one');
    const before = await body.first().evaluate((el) => getComputedStyle(el).backgroundColor);
    await body.first().hover();
    assert.notEqual(await body.first().evaluate((el) => getComputedStyle(el).backgroundColor), before, 'hover tints the row');
    await page.mouse.move(0, 0);
    await settles(() => table.locator('tfoot td').first().evaluate((el) => getComputedStyle(el).fontWeight), '500', 'footer text is Medium');
    await settles(() => table.locator('td.ds-table__cell--right').first().evaluate((el) => getComputedStyle(el).textAlign), 'end', 'numbers align right');

    await page.goto(`${base}/iframe.html?id=components-table--selection&viewMode=story`);
    const members = page.getByRole('table', { name: 'Members' });
    await members.waitFor();
    const all = members.getByRole('checkbox', { name: 'Select all' });
    await settles(() => all.evaluate((el) => el.indeterminate), true, 'one picked row makes Select all indeterminate');
    const ada = members.getByRole('row', { name: /Ada Lovelace/ });
    await settles(() => ada.getAttribute('data-state'), null);
    await members.getByRole('checkbox', { name: 'Select Ada Lovelace' }).check();
    await settles(() => ada.getAttribute('data-state'), 'selected', 'a checked row is selected');
    await all.check();
    await settles(() => members.locator('tbody tr[data-state="selected"]').count(), 6, 'Select all selects every row');
    const radius = await members.locator('tbody tr').first().locator('td').first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
    assert.equal(radius, '16px', 'the card rounds the body corners');
    assert.match(await members.locator('tbody').evaluate((el) => getComputedStyle(el, '::before').boxShadow), /rgba?\(/, 'the card body has its border and shadow');

    await page.goto(`${base}/iframe.html?id=components-table--sorting&viewMode=story`);
    const files = page.getByRole('table', { name: 'Files' });
    await files.waitFor();
    const modified = files.getByRole('columnheader', { name: /Modified/ });
    await settles(() => modified.getAttribute('aria-sort'), 'descending');
    await settles(() => files.getByRole('columnheader', { name: 'Owner' }).getAttribute('aria-sort'), null, 'a column that cannot sort has no aria-sort');
    await files.getByRole('button', { name: /Name/ }).click();
    await settles(() => files.getByRole('columnheader', { name: /Name/ }).getAttribute('aria-sort'), 'ascending', 'pressing a header sorts by it');
    await settles(() => modified.getAttribute('aria-sort'), 'none');
    await settles(() => files.locator('tbody tr td').first().textContent(), 'Brand guidelines.fig', 'rows follow the sort');

    await page.goto(`${base}/iframe.html?id=components-table--expandable-rows&viewMode=story`);
    const deploys = page.getByRole('table', { name: 'Deployments' });
    await deploys.waitFor();
    const toggle = deploys.getByRole('button', { name: 'Details of docs' });
    await settles(() => toggle.getAttribute('aria-expanded'), 'false');
    await toggle.click();
    await settles(() => toggle.getAttribute('aria-expanded'), 'true');
    await settles(() => page.locator('#details-docs').isVisible(), true, 'the details row opens under its row');
    await settles(() => page.locator('#details-api-gateway').count(), 0, 'and the other closes');
  },
  'sidebar: a named sidebar of links (the current page marked); the trigger collapses it to a 48 px rail and back, keeping the names; sub menus and collapsible groups open and close; actions open their menu; narrow screens start collapsed and the open sidebar lies over the content': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-sidebar--default&viewMode=story`);
    const sidebar = page.getByRole('complementary', { name: 'Workspace', exact: true });
    await sidebar.waitFor();
    const layout = page.locator('.ds-sidebar-layout').first();
    await settles(() => sidebar.getByRole('link', { name: /Home/ }).getAttribute('aria-current'), 'page', 'the current page is marked');
    assert.equal(Math.round((await sidebar.boundingBox()).width), 260, 'the sidebar is 260 px');
    assert.equal(Math.round((await sidebar.getByRole('link', { name: /Search/ }).boundingBox()).height), 32, 'items are 32 px');
    const trigger = layout.getByRole('button', { name: 'Toggle sidebar' });
    await settles(() => trigger.getAttribute('aria-expanded'), 'true');
    await settles(() => trigger.getAttribute('aria-controls'), await sidebar.getAttribute('id'), 'the trigger controls the sidebar');
    await trigger.click();
    await settles(() => layout.getAttribute('data-state'), 'collapsed');
    await page.waitForTimeout(300);
    assert.equal(Math.round((await sidebar.boundingBox()).width), 48, 'collapsed to the 48 px rail');
    const home = sidebar.getByRole('link', { name: 'Home' });
    await settles(() => home.getAttribute('title'), 'Home', 'a rail item keeps its name and shows it as a tooltip');
    assert.deepEqual(await home.evaluate((el) => { const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }), [32, 32], 'rail items are 32 px squares');
    await settles(() => sidebar.getByText('Workspace', { exact: true }).isVisible(), false, 'group labels hide in the rail');
    await trigger.click();
    await settles(() => layout.getAttribute('data-state'), 'expanded', 'the trigger expands it again');

    await page.goto(`${base}/iframe.html?id=components-sidebar--items&viewMode=story`);
    await page.locator('.ds-sidebar__label').first().waitFor();
    assert.match(await page.locator('.ds-sidebar__label').first().evaluate((el) => getComputedStyle(el).fontFamily), /^Inter/, 'a group on its own (outside a Sidebar) still uses the sans font');

    await page.goto(`${base}/iframe.html?id=components-sidebar--sub-menus&viewMode=story`);
    const library = page.getByRole('complementary', { name: 'Library' });
    await library.waitFor();
    const components = library.getByRole('button', { name: 'Components' });
    await settles(() => components.getAttribute('aria-expanded'), 'true');
    await settles(() => library.getByRole('link', { name: 'Input' }).getAttribute('aria-current'), 'page');
    await components.click();
    await settles(() => components.getAttribute('aria-expanded'), 'false', 'a parent item closes its sub menu');
    await library.getByRole('button', { name: 'Overlays' }).or(library.getByRole('link', { name: 'Overlays' })).waitFor({ state: 'hidden' });
    const archive = library.getByRole('button', { name: 'Archive' });
    await settles(() => archive.getAttribute('aria-expanded'), 'false', 'a collapsible group starts closed');
    await settles(() => library.getByRole('link', { name: '2025' }).isVisible(), false);
    await archive.click();
    await library.getByRole('link', { name: '2025' }).waitFor();
    await settles(() => archive.getAttribute('aria-expanded'), 'true', 'its label opens it');

    await page.goto(`${base}/iframe.html?id=components-sidebar--menu-actions&viewMode=story`);
    const projects = page.getByRole('complementary', { name: 'Projects' });
    await projects.waitFor();
    await projects.getByRole('button', { name: 'Actions for Mobile app' }).click();
    await page.getByRole('menu', { name: 'Actions for Mobile app' }).waitFor();
    await page.keyboard.press('Escape');

    const viewport = page.viewportSize();
    await page.setViewportSize({ width: 480, height: viewport.height });
    await page.goto(`${base}/iframe.html?id=components-sidebar--menu-actions&viewMode=story`);
    const narrow = page.locator('.ds-sidebar-layout');
    await narrow.waitFor();
    await page.waitForFunction(() => document.querySelector('.ds-sidebar-layout')?.getAttribute('data-state') === 'collapsed');
    await narrow.getByRole('button', { name: 'Toggle sidebar' }).click();
    await settles(() => narrow.getAttribute('data-state'), 'expanded');
    await settles(() => page.locator('.ds-sidebar').evaluate((el) => getComputedStyle(el).position), 'absolute', 'on a narrow screen the open sidebar lies over the content');
    const box = await narrow.boundingBox();
    await page.mouse.click(box.x + box.width - 10, box.y + box.height - 10);
    await settles(() => narrow.getAttribute('data-state'), 'collapsed', 'a click on the dimmed content closes it');
    await narrow.getByRole('button', { name: 'Toggle sidebar' }).click();
    await page.keyboard.press('Escape');
    await settles(() => narrow.getAttribute('data-state'), 'collapsed', 'and so does Escape');
    await page.setViewportSize(viewport);
  },
  'empty: a heading with its description; the icon tile is decorative; actions side by side; a search field spans the width': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-empty--trips&viewMode=story`);
    await page.getByRole('heading', { name: 'No trips yet', level: 3 }).waitFor();
    assert.equal(await page.locator('.ds-empty__media--icon').getAttribute('aria-hidden'), 'true');
    assert.deepEqual(await page.locator('.ds-empty__media--icon').evaluate((el) => { const cs = getComputedStyle(el); return [el.offsetWidth, cs.borderTopLeftRadius, cs.backgroundColor]; }), [32, '8px', 'rgba(115, 115, 115, 0.08)'], 'Media: a 32 px fill-2 tile, 8 px radius');
    const [a, b] = await page.locator('.ds-empty__actions .ds-button').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
    assert.equal(Math.round(b.left - a.right), 8, 'buttons 8 px apart on one row');
    assert.equal(a.top, b.top);
    await page.goto(`${base}/iframe.html?id=components-empty--in-a-card&viewMode=story`);
    await page.getByRole('heading', { name: 'No deployments yet', level: 2 }).waitFor();
    await page.goto(`${base}/iframe.html?id=components-empty--no-results&viewMode=story`);
    const search = page.getByRole('textbox', { name: 'Search restaurants' });
    await search.waitFor();
    assert.equal(await page.locator('.ds-empty__content .ds-field').evaluate((el) => el.getBoundingClientRect().width), await page.locator('.ds-empty__content').evaluate((el) => el.getBoundingClientRect().width), 'the search field spans the content');
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await settles(() => search.inputValue(), '', 'Clear filters empties the search');
    await page.getByRole('heading', { name: 'No restaurants found' }).waitFor();
    await settles(() => page.locator('.ds-empty__description').textContent(), 'Nothing matches “” near you. Try another search or clear your filters.', 'the description follows the search');
  },
  'breadcrumb: a named nav with an ordered list; separators are hidden from assistive technology; the current page has aria-current; the ellipsis and a dropdown item open menus': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-breadcrumb--default&viewMode=story`);
    const nav = page.getByRole('navigation', { name: 'Breadcrumb' });
    await nav.waitFor();
    assert.deepEqual(await nav.getByRole('listitem').allTextContents(), ['Home', 'Projects', 'Onboarding flow'], 'separators are not list items for assistive technology');
    assert.equal(await nav.locator('ol > li').count(), 5, 'items and separators share the ordered list');
    assert.equal(await nav.locator('[aria-current="page"]').textContent(), 'Onboarding flow');
    assert.equal(await nav.getByRole('link').count(), 2, 'the current page is not a link');
    const link = nav.getByRole('link', { name: 'Home' });
    const muted = await link.evaluate((el) => getComputedStyle(el).color);
    await link.hover();
    await page.waitForTimeout(200);
    assert.notEqual(await link.evaluate((el) => getComputedStyle(el).color), muted, 'hover turns a link foreground');
    const gap = await nav.locator('ol').evaluate((el) => getComputedStyle(el).columnGap);
    assert.equal(gap, '8px');

    await page.goto(`${base}/iframe.html?id=components-breadcrumb--collapsed&viewMode=story`);
    const more = page.getByRole('button', { name: 'Show more pages' });
    await more.waitFor();
    await more.click();
    await page.getByRole('menuitem', { name: 'Themes' }).waitFor();
    await page.keyboard.press('Escape');
    await settles(() => page.getByRole('menu').isVisible(), false, 'Escape closes the menu');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Show more pages', 'and returns focus to the ellipsis');

    await page.goto(`${base}/iframe.html?id=components-breadcrumb--dropdown&viewMode=story`);
    const projects = page.getByRole('button', { name: 'Projects' });
    await projects.waitFor();
    assert.equal(await projects.getAttribute('aria-haspopup'), 'menu');
    await projects.focus();
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Projects', 'ArrowDown opens the menu on its first item');
    assert.equal(await page.getByRole('menu', { name: 'Switch section' }).isVisible(), true);

    await page.goto(`${base}/iframe.html?id=components-breadcrumb--separators&viewMode=story`);
    await page.locator('.ds-breadcrumb').first().waitFor();
    assert.deepEqual(
      await page.locator('.ds-breadcrumb__separator').evaluateAll((els) => [els[0], els[2], els[4]].map((el) => [el.getAttribute('aria-hidden'), el.textContent, Math.round(el.getBoundingClientRect().width * 100) / 100])),
      [['true', '', 17.33], ['true', '/', 16], ['true', '', 17.33]],
      'chevron and dot are 17.33 px icons, slash a "/" in 16 px',
    );

    // Items that come and go get their separators: one between each two items, none at the ends.
    await page.goto(`${base}/iframe.html?id=components-breadcrumb--playground&viewMode=story`);
    const trail = () => page.locator('.ds-breadcrumb__list > li').evaluateAll((els) => els.map((el) => (el.classList.contains('ds-breadcrumb__separator') ? '>' : el.querySelector('.ds-breadcrumb__ellipsis') ? '…' : el.querySelector('.ds-breadcrumb__link, .ds-breadcrumb__page').textContent.trim())).join(' '));
    await settles(trail, 'Home > Projects > Onboarding flow', 'the trail');
    const setArgs = (updatedArgs) =>
      page.evaluate((updatedArgs) => {
        const storyId = new URLSearchParams(location.search).get('id');
        window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', { storyId, updatedArgs });
      }, updatedArgs);
    await setArgs({ collapsed: true });
    await settles(trail, 'Home > … > Projects > Onboarding flow', 'the ellipsis comes with a separator');
    await setArgs({ collapsed: false, dropdown: true, separator: 'slash' });
    await settles(trail, 'Home > Projects > Onboarding flow', 'and goes with it');
    assert.deepEqual(await page.locator('.ds-breadcrumb__separator').evaluateAll((els) => els.map((el) => [el.className, el.textContent])), [['ds-breadcrumb__separator ds-breadcrumb__separator--slash', '/'], ['ds-breadcrumb__separator ds-breadcrumb__separator--slash', '/']], 'a new separator type redraws them');
  },
  'pagination: a named nav; the current page has aria-current; pages follow Figma (1 2 3 … 12); Previous / Next move and are disabled at the ends; links with getHref; icons only adds First / Last': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-pagination--default&viewMode=story`);
    const nav = page.getByRole('navigation', { name: 'Pagination' });
    await nav.waitFor();
    const labels = () => nav.locator('li').evaluateAll((els) => els.map((el) => (el.querySelector('.ds-pagination__ellipsis') ? '…' : el.textContent.trim())));
    assert.deepEqual(await labels(), ['Previous', '1', '2', '3', '…', '12', 'Next'], 'Figma sample: page 2 of 12');
    assert.equal(await nav.locator('[aria-current="page"]').getAttribute('aria-label'), 'Page 2');
    assert.equal(await nav.locator('.ds-pagination__ellipsis').getAttribute('aria-hidden'), 'true');
    await nav.getByRole('button', { name: 'Next' }).click();
    await settles(async () => (await labels()).join(' '), 'Previous 1 2 3 4 … 12 Next', 'Next moves to page 3');
    await nav.getByRole('button', { name: 'Page 12' }).click();
    await settles(() => nav.getByRole('button', { name: 'Next' }).isDisabled(), true, 'Next is disabled on the last page');
    assert.deepEqual(await labels(), ['Previous', '1', '…', '11', '12', 'Next']);
    await nav.getByRole('button', { name: 'Page 1', exact: true }).click();
    await settles(() => nav.getByRole('button', { name: 'Previous' }).isDisabled(), true, 'Previous is disabled on the first page');
    const sizes = await nav.locator('.ds-pagination__page').evaluateAll((els) => els.map((el) => [Math.round(el.getBoundingClientRect().width), Math.round(el.getBoundingClientRect().height)]));
    assert.ok(sizes.every(([w, h]) => w === 32 && h === 32), `page links are 32 px squares (${JSON.stringify(sizes)})`);
    assert.equal(await nav.locator('ul').evaluate((el) => getComputedStyle(el).columnGap), '4px');

    await page.goto(`${base}/iframe.html?id=components-pagination--links&viewMode=story`);
    const links = page.getByRole('navigation', { name: 'Search results pages' });
    await links.waitFor();
    assert.equal(await links.getByRole('link', { name: 'Page 6' }).getAttribute('href'), '?page=6');
    assert.equal(await links.getByRole('link', { name: 'Previous' }).getAttribute('href'), '?page=4');
    assert.equal(await links.getByRole('link', { name: 'Page 5' }).getAttribute('aria-current'), 'page');

    await page.goto(`${base}/iframe.html?id=components-pagination--icons-only&viewMode=story`);
    const icons = page.getByRole('navigation', { name: 'Pagination' });
    await icons.waitFor();
    assert.deepEqual(await icons.locator('li .ds-button--icon-only').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label'))), ['First', 'Previous', 'Next', 'Last']);
    await icons.getByRole('button', { name: 'Last' }).click();
    await settles(() => icons.locator('[aria-current="page"]').textContent(), '5', 'Last goes to the last page');
    assert.equal(await icons.getByRole('button', { name: 'Last' }).isDisabled(), true);

    // "Rows per page": a 72 px Select sm; a new page size starts again on page 1.
    await page.goto(`${base}/iframe.html?id=components-pagination--rows-per-page&viewMode=story`);
    const rows = page.getByRole('combobox', { name: 'Rows per page' });
    await rows.waitFor();
    assert.equal(await rows.evaluate((el) => Math.round(el.getBoundingClientRect().width)), 72);
    const range = page.locator('p[aria-live]');
    assert.equal(await range.textContent(), '21–30 of 128');
    await rows.click();
    await page.getByRole('option', { name: '20' }).click();
    await settles(() => range.textContent(), '1–20 of 128', 'a new page size starts on page 1');
    await page.getByRole('button', { name: 'Next page' }).click();
    await settles(() => range.textContent(), '21–40 of 128', 'Next page');
  },
  'progress: a named progressbar with its value as text; dashed steps; indeterminate has no value; the circle fills from 12 o\'clock': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-progress--demo&viewMode=story`);
    const copying = page.getByRole('progressbar', { name: 'Copying', description: '2.5GB of 5GB' });
    await copying.waitFor();
    assert.deepEqual(await copying.evaluate((el) => [el.getAttribute('aria-valuenow'), el.getAttribute('aria-valuemax'), el.getAttribute('aria-valuetext')]), ['54', '100', '54%']);
    assert.equal(await copying.locator('.ds-progress__indicator').evaluate((el) => Math.round((el.getBoundingClientRect().width / el.parentElement.getBoundingClientRect().width) * 100)), 54, 'the indicator covers 54 % of the track');
    assert.equal(await page.getByRole('progressbar', { name: 'Storage' }).getAttribute('aria-valuetext'), 'Used: 70GB of 100GB');
    const steps = page.getByRole('progressbar', { name: 'Steps' });
    assert.equal(await steps.locator('.ds-progress__step').count(), 10, 'one segment per step');
    assert.equal(await steps.locator('.ds-progress__step--done').count(), 3);
    await page.goto(`${base}/iframe.html?id=components-progress--controlled&viewMode=story`);
    const checklist = page.getByRole('progressbar', { name: 'Launch checklist' });
    await checklist.waitFor();
    await page.getByLabel('Schedule nightly backups').check();
    await settles(() => checklist.getAttribute('aria-valuetext'), '3 of 5 done', 'the bar follows the checklist');
    await page.goto(`${base}/iframe.html?id=components-progress--indeterminate&viewMode=story`);
    const exportBar = page.getByRole('progressbar', { name: 'Preparing your export' });
    await exportBar.waitFor();
    assert.equal(await exportBar.getAttribute('aria-valuenow'), null, 'indeterminate: no value');
    await page.goto(`${base}/iframe.html?id=components-progress--circle&viewMode=story`);
    const js = page.getByRole('progressbar', { name: 'JavaScript' });
    await js.waitFor();
    assert.deepEqual(await js.evaluate((el) => [el.getAttribute('aria-valuetext'), el.offsetWidth, getComputedStyle(el.querySelector('.ds-progress-circle__indicator')).strokeDasharray]), ['25%', 96, '25px, 100px'], 'the circle: its label as the value, 96 px, a quarter of the ring');
  },
  'alert: a live region (status, alert when destructive) that appears on action; its action takes focus; title only is 48 px': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-alert--live&viewMode=story`);
    const save = page.getByRole('button', { name: 'Save changes' });
    await save.waitFor();
    assert.equal(await page.getByRole('status').count(), 0, 'no alert before saving');
    await save.click();
    const status = page.getByRole('status');
    await status.waitFor();
    assert.match(await status.textContent(), /Your changes have been saved\./);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Dismiss', 'the action is the next stop');
    await page.keyboard.press('Enter');
    await settles(() => status.count(), 0, 'the action dismisses it');
    await page.goto(`${base}/iframe.html?id=components-alert--with-list&viewMode=story`);
    const alert = page.getByRole('alert');
    await alert.waitFor();
    assert.equal(await alert.locator('li').count(), 3, 'destructive alerts are assertive; the list sits in the description');
    await page.goto(`${base}/iframe.html?id=components-alert--title-only&viewMode=story`);
    await page.waitForSelector('.ds-alert');
    assert.deepEqual(await page.locator('.ds-alert').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height)), [48, 48]);
  },
  'sheet: a modal panel on its side (right and left full-height, bottom full-width); focus inside; Escape, Close, the backdrop and SheetClose close it and focus returns; the footer stacks full-width buttons': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-sheet--demos&viewMode=story`);
    const vw = await page.evaluate(() => innerWidth);
    const vh = await page.evaluate(() => innerHeight);
    const settle = (loc) => loc.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const trigger = page.getByRole('button', { name: 'Edit profile' });
    await trigger.waitFor();
    assert.equal(await trigger.getAttribute('aria-haspopup'), 'dialog');
    await trigger.click();
    const sheet = page.getByRole('dialog', { name: 'Edit profile' });
    await sheet.waitFor();
    await settle(sheet);
    assert.equal(await sheet.evaluate((el) => el.matches(':modal')), true, 'a modal dialog');
    const box = await sheet.boundingBox();
    assert.deepEqual([Math.round(box.x + box.width), Math.round(box.y), Math.round(box.width), Math.round(box.height)], [vw, 0, 384, vh], 'right: 384 px wide, full height, on the right edge');
    assert.equal(await page.evaluate(() => document.activeElement.closest('dialog') !== null), true, 'focus moves inside');
    const buttons = await sheet.locator('.ds-sheet__footer button').evaluateAll((els) => els.map((el) => [el.textContent, el.offsetWidth]));
    assert.deepEqual(buttons, [['Save changes', 336], ['Cancel', 336]], 'the footer stacks full-width buttons, the main action first');
    await page.keyboard.press('Escape');
    await settles(() => sheet.isVisible(), false, 'Escape closes it');
    await settles(() => page.evaluate(() => document.activeElement.textContent.trim()), 'Edit profile', 'focus returns to the trigger');
    await trigger.click();
    await settle(sheet);
    await sheet.getByRole('button', { name: 'Close' }).click();
    await settles(() => sheet.isVisible(), false, 'Close closes it');
    await trigger.click();
    await settle(sheet);
    await page.mouse.click(20, vh / 2);
    await settles(() => sheet.isVisible(), false, 'a click on the backdrop closes it');
    await trigger.click();
    await settle(sheet);
    await sheet.getByRole('button', { name: 'Save changes' }).click();
    await settles(() => sheet.isVisible(), false, 'SheetClose closes it');
    await settles(() => page.getByRole('status').textContent(), 'Profile saved', 'the status line');

    await page.getByRole('button', { name: 'Delivery time' }).click();
    const bottom = page.getByRole('dialog', { name: 'Delivery time' });
    await settle(bottom);
    const b = await bottom.boundingBox();
    assert.deepEqual([Math.round(b.x), Math.round(b.y + b.height), Math.round(b.width)], [0, vh, vw], 'bottom: full width on the bottom edge');
    assert.ok(b.height < vh / 2, 'as tall as its content');
    await bottom.getByRole('button', { name: '7–8 PM' }).click();
    await bottom.getByRole('button', { name: 'Confirm 7–8 PM' }).click();
    await settles(() => page.getByRole('status').textContent(), 'Delivery at 7–8 PM', 'the status line');

    await page.getByRole('button', { name: 'Comments' }).click();
    const left = page.getByRole('dialog', { name: 'Comments' });
    await settle(left);
    const l = await left.boundingBox();
    assert.deepEqual([Math.round(l.x), Math.round(l.height)], [0, vh], 'left: full height on the left edge');
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Keyboard shortcuts' }).click();
    const keys = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
    await settle(keys);
    const body = keys.locator('.ds-sheet__body');
    assert.equal(await body.evaluate((el) => el.scrollHeight > el.clientHeight || el.clientHeight > 0), true);
    await keys.getByRole('textbox', { name: 'Search shortcuts' }).fill('archive');
    await settles(() => keys.getByText('Compose', { exact: true }).count(), 0, 'the search filters the list');
    assert.equal(await keys.getByText('Archive', { exact: true }).isVisible(), true);
    await page.keyboard.press('Escape');
  },
  'drawer: a floating modal panel (down at the bottom, side on the end edge, up at the top); a long swipe on the handle closes it, a short one springs back; Escape, the backdrop and DrawerClose close it and focus returns': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-drawer--demos&viewMode=story`);
    const vw = await page.evaluate(() => innerWidth);
    const vh = await page.evaluate(() => innerHeight);
    const settle = (loc) => loc.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const trigger = page.getByRole('button', { name: 'Step goal' });
    await trigger.waitFor();
    await trigger.click();
    const drawer = page.getByRole('dialog', { name: 'Daily step goal' });
    await settle(drawer);
    assert.equal(await drawer.evaluate((el) => el.matches(':modal')), true, 'a modal dialog');
    const box = await drawer.boundingBox();
    assert.deepEqual([Math.round(box.width), Math.round(vh - (box.y + box.height)), Math.round(box.x + box.width / 2)], [384, 8, Math.round(vw / 2)], 'down: 8 px above the bottom, centred');
    assert.equal(await drawer.locator('.ds-drawer__title').evaluate((el) => getComputedStyle(el).textAlign), 'center', 'the heading is centred');
    assert.equal(await page.evaluate(() => document.activeElement.closest('dialog') !== null), true, 'focus moves inside');
    const handle = drawer.locator('.ds-drawer__handle');
    assert.equal(await handle.getAttribute('aria-hidden'), 'true');
    const h = await handle.boundingBox();
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await page.mouse.down();
    await page.mouse.move(h.x + h.width / 2, h.y + 30, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(400);
    assert.equal(await drawer.isVisible(), true, 'a short swipe springs back');
    assert.equal(await drawer.evaluate((el) => el.style.translate), '', 'and the panel returns to its place');
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await page.mouse.down();
    await page.mouse.move(h.x + h.width / 2, h.y + box.height / 2, { steps: 10 });
    await page.mouse.up();
    await settles(() => drawer.isVisible(), false, 'a long swipe down closes it');
    await settles(() => page.evaluate(() => document.activeElement.textContent.trim()), 'Step goal', 'focus returns to the trigger');
    await trigger.click();
    await settle(drawer);
    await drawer.getByRole('button', { name: 'More steps' }).click();
    await drawer.getByRole('button', { name: 'Save goal' }).click();
    await settles(() => drawer.isVisible(), false, 'DrawerClose closes it');
    await settles(() => page.getByRole('status').textContent(), 'Goal set to 8,500 steps', 'the status line');

    await page.getByRole('button', { name: 'Notifications' }).click();
    const side = page.getByRole('dialog', { name: 'Updates' });
    await settle(side);
    const s = await side.boundingBox();
    assert.deepEqual([Math.round(s.width), Math.round(vw - (s.x + s.width)), Math.round(s.y), Math.round(s.height)], [384, 8, 8, vh - 16], 'side: 384 px wide, 8 px from the end edge, full height');
    assert.equal(await side.locator('.ds-drawer__handle').count(), 0, 'no handle on the side');
    await side.getByRole('button', { name: 'Mentions' }).click();
    await settles(() => side.getByRole('list', { name: 'Recent' }).getByRole('listitem').count(), 2, 'Mentions filters the list');
    await page.mouse.click(20, vh / 2);
    await settles(() => side.isVisible(), false, 'a click on the backdrop closes it');

    await page.getByRole('button', { name: 'From the top' }).click();
    const top = page.getByRole('dialog', { name: "You're offline" });
    await settle(top);
    const t = await top.boundingBox();
    assert.equal(Math.round(t.y), 8, 'up: 8 px below the top');
    const th = await top.locator('.ds-drawer__handle').boundingBox();
    assert.ok(th.y > t.y + t.height - 20, 'the handle sits at the bottom');
    await page.keyboard.press('Escape');
    await settles(() => top.isVisible(), false, 'Escape closes it');
  },
  'sheet, drawer: opened again right after Escape, each stays open with focus inside': async (page, base) => {
    for (const name of ['sheet', 'drawer']) {
      assert.equal(await reopenAfterEscape(page, `${base}/iframe.html?id=components-${name}--playground&viewMode=story`), 0, name);
    }
  },
  'combobox: typing filters and announces the count; arrows and Enter pick; Escape closes then clears; no results; an emptied field clears': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-combobox--single-selection&viewMode=story`);
    const input = page.getByRole('combobox', { name: 'Framework' });
    await input.waitFor();
    await settles(() => input.inputValue(), 'Next.js', 'the selection shows in the field');
    await input.click();
    await settles(() => input.getAttribute('aria-expanded'), 'true', 'a click opens the list');
    await settles(() => page.getByRole('option').count(), 6, 'every option shows before typing');
    await input.fill('nu');
    await settles(() => page.getByRole('option').allTextContents(), ['Nuxt.js'], 'typing filters');
    await page.locator('.ds-combobox__status', { hasText: '1 result' }).waitFor({ timeout: 2000 }).catch(() => {}); // set in an effect after the render
    await settles(() => page.locator('.ds-combobox__status').textContent(), '1 result', 'the count is read out');
    await page.keyboard.press('ArrowDown');
    const nuxt = await page.getByRole('option', { name: 'Nuxt.js' }).getAttribute('id');
    await settles(() => input.getAttribute('aria-activedescendant'), nuxt, 'ArrowDown highlights the match');
    await page.keyboard.press('Enter');
    await settles(() => input.inputValue(), 'Nuxt.js');
    await settles(() => input.getAttribute('aria-expanded'), 'false', 'Enter picks and closes');
    await input.fill('zz');
    await settles(() => page.locator('.ds-combobox__empty').textContent(), 'No results.');
    await page.keyboard.press('Escape');
    await settles(() => input.getAttribute('aria-expanded'), 'false', 'Escape closes the list');
    await page.keyboard.press('Escape');
    await settles(() => input.inputValue(), '', 'Escape on a closed list clears the text');
    await page.keyboard.type('re');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await settles(() => input.inputValue(), 'React');
    await input.fill('');
    await page.keyboard.press('Tab');
    await settles(() => input.inputValue(), '', 'an emptied field clears the value on blur');
    await page.goto(`${base}/iframe.html?id=components-combobox--groups&viewMode=story`);
    const zone = page.getByRole('combobox', { name: 'Timezone' });
    await zone.waitFor();
    await zone.fill('pa');
    await settles(() => page.getByRole('group').evaluateAll((els) => els.map((el) => el.textContent)), ['Americas(GMT-3) São Paulo', 'Europe(GMT+1) Paris'], 'empty groups go');
    await settles(() => page.locator('.ds-select__separator').count(), 1, 'one separator between what is left');
  },
  'combobox: multiple keeps the list open and adds chips; × and Backspace remove them and say so': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-combobox--multiple-selection&viewMode=story`);
    const input = page.getByRole('combobox', { name: 'Frameworks' });
    await input.waitFor();
    const chips = page.locator('.ds-combobox__chip-label');
    await settles(() => chips.allTextContents(), ['SvelteKit', 'Next.js']);
    await input.click();
    await settles(() => page.getByRole('listbox').getAttribute('aria-multiselectable'), 'true');
    await page.getByRole('option', { name: 'Remix' }).click();
    await settles(() => chips.allTextContents(), ['SvelteKit', 'Next.js', 'Remix'], 'a click adds a chip');
    await settles(() => input.getAttribute('aria-expanded'), 'true', 'the list stays open');
    await page.locator('.ds-combobox__status', { hasText: 'Remix added' }).waitFor({ timeout: 2000 }).catch(() => {}); // set in an effect after the render
    await settles(() => page.locator('.ds-combobox__status').textContent(), 'Remix added');
    await page.getByRole('button', { name: 'Remove SvelteKit' }).click();
    await settles(() => chips.allTextContents(), ['Next.js', 'Remix'], '× removes a chip');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('role')), 'combobox', 'focus stays in the field');
    await page.keyboard.press('Backspace');
    await settles(() => chips.allTextContents(), ['Next.js'], 'Backspace removes the last chip');
    await page.locator('.ds-combobox__status', { hasText: 'Remix removed' }).waitFor({ timeout: 2000 }).catch(() => {}); // set in an effect after the render
    await settles(() => page.locator('.ds-combobox__status').textContent(), 'Remix removed');
  },
  'command: the search field is a combobox over a listbox; arrows move the selection (skipping disabled items, wrapping); typing filters by text and keywords, hiding empty groups and separators; Enter and clicks run items; the dialog opens on a key and closes on Escape': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-command--default&viewMode=story`);
    const input = page.getByRole('combobox', { name: 'Commands' });
    await input.waitFor();
    const list = page.getByRole('listbox', { name: 'Commands' });
    assert.equal(await input.getAttribute('aria-controls'), await list.getAttribute('id'), 'the field controls the list');
    const selected = async () => page.evaluate(() => document.getElementById(document.querySelector('[role="combobox"]').getAttribute('aria-activedescendant'))?.textContent ?? null);
    await settles(() => selected(), 'Calendar', 'the first item starts selected');
    await settles(() => list.getByRole('option', { name: 'Calendar' }).getAttribute('aria-selected'), 'true');
    await input.focus();
    await page.keyboard.press('ArrowDown');
    await settles(() => selected(), 'Search Emoji');
    await page.keyboard.press('ArrowDown');
    await settles(() => selected(), 'ProfileP', 'Arrow Down skips the disabled Calculator');
    await page.keyboard.press('End');
    await settles(() => selected(), 'Settings/', 'End goes to the last item');
    await page.keyboard.press('ArrowDown');
    await settles(() => selected(), 'Calendar', 'and Arrow Down wraps to the first');
    await settles(() => list.getByRole('option', { name: 'Calculator' }).getAttribute('aria-disabled'), 'true');
    assert.equal(Math.round((await list.getByRole('option', { name: 'Calendar' }).boundingBox()).height), 32, 'items are 32 px');

    await input.fill('bil');
    await settles(() => list.getByRole('option').evaluateAll((els) => els.filter((e) => !e.hidden).map((e) => e.textContent)), ['BillingB'], 'typing filters the items');
    await settles(() => list.getByRole('group', { name: 'Suggestions' }).isVisible(), false, 'a group with no match is hidden');
    await settles(() => page.locator('.ds-command__separator').isVisible(), false, 'separators hide while filtering');
    await settles(() => selected(), 'BillingB', 'the first match is selected');
    await input.fill('prefer');
    await settles(() => selected(), 'Settings/', 'keywords match too');
    await input.fill('zzz');
    await settles(() => page.getByText('No results found.').isVisible(), true, 'the empty state shows when nothing matches');
    await input.fill('');
    await settles(() => page.getByText('No results found.').isVisible(), false);
    await list.getByRole('option', { name: 'Billing' }).hover();
    await settles(() => selected(), 'BillingB', 'the pointer selects what it is over');

    await page.goto(`${base}/iframe.html?id=components-command--nested-pages&viewMode=story`);
    const nested = page.getByRole('combobox', { name: 'Commands' });
    await nested.waitFor();
    await nested.fill('theme');
    await page.keyboard.press('Enter');
    const themes = page.getByRole('combobox', { name: 'Themes' });
    await themes.waitFor();
    await settles(() => themes.getAttribute('placeholder'), 'Pick a theme…', 'Enter runs the selected item (a page of themes)');
    await settles(() => themes.inputValue(), '', 'with a fresh search');
    await themes.focus();
    await page.keyboard.press('Backspace');
    const back = page.getByRole('combobox', { name: 'Commands' });
    await back.waitFor();
    // Typed and sent in one go, before the adapter renders: Enter still runs the first match of the new search.
    await back.evaluate((input) => {
      // The native setter, so that React sees the change as typing.
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'theme');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    await settles(() => page.getByRole('combobox', { name: 'Themes' }).count(), 1, 'Enter right after typing runs the first match');
    await page.getByRole('option', { name: 'Dark' }).click();
    await settles(() => page.getByRole('option', { name: 'Dark' }).getAttribute('aria-checked'), 'true', 'a click runs an item');
    await themes.focus();
    await page.keyboard.press('Backspace');
    await page.getByRole('combobox', { name: 'Commands' }).waitFor();

    await page.goto(`${base}/iframe.html?id=components-command--dialog&viewMode=story`);
    const open = page.getByRole('button', { name: /Search workspace/ });
    await open.waitFor();
    await open.click();
    const dialog = page.getByRole('dialog', { name: 'Search workspace' });
    await dialog.waitFor();
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('role')), 'combobox', 'the search field takes focus');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await settles(() => open.evaluate((el) => el === document.activeElement), true, 'Escape closes it and focus returns');
    await page.keyboard.press('/');
    await dialog.waitFor();
    await page.keyboard.type('team');
    await page.keyboard.press('Enter');
    await dialog.waitFor({ state: 'hidden' });

    await page.goto(`${base}/iframe.html?id=components-command--in-a-popover&viewMode=story`);
    const trigger = page.getByRole('button', { name: /Adam Miller/ });
    await trigger.waitFor();
    await trigger.click();
    await page.getByRole('combobox', { name: 'People' }).fill('mira');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: /Mira Bloom/ }).waitFor();
    await settles(() => page.getByRole('combobox', { name: 'People' }).isVisible(), false, 'picking a person closes the popover');
  },
  'slider: each thumb is a named role=slider; arrows, Page Up/Down, Home and End move it; a click or drag on the track moves the nearest thumb; range thumbs cannot cross; disabled ignores input; block marks and the scrubber; a form gets the value': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-slider--default&viewMode=story`);
    const stagger = page.getByRole('slider', { name: 'Stagger' });
    await stagger.waitFor();
    await settles(() => stagger.evaluate((el) => [el.getAttribute('aria-valuenow'), el.getAttribute('aria-valuemin'), el.getAttribute('aria-valuemax'), el.getAttribute('aria-valuetext'), el.getAttribute('aria-orientation')]), ['80', '0', '160', '80 ms', 'horizontal']);
    await page.keyboard.press('Tab');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('role')), 'slider', 'Tab reaches the thumb');
    await page.keyboard.press('ArrowRight');
    await settles(() => stagger.getAttribute('aria-valuenow'), '85', 'ArrowRight adds a step (5)');
    await page.keyboard.press('PageDown');
    await settles(() => stagger.getAttribute('aria-valuenow'), '35', 'Page Down takes ten steps');
    await page.keyboard.press('End');
    await settles(() => stagger.getAttribute('aria-valuenow'), '160', 'End goes to max');
    await page.getByText('160 ms', { exact: true }).waitFor();
    await page.keyboard.press('Home');
    await settles(() => stagger.getAttribute('aria-valuenow'), '0', 'Home goes to min');
    await settles(() => stagger.evaluate((el) => getComputedStyle(el).boxShadow.includes('4px')), true, 'a focused thumb draws the 4 px ring');
    const track = page.locator('.ds-slider__track').first();
    const box = await track.boundingBox();
    await page.mouse.click(box.x + 8 + (box.width - 16) * 0.75, box.y + box.height / 2);
    await settles(() => stagger.getAttribute('aria-valuenow'), '120', 'a click on the track moves the thumb there');
    await page.mouse.move(box.x + 8 + (box.width - 16) * 0.75, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 8 + (box.width - 16) * 0.25, box.y + box.height / 2, { steps: 5 });
    await settles(() => stagger.getAttribute('data-dragging'), '', 'the dragged thumb is marked');
    await page.mouse.up();
    await settles(() => stagger.getAttribute('aria-valuenow'), '40', 'a drag moves it');

    await page.goto(`${base}/iframe.html?id=components-slider--range&viewMode=story`);
    const low = page.getByRole('slider', { name: 'Shortest delay' });
    const high = page.getByRole('slider', { name: 'Longest delay' });
    await low.waitFor();
    await settles(() => low.getAttribute('aria-valuetext'), '40 ms');
    await settles(() => low.getAttribute('aria-valuemax'), '120', 'the low thumb stops at the high one');
    await high.focus();
    await page.keyboard.press('Home');
    await settles(() => high.getAttribute('aria-valuenow'), '40', 'the high thumb cannot pass the low one');
    await page.keyboard.press('End');
    const rbox = await page.locator('.ds-slider__track').first().boundingBox();
    await page.mouse.click(rbox.x + rbox.width - 10, rbox.y + rbox.height / 2);
    await settles(() => high.getAttribute('aria-valuenow'), '160', 'a click moves the nearer thumb');
    await page.mouse.click(rbox.x + 10, rbox.y + rbox.height / 2);
    await settles(() => low.getAttribute('aria-valuenow'), '0');

    await page.goto(`${base}/iframe.html?id=components-slider--vertical&viewMode=story`);
    const bass = page.getByRole('slider', { name: 'Bass' });
    await bass.waitFor();
    await settles(() => bass.getAttribute('aria-orientation'), 'vertical');
    await bass.focus();
    await page.keyboard.press('ArrowUp');
    await settles(() => bass.getAttribute('aria-valuenow'), '46', 'ArrowUp raises a vertical slider');

    await page.goto(`${base}/iframe.html?id=components-slider--disabled&viewMode=story`);
    const locked = page.getByRole('slider', { name: 'Locked volume' });
    await locked.waitFor();
    await settles(() => locked.getAttribute('aria-disabled'), 'true');
    await settles(() => locked.getAttribute('tabindex'), null, 'a disabled thumb is not a Tab stop');
    const dbox = await page.locator('.ds-slider__track').first().boundingBox();
    await page.mouse.click(dbox.x + 10, dbox.y + dbox.height / 2);
    await settles(() => locked.getAttribute('aria-valuenow'), '50', 'clicks do nothing');

    await page.goto(`${base}/iframe.html?id=components-slider--scrubber&viewMode=story`);
    const brightness = page.getByRole('slider', { name: 'Brightness' });
    await brightness.waitFor();
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    await page.getByText('51%', { exact: true }).waitFor();
    // The ring fades in over 200 ms.
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.ds-slider--scrubber .ds-slider__track')).boxShadow.includes(' 3px'), null, { timeout: 2000 });

    await page.goto(`${base}/iframe.html?id=components-slider--effort-slider&viewMode=story`);
    const effort = page.getByRole('slider', { name: 'Effort' });
    await effort.waitFor();
    await settles(() => page.locator('.ds-slider__mark').count(), 6, 'block marks: a dot per step');
    await settles(() => page.locator('.ds-slider__mark--emphasis').count(), 1, 'the recommended step is a bar');
    await settles(() => effort.evaluate((el) => [el.offsetWidth, el.offsetHeight]), [20, 24], 'block thumbs are 20 × 24');
    await effort.focus();
    await page.keyboard.press('ArrowLeft');
    await settles(() => effort.getAttribute('aria-valuetext'), 'Medium (recommended)');

    await page.goto(`${base}/iframe.html?id=components-slider--in-a-form&viewMode=story`);
    await page.getByRole('slider', { name: 'Minimum budget' }).waitFor();
    await page.getByRole('button', { name: 'Submit' }).click();
    await page.getByText('budget=200&budget=800', { exact: true }).waitFor();
  },
  'calendar: a named grid with one Tab stop; arrows, Home/End and Page Up/Down move focus across months; Enter picks; a range takes two clicks; disabled days cannot be picked; dropdowns change the month': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-calendar--single&viewMode=story`);
    const grid = page.getByRole('grid', { name: 'March 2026' });
    await grid.waitFor();
    await settles(() => grid.locator('button[tabindex="0"]').count(), 1, 'one Tab stop');
    await settles(() => grid.locator('button[tabindex="0"]').textContent(), '27', 'on the selected day');
    const selected = page.getByRole('button', { name: 'Friday, March 27, 2026' });
    await settles(() => selected.getAttribute('aria-pressed'), 'true');
    await settles(() => page.getByRole('button', { name: 'Tuesday, March 17, 2026' }).getAttribute('aria-current'), 'date', 'today is marked');
    await page.getByRole('button', { name: 'Next month' }).focus();
    await page.keyboard.press('Tab');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Friday, March 27, 2026', 'Tab enters the grid on the selected day');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Saturday, April 4, 2026', 'arrows cross into the next month');
    await page.getByRole('grid', { name: 'April 2026' }).waitFor();
    await page.keyboard.press('Home');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Sunday, March 29, 2026', 'Home goes to the start of the week');
    await page.keyboard.press('PageDown');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Wednesday, April 29, 2026', 'Page Down moves a month');
    await page.keyboard.press('Shift+PageUp');
    await settles(() => page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Tuesday, April 29, 2025', 'Shift+Page Up moves a year');
    await page.keyboard.press('Enter');
    await page.getByText('Selected: Apr 29, 2025').waitFor();
    await settles(() => page.getByRole('button', { name: 'Tuesday, April 29, 2025' }).getAttribute('aria-pressed'), 'true', 'Enter picks the day');

    await page.goto(`${base}/iframe.html?id=components-calendar--range&viewMode=story`);
    await page.getByRole('grid', { name: 'March 2026' }).waitFor();
    await settles(() => page.getByRole('grid').count(), 2, 'two months');
    await page.getByRole('button', { name: 'Monday, March 2, 2026' }).click();
    await page.getByText('Mar 2, 2026 – …').waitFor();
    await page.getByRole('button', { name: 'Friday, March 6, 2026' }).click();
    await page.getByText('Mar 2, 2026 – Mar 6, 2026').waitFor();
    const band = await page.getByRole('grid', { name: 'March 2026' }).locator('.ds-calendar__cell--range-middle:not(:has([data-outside]))').count();
    assert.equal(band, 3, 'the days between are the range');
    await page.getByRole('button', { name: 'Previous month' }).click();
    await page.getByRole('grid', { name: 'February 2026' }).waitFor();

    await page.goto(`${base}/iframe.html?id=components-calendar--disabled-days&viewMode=story`);
    await page.getByRole('grid', { name: 'March 2026' }).waitFor();
    await settles(() => page.getByRole('button', { name: 'Monday, March 16, 2026' }).isDisabled(), true, 'days before min are disabled');
    await settles(() => page.getByRole('button', { name: 'Saturday, March 21, 2026' }).isDisabled(), true, 'and weekends');
    await settles(() => page.getByRole('button', { name: 'Previous month' }).isDisabled(), true, 'no going back before min');

    await page.goto(`${base}/iframe.html?id=components-calendar--month-and-year-selector&viewMode=story`);
    await page.getByRole('combobox', { name: 'Month' }).waitFor();
    await page.getByRole('combobox', { name: 'Month' }).selectOption('6');
    await page.getByRole('combobox', { name: 'Year' }).selectOption('2028');
    await page.getByRole('grid', { name: 'July 2028' }).waitFor();
  },
  'command dialog: opened again right after Escape, it stays open with the search field focused': async (page, base) => {
    let lost = 0;
    for (let i = 0; i < 5; i++) {
      await page.goto(`${base}/iframe.html?id=components-command--dialog&viewMode=story`);
      const open = page.getByRole('button', { name: /Search workspace/ });
      await open.click();
      await page.waitForFunction(() => document.querySelector('dialog')?.open);
      // Escape (requestClose) and a reopen before the close event arrives.
      await page.evaluate(async () => {
        document.querySelector('dialog').requestClose();
        await new Promise((resolve) => queueMicrotask(resolve));
        document.querySelector('#storybook-root button').click();
      });
      await page.evaluate(() => new Promise((resolve) => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(resolve)), 100)));
      const ok = await page.evaluate(() => {
        const dialog = document.querySelector('dialog');
        return dialog.open && document.activeElement?.getAttribute('role') === 'combobox';
      });
      if (!ok) lost++;
    }
    assert.equal(lost, 0, 'every reopen stays open');
  },
  'alert dialog: opens modal and named, focus on Cancel; the backdrop does not close it; Escape and Cancel close it and focus returns; the action runs': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-alert-dialog--demos&viewMode=story`);
    const trigger = page.getByRole('button', { name: 'Delete account' });
    await trigger.waitFor();
    assert.equal(await trigger.getAttribute('aria-haspopup'), 'dialog');
    await trigger.click();
    const dialog = page.getByRole('alertdialog', { name: 'Delete your account?' });
    await dialog.waitFor();
    assert.equal(await dialog.evaluate((el) => el.matches(':modal')), true, 'a modal dialog');
    assert.match(await dialog.evaluate((el) => document.getElementById(el.getAttribute('aria-describedby')).textContent), /permanently deletes/, 'the description describes it');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Cancel', 'focus starts on the safe answer');
    await page.mouse.click(5, 5);
    assert.equal(await dialog.isVisible(), true, 'a click on the backdrop does not close it');
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflow), 'hidden', 'the page does not scroll');
    await page.keyboard.press('Escape');
    assert.equal(await dialog.isVisible(), false, 'Escape closes it');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Delete account', 'focus returns to the trigger');
    await page.getByRole('button', { name: 'Small', exact: true }).click();
    const small = page.getByRole('alertdialog', { name: 'Allow notifications?' });
    await small.waitFor();
    const widths = await small.locator('.ds-alert-dialog__footer button').evaluateAll((els) => els.map((el) => el.offsetWidth));
    assert.equal(widths[0], widths[1], 'sm buttons share the width');
    await small.getByRole('button', { name: "Don't allow" }).click();
    assert.equal(await small.isVisible(), false, 'Cancel closes it');
    await page.getByRole('button', { name: 'Media', exact: true }).click();
    await page.getByRole('alertdialog', { name: 'Share your location?' }).getByRole('button', { name: 'Share location' }).click();
    await settles(() => page.getByRole('status').textContent(), 'Location shared', 'the action runs and closes it');
    await settles(() => page.getByRole('alertdialog').count(), 0);
  },
  'collapsible: the trigger is a button with aria-expanded and aria-controls; click, Enter and Space toggle the hidden content; asChild buttons work the same; disabled does nothing': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-collapsible--default&viewMode=story`);
    const trigger = page.getByRole('button', { name: 'Hide replies' });
    await trigger.waitFor();
    const contentId = await trigger.getAttribute('aria-controls');
    const content = page.locator(`[id="${contentId}"]`);
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    assert.equal(await content.isVisible(), true, 'open shows the content');
    await trigger.click();
    const show = page.getByRole('button', { name: 'Show replies' });
    assert.equal(await show.getAttribute('aria-expanded'), 'false');
    await content.waitFor({ state: 'hidden' });
    assert.deepEqual(await content.evaluate((el) => [el.getBoundingClientRect().height, getComputedStyle(el).visibility]), [0, 'hidden'], 'closed collapses the content to 0 px, then hides it');
    assert.equal(await page.locator('.ds-collapsible').first().evaluate((el) => el.getBoundingClientRect().height), 20, 'and the gap closes with it (Figma State=Closed is 20 px)');
    await show.focus();
    await page.keyboard.press('Enter');
    const heights = [];
    for (let i = 0; i < 4; i++) {
      heights.push(await content.evaluate((el) => el.getBoundingClientRect().height));
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(250);
    assert.equal(await content.isVisible(), true, 'Enter opens it');
    const full = await content.evaluate((el) => el.getBoundingClientRect().height);
    assert.ok(heights.some((h) => h > 0 && h < full), `the content grows to ${full} px instead of jumping (${heights.join(', ')})`);
    await page.keyboard.press('Space');
    await content.waitFor({ state: 'hidden' });
    const gap = await page.evaluate(() => {
      const root = document.querySelector('.ds-collapsible');
      return getComputedStyle(root).rowGap;
    });
    assert.equal(gap, '16px', 'the content sits 16 px below the trigger');

    await page.goto(`${base}/iframe.html?id=components-collapsible--flight-details&viewMode=story`);
    const details = page.getByRole('button', { name: 'Hide details' });
    await details.waitFor();
    await details.click();
    await page.getByRole('button', { name: 'Show details', expanded: false }).waitFor();
    // an asChild Button toggles the content
    await page.getByText('Layover in Frankfurt · 1h 45m').waitFor({ state: 'hidden' });

    await page.goto(`${base}/iframe.html?id=components-collapsible--disabled&viewMode=story`);
    const disabled = page.getByRole('button', { name: 'Show replies' });
    await disabled.waitFor();
    assert.equal(await disabled.isDisabled(), true);
    await disabled.click({ force: true });
    assert.equal(await disabled.getAttribute('aria-expanded'), 'false', 'disabled does not open');
  },
  'alert dialog: opened again right after Escape, it stays open with focus inside': async (page, base) => {
    for (const name of ['alert-dialog']) {
      assert.equal(await reopenAfterEscape(page, `${base}/iframe.html?id=components-${name}--playground&viewMode=story`), 0, name);
    }
  },
  'alert dialog: Escape and Enter on the trigger pressed back to back (CDP key events) leave it open with focus inside': async (page, base) => {
    assert.equal(await reopenAfterEscapeKeys(page, `${base}/iframe.html?id=components-alert-dialog--playground&viewMode=story`), 0);
  },
  'aspect ratio: keeps the ratio at any width; the picture fills it, cropped from the middle; rounded is 12 px': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-aspect-ratio--ratios&viewMode=story`);
    await page.locator('.ds-aspect-ratio').first().waitFor();
    const boxes = await page.locator('.ds-aspect-ratio').evaluateAll((els) => els.map((el) => Math.round((el.offsetHeight / el.offsetWidth) * 1000) / 1000));
    const expected = [1, 3 / 4, 2 / 3, 9 / 16, 9 / 21, 3 / 2, 4 / 3, 16 / 9];
    boxes.forEach((r, i) => assert.ok(Math.abs(r - expected[i]) < 0.01, `ratio ${i}: ${r} ≠ ${expected[i]}`));
    assert.deepEqual(await page.locator('.ds-aspect-ratio img').first().evaluate((el) => { const cs = getComputedStyle(el); return [cs.objectFit, el.offsetWidth, el.offsetHeight]; }), ['cover', 120, 120], 'the picture fills the box, cropped');
    await page.goto(`${base}/iframe.html?id=components-aspect-ratio--demo&viewMode=story`);
    const demo = page.locator('.ds-aspect-ratio');
    await demo.waitFor();
    assert.deepEqual(await demo.evaluate((el) => [el.offsetWidth, el.offsetHeight, getComputedStyle(el).borderTopLeftRadius]), [320, 180, '12px']);
  },
  'marker: separator centres the text between equal rules; border sits 8 px under; loading spins (not with reduced motion); links stay reachable': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-marker--variants&viewMode=story`);
    const separator = page.locator('.ds-marker--separator');
    await separator.waitFor();
    const rules = await separator.evaluate((el) => ['::before', '::after'].map((p) => parseFloat(getComputedStyle(el, p).width)));
    assert.ok(Math.abs(rules[0] - rules[1]) < 0.5 && rules[0] > 100, `equal rules either side (${rules})`);
    const border = await page.locator('.ds-marker--border').evaluate((el) => ({ pad: getComputedStyle(el).paddingBottom, h: el.offsetHeight }));
    assert.deepEqual(border, { pad: '8px', h: 28 });
    await page.goto(`${base}/iframe.html?id=components-marker--loading&viewMode=story`);
    const spin = page.locator('.ds-marker__icon--spin svg');
    await spin.waitFor();
    assert.notEqual(await spin.evaluate((el) => getComputedStyle(el).animationName), 'none', 'the spinner turns');
    assert.equal(await page.locator('[aria-current="step"]').textContent(), 'Comparing guest reviews…');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await spin.evaluate((el) => getComputedStyle(el).animationName), 'none', 'reduced motion stops it');
    await page.emulateMedia({ reducedMotion: null });
    await page.goto(`${base}/iframe.html?id=components-marker--chat&viewMode=story`);
    const link = page.getByRole('link', { name: 'View receipt' });
    await link.waitFor();
    await link.focus();
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'View receipt', 'the receipt link takes focus');
  },
  'input otp with a g-flag RegExp pattern: a whole code typed at once fills every slot': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-input-otp--custom-pattern&viewMode=story`);
    const input = page.getByRole('textbox', { name: 'Ticket code' });
    await input.waitFor();
    await input.fill('123456');
    await settles(() => input.inputValue(), '123456', 'no digit is skipped');
    await settles(() => page.locator('.ds-input-otp__slot').allTextContents(), ['1', '2', '3', '4', '5', '6'], 'every slot is filled');
    await page.goto(`${base}/iframe.html?id=components-input-otp--custom-pattern&viewMode=story`);
    await input.waitFor();
    await input.focus();
    await page.keyboard.type('98a7');
    await settles(() => input.inputValue(), '987', 'typed one by one too, and letters are still dropped');
  },
  'input otp: one named one-time-code input; typing fills the slots and moves the active slot; letters are dropped; Backspace clears; paste fills; a Field error makes it invalid': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-input-otp--digits-only&viewMode=story`);
    const input = page.getByRole('textbox', { name: 'Verification code' });
    await input.waitFor();
    assert.deepEqual(await input.evaluate((el) => [el.autocomplete, el.inputMode]), ['one-time-code', 'numeric']);
    const slots = page.locator('.ds-input-otp__slot');
    const continueButton = page.getByRole('button', { name: 'Continue' });
    assert.equal(await continueButton.isDisabled(), true);
    await page.keyboard.press('Tab');
    await settles(() => page.locator('.ds-input-otp__slot--active').getAttribute('data-index'), '0', 'focus makes the first slot active');
    await settles(() => page.locator('.ds-input-otp__caret').count(), 1, 'with a caret');
    await page.keyboard.type('12a3');
    await settles(() => slots.allTextContents(), ['1', '2', '3', '', '', ''], 'letters are dropped');
    await settles(() => page.locator('.ds-input-otp__slot--active').getAttribute('data-index'), '3', 'the next slot is active');
    await page.keyboard.press('Backspace');
    await settles(() => slots.allTextContents(), ['1', '2', '', '', '', ''], 'Backspace clears the last character');
    await page.keyboard.type('3456');
    assert.equal(await input.inputValue(), '123456');
    await settles(() => continueButton.isDisabled(), false, 'a full code enables Continue');
    await page.keyboard.type('7');
    assert.equal(await input.inputValue(), '123456', 'no seventh character');
    await page.keyboard.press('Tab');
    await settles(() => page.locator('.ds-input-otp__slot--active').count(), 0, 'no active slot without focus');

    await page.goto(`${base}/iframe.html?id=components-input-otp--separator&viewMode=story`);
    const code = page.getByRole('textbox', { name: 'Verification code' });
    await code.waitFor();
    assert.equal(await page.locator('.ds-input-otp__group').count(), 2, 'two groups');
    assert.equal(await page.locator('.ds-input-otp__separator').count(), 1, 'with one separator');
    await code.focus();
    // insertText delivers the whole string at once, as a paste does.
    await page.keyboard.insertText('98 76-54');
    assert.equal(await code.inputValue(), '987654', 'a pasted code keeps its digits');

    await page.goto(`${base}/iframe.html?id=components-input-otp--with-field&viewMode=story`);
    const recovery = page.getByRole('textbox', { name: 'Recovery code' });
    await recovery.waitFor();
    await recovery.focus();
    await page.keyboard.type('111111');
    await settles(() => recovery.getAttribute('aria-invalid'), 'true', 'a Field error makes it invalid');
    assert.equal(await page.locator('.ds-input-otp--invalid').count(), 1);
    assert.equal(await recovery.evaluate((el) => document.getElementById(el.getAttribute('aria-describedby').split(' ').pop()).textContent), 'That code is not right. Check the email and try again.');
  },
  'item: groups are lists of rows; link rows take hover and the focus ring, rows with their own buttons do not; label rows toggle their switch; joined groups clip into one block; sizes follow Figma': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-item--default&viewMode=story`);
    const group = page.getByRole('list', { name: 'Backups' });
    await group.waitFor();
    assert.equal(await group.getByRole('listitem').count(), 3, 'a list of three rows');
    assert.equal(await group.locator('.ds-item').first().evaluate((el) => el.tagName), 'DIV', 'a row with its own button stays a div');
    const link = group.getByRole('link', { name: /Open the audit log/ });
    const muted = await link.evaluate((el) => getComputedStyle(el).backgroundColor);
    await link.hover();
    await page.waitForTimeout(250);
    assert.notEqual(await link.evaluate((el) => getComputedStyle(el).backgroundColor), muted, 'Muted hover turns fill-2');
    await page.mouse.move(0, 0);
    await link.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    assert.match(await link.evaluate((el) => getComputedStyle(el).boxShadow), /inset/, 'focus draws the ring stroke inside');
    assert.equal(await group.locator('.ds-item__header').first().textContent(), 'Backup2 hours ago');

    await page.goto(`${base}/iframe.html?id=components-item--sizes&viewMode=story`);
    await page.locator('.ds-item').first().waitFor();
    assert.deepEqual(
      await page.locator('.ds-item').evaluateAll((els) => els.map((el) => { const cs = getComputedStyle(el); return [cs.paddingTop, cs.paddingLeft, cs.rowGap, Math.round(el.getBoundingClientRect().height)]; })),
      [['14px', '16px', '14px', 72], ['12px', '14px', '14px', 68], ['8px', '12px', '8px', 60]],
      'Size=default, sm and xs padding, gap and height',
    );

    await page.goto(`${base}/iframe.html?id=components-item--with-switch&viewMode=story`);
    const sw = page.getByRole('switch', { name: 'Error alerts' });
    await sw.waitFor();
    assert.equal(await sw.isChecked(), false);
    await page.getByText('Page me when the error rate passes 1%.').click();
    assert.equal(await sw.isChecked(), true, 'a click anywhere on the label row toggles the switch');

    await page.goto(`${base}/iframe.html?id=components-item--navigation&viewMode=story`);
    const nav = page.getByRole('navigation', { name: 'Settings' });
    await nav.waitFor();
    assert.equal(await nav.getByRole('link').count(), 4);
    assert.deepEqual(await nav.locator('ul').evaluate((el) => [getComputedStyle(el).overflow, getComputedStyle(el).borderTopLeftRadius, getComputedStyle(el).rowGap]), ['hidden', '16px', '0px'], 'one clipped block');
    assert.equal(await nav.locator('.ds-item').first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius), '0px', 'square rows inside');
  },
  'message: a group shows its avatar beside the last message only, 8 px from the bubbles and level with their bottom; end messages mirror it; header and footer sit 8 px from the bubbles; bubbles hug up to 320 px; the typing line is a status': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-message--demo&viewMode=story`);
    const messages = page.locator('.ds-message');
    await messages.first().waitFor();
    const box = (loc) => loc.boundingBox();
    const group = page.locator('.ds-message-group').first();
    assert.equal(await group.locator('.ds-avatar').count(), 1, 'one avatar per group');
    assert.equal(await messages.nth(0).locator('.ds-message__avatar .ds-avatar').count(), 0, 'not on the first message');
    const last = messages.nth(1);
    const [avatar, bubbles] = [await box(last.locator('.ds-avatar')), await box(last.locator('.ds-message__bubbles'))];
    assert.ok(Math.abs(avatar.x + avatar.width + 8 - bubbles.x) < 1, 'the avatar sits 8 px before the bubbles');
    assert.ok(Math.abs(avatar.y + avatar.height - (bubbles.y + bubbles.height)) < 1, 'level with their bottom');
    const first = messages.nth(0);
    const [header, firstBubbles] = [await box(first.locator('.ds-message__header')), await box(first.locator('.ds-message__bubbles'))];
    assert.ok(Math.abs(header.y + header.height + 8 - firstBubbles.y) < 1, 'the header keeps 8 px from the bubbles');
    assert.ok(Math.abs(avatar.x - firstBubbles.x + 40) < 1, 'an earlier message keeps the avatar column');
    const footer = await box(last.locator('.ds-message__footer'));
    assert.ok(Math.abs(bubbles.y + bubbles.height + 8 - footer.y) < 1, 'the footer keeps 8 px from the bubbles');
    assert.ok(bubbles.width <= 320.5, 'bubbles hug up to 320 px');
    const mine = messages.nth(2);
    const [mineAvatar, mineBubbles, row] = [await box(mine.locator('.ds-avatar')), await box(mine.locator('.ds-message__bubbles')), await box(mine)];
    assert.ok(Math.abs(mineAvatar.x + mineAvatar.width - (row.x + row.width)) < 1, 'an end message puts the avatar at the end');
    assert.ok(Math.abs(mineBubbles.x + mineBubbles.width + 8 - mineAvatar.x) < 1, '8 px after its bubbles');
    assert.equal(await page.getByRole('status').textContent(), 'Olivia is typing…');
  },
  'usage-bar: a named group whose segments share the bar by value and are read by their labels; hovering or focusing a focusable segment highlights it (and the readout names it); a segment tooltip shows on hover and keyboard focus; the axis spreads its ticks evenly': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-usage-bar--variants-and-an-axis&viewMode=story`);
    const bar = page.getByRole('group', { name: 'Database storage' });
    await bar.waitFor();
    const segments = bar.getByRole('img');
    assert.equal(await segments.count(), 5);
    const widths = await segments.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
    const total = widths.reduce((a, b) => a + b, 0);
    [18, 7, 9, 11, 5].forEach((gb, i) => assert.ok(Math.abs(widths[i] / total - gb / 50) < 0.005, `segment ${i} takes its share`));
    const tables = bar.getByRole('img', { name: 'Tables, 18 GB' });
    const tint = () => tables.evaluate((el) => getComputedStyle(el, '::after').content);
    assert.equal(await tint(), 'none');
    await tables.hover();
    assert.notEqual(await tint(), 'none', 'hover draws the active overlay');
    await page.getByText('Tables · 18 GB').waitFor();
    await page.mouse.move(0, 0);
    await page.getByText('Hover a segment').waitFor();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Tables, 18 GB');
    await page.getByText('Tables · 18 GB').waitFor();
    await page.keyboard.press('Tab');
    await page.getByText('Indexes · 7 GB').waitFor();
    const ticks = await bar.locator('.ds-usage-bar-tick').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left));
    const gaps = ticks.slice(1).map((x, i) => x - ticks[i]);
    assert.ok(gaps.every((g) => Math.abs(g - gaps[0]) < 0.5), 'ticks are evenly spaced');

    await page.goto(`${base}/iframe.html?id=components-usage-bar--with-tooltips&viewMode=story`);
    const phone = page.getByRole('group', { name: 'Phone storage' });
    await phone.waitFor();
    const photosTip = page.getByRole('tooltip', { name: 'Photos · 42 GB' });
    await photosTip.waitFor();
    await page.keyboard.press('Escape');
    await photosTip.waitFor({ state: 'hidden' });
    await phone.getByRole('img', { name: 'Apps, 31 GB' }).hover();
    await page.getByRole('tooltip', { name: 'Apps · 31 GB' }).waitFor();
    await page.mouse.move(0, 0);
    await page.getByRole('tooltip', { name: 'Apps · 31 GB' }).waitFor({ state: 'hidden' });
    await page.keyboard.press('Tab');
    await page.getByRole('tooltip', { name: 'Photos · 42 GB' }).waitFor();
    assert.ok((await phone.getByRole('img', { name: 'Photos, 42 GB' }).getAttribute('aria-describedby'))?.length, 'the tooltip describes its segment');
  },
  'stepper: a named ordered list; the current step is aria-current="step"; done and failed steps say so; Next and Back move the current step': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-stepper--in-a-form&viewMode=story`);
    const stepper = page.getByRole('list', { name: 'Create a workspace' });
    await stepper.waitFor();
    assert.equal(await stepper.evaluate((el) => el.localName), 'ol');
    const steps = stepper.getByRole('listitem');
    assert.equal(await steps.count(), 4);
    const current = () => stepper.locator('[aria-current="step"] .ds-stepper__label').textContent();
    assert.equal(await current(), 'Account');
    assert.equal(await page.getByRole('button', { name: 'Back' }).isDisabled(), true, 'Back is off on the first step');
    await page.getByRole('button', { name: 'Next' }).click();
    await settles(current, 'Workspace', 'Next moves the current step');
    assert.match(await steps.first().textContent(), /Account.*, completed/, 'a done step says so');
    assert.equal(await steps.first().locator('.ds-stepper__indicator').getAttribute('aria-hidden'), 'true', 'the check is only a picture');
    await page.getByRole('button', { name: 'Back' }).click();
    await settles(current, 'Account', 'Back moves it back');
    await page.goto(`${base}/iframe.html?id=components-stepper--with-error&viewMode=story`);
    const failed = page.getByRole('list', { name: 'Import' }).getByRole('listitem').nth(1);
    await failed.waitFor();
    assert.match(await failed.textContent(), /Check columns.*2 columns have no name.*, error/, 'a failed step says so');
    assert.equal(await page.getByRole('list', { name: 'Import' }).getByRole('listitem').nth(2).locator('.ds-stepper__indicator').textContent(), '3', 'steps are numbered by their place');
  },
  'select: keyboard opens, moves, selects and keeps focus': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--playground');
    await press('Tab');
    assert.deepEqual(await state(), { expanded: 'false', active: null, value: 'Select a user', focused: true });
    await press('ArrowDown');
    assert.equal(await listbox.isVisible(), true);
    assert.equal((await state()).active, 'Alex Jhonson');
    await press('ArrowDown');
    assert.equal((await state()).active, 'Simon Alt');
    await press('End');
    assert.equal((await state()).active, 'Lily Chen');
    await press('ArrowDown');
    assert.equal((await state()).active, 'Lily Chen', 'ArrowDown stops at the last option');
    await press('Home');
    await press('ArrowDown');
    await press('Enter');
    assert.deepEqual(await state(), { expanded: 'false', active: null, value: 'Simon Alt', focused: true });
    assert.equal(await listbox.isVisible(), false);
    await press('Space');
    assert.equal((await state()).active, 'Simon Alt', 'reopening starts at the selected option');
    assert.equal(await page.locator('[role="option"][aria-selected="true"]').textContent(), 'Simon Alt');
  },
  'select: type-ahead, Escape and Tab': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--playground');
    await press('Tab');
    await type('e');
    assert.equal((await state()).active, 'Emma Thompson');
    await press('Escape');
    assert.deepEqual(await state(), { expanded: 'false', active: null, value: 'Select a user', focused: true });
    await type('ky', { delay: 50 });
    assert.equal((await state()).active, 'Kate Roberts', 'characters typed quickly form one search');
    await press('Tab');
    assert.equal((await state()).value, 'Kate Roberts', 'Tab selects the highlighted option');
    assert.equal((await state()).focused, false);
    assert.equal(await listbox.isVisible(), false);
  },
  'select: mouse opens without highlight, picks an option, label focuses': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--playground');
    await combobox.click();
    await tick();
    assert.deepEqual(await state(), { expanded: 'true', active: null, value: 'Select a user', focused: true });
    await page.locator('[role="option"]', { hasText: 'Ryan Parker' }).click();
    await tick();
    assert.deepEqual(await state(), { expanded: 'false', active: null, value: 'Ryan Parker', focused: true });
    await page.locator('body').click({ position: { x: 600, y: 5 } });
    await tick();
    await page.locator('.ds-field__label').click();
    await tick();
    assert.equal((await state()).focused, true);
  },
  'select: disabled options are skipped and cannot be picked; groups and caption from Playground controls': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--playground', 'disabledItem:!true;groups:!true;menuCaption:Pick+the+owner');
    await press('Tab');
    await press('ArrowDown');
    await press('ArrowDown');
    await press('ArrowDown');
    assert.equal((await state()).active, 'Emma Thompson');
    await press('ArrowDown');
    assert.equal((await state()).active, 'Kate Roberts', 'skips the disabled Michael Davis');
    await page.locator('[role="option"]', { hasText: 'Michael Davis' }).click({ force: true });
    await tick();
    assert.equal((await state()).expanded, 'true');
    assert.equal((await state()).value, 'Select a user');
    const groups = page.locator('[role="group"]');
    assert.equal(await groups.count(), 2);
    assert.equal(await page.locator(`[id="${await groups.first().getAttribute('aria-labelledby')}"]`).textContent(), 'Design3');
    assert.equal(await page.locator(`[id="${await listbox.getAttribute('aria-describedby')}"]`).textContent(), 'Pick the owner');
  },
  'select: MenuItem story follows the Figma item properties': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--menu-item', 'type:Default+Large;selectType:Checkbox;active:!true;state:Disabled');
    const item = page.locator('[role="option"]').nth(1);
    assert.equal(await item.getAttribute('aria-selected'), 'true');
    assert.equal(await item.getAttribute('aria-disabled'), 'true');
    assert.equal(await item.locator('.ds-select__description').textContent(), 'The quick brown fox jumps over a lazy dog.');
    assert.equal(await item.locator('.ds-checkbox .ds-checkbox__input:checked').count(), 1, 'the selected option draws a checked Checkbox');
  },
  'select indicators: a click on the Checkbox or the Radio picks the option, and focus stays on the select': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--playground', 'multiple:!true;indicator:checkbox');
    await combobox.click();
    await tick();
    const simon = page.getByRole('option', { name: 'Simon Alt' });
    await simon.locator('.ds-checkbox').click({ force: true }); // at the box's place; the box lets the click through to the option
    await tick();
    assert.equal(await simon.getAttribute('aria-selected'), 'true');
    assert.equal(await simon.locator('.ds-checkbox__input').isChecked(), true);
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('role')), 'combobox', 'the box never takes focus');
    await simon.locator('.ds-checkbox').click({ force: true });
    await tick();
    assert.equal(await simon.getAttribute('aria-selected'), 'false');
    assert.equal(await simon.locator('.ds-checkbox__input').isChecked(), false);
    await open('components-select--playground', 'indicator:radio');
    await combobox.click();
    await tick();
    await page.getByRole('option', { name: 'Emma Thompson' }).locator('.ds-radio').click({ force: true });
    await tick();
    assert.equal((await state()).value, 'Emma Thompson');
    await combobox.click();
    await tick();
    assert.equal(await page.getByRole('option', { name: 'Emma Thompson' }).locator('.ds-radio__input').isChecked(), true);
  },
  'select: disabled select is not focusable and does not open': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--playground', 'disabled:!true');
    assert.equal(await combobox.getAttribute('tabindex'), null);
    assert.equal(await combobox.getAttribute('aria-disabled'), 'true');
    await combobox.click({ force: true });
    await tick();
    assert.equal((await state()).expanded, 'false');
  },
  'select multiple: options toggle, menu stays open, trigger lists labels': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--playground', 'multiple:!true');
    await press('Tab');
    await press('ArrowDown');
    assert.equal(await listbox.getAttribute('aria-multiselectable'), 'true');
    await press('Enter');
    await press('ArrowDown');
    await press('ArrowDown');
    await press(' ');
    assert.equal((await state()).expanded, 'true', 'the menu stays open while picking');
    assert.equal((await state()).value, 'Alex Jhonson, Emma Thompson');
    await page.getByRole('option', { name: 'Simon Alt' }).click();
    await tick();
    assert.equal((await state()).value, 'Alex Jhonson, Simon Alt, Emma Thompson', 'labels follow the option order');
    await press('Home');
    await press('Enter');
    assert.equal((await state()).value, 'Simon Alt, Emma Thompson', 'picking a selected option removes it');
    assert.deepEqual(await page.locator('[role="option"][aria-selected="true"]').allTextContents(), ['Simon Alt', 'Emma Thompson']);
    await press('Tab');
    assert.equal(await listbox.isVisible(), false);
    assert.equal((await state()).value, 'Simon Alt, Emma Thompson', 'Tab closes without changing the selection');
  },
  'select menu item types: boxes, flags, large options and a caption that describes the menu': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--menu-item-types');
    const menus = page.getByRole('listbox');
    assert.equal(await menus.count(), 4);
    const [checkbox, radio, country, large] = [0, 1, 2, 3].map((i) => menus.nth(i));
    assert.equal(await checkbox.locator('.ds-checkbox').count(), 7, 'every option shows a Checkbox');
    assert.deepEqual(await checkbox.locator('[aria-selected="true"]').allTextContents(), ['Simon Alt', 'Emma Thompson']);
    assert.equal(await checkbox.locator('.ds-checkbox__input:checked').count(), 2, 'the Checkbox follows the selection');
    assert.equal(await radio.locator('.ds-radio').count(), 7);
    assert.equal(await radio.locator('.ds-radio__input:checked').count(), await radio.locator('[aria-selected="true"]').count(), 'the Radio follows the selection');
    // The boxes are pictures: inert, out of the tab order, unnamed, inside an aria-hidden slot.
    for (const input of await page.locator('[role="listbox"] :is(.ds-checkbox__input, .ds-radio__input)').all()) {
      assert.deepEqual(await input.evaluate((el) => [el.inert, el.tabIndex, el.name, !!el.closest('[aria-hidden="true"]')]), [true, -1, '', true]);
    }
    assert.equal(await country.locator('.ds-select__media svg').count(), 3);
    // Large options read as label + description; the caption is the listbox description, not an option.
    assert.equal(await large.getByRole('option').count(), 3);
    assert.equal(await large.getByRole('option', { name: 'Team Up to 20 people Popular' }).getAttribute('aria-selected'), 'true');
    const describedBy = await large.getAttribute('aria-describedby');
    assert.equal(await page.locator(`[id="${describedBy}"]`).textContent(), 'Billed yearly. You can change the plan at any time.');
  },
  'select tags: badges show the values; × and Backspace remove them without nested buttons': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--playground', 'multiple:!true;tags:!true');
    const tags = () => page.locator('.ds-select__tags .ds-badge__label').allTextContents();
    await press('Tab');
    await press('ArrowDown');
    await press('Enter');
    await press('ArrowDown');
    await press('Enter');
    await press('ArrowDown');
    await press('Enter');
    await press('Escape');
    assert.deepEqual(await tags(), ['Alex Jhonson', 'Simon Alt', 'Emma Thompson']);
    assert.equal(await combobox.locator('button, [tabindex]').count(), 0, 'no focusable element inside the combobox');
    // × removes that value and leaves the menu closed and the focus on the combobox.
    await page.locator('.ds-select__tags .ds-badge', { hasText: 'Simon Alt' }).locator('.ds-badge__remove').click();
    await tick();
    assert.deepEqual(await tags(), ['Alex Jhonson', 'Emma Thompson']);
    assert.equal(await combobox.getAttribute('aria-expanded'), 'false', '× does not open the menu');
    assert.equal(await page.locator('.ds-select__status').textContent(), 'Simon Alt removed', 'the removal is announced');
    // Backspace removes the last value, open or closed.
    await combobox.focus();
    await press('Backspace');
    assert.deepEqual(await tags(), ['Alex Jhonson']);
    await press('ArrowDown');
    await press('Backspace');
    assert.equal(await page.locator('.ds-select__tags').count(), 0);
    assert.equal((await state()).value, 'Select a user', 'the placeholder returns');
    // tagsOverflow="count": one row, the rest in "+N", named for screen readers; removing makes room.
    await open('components-select--tags');
    const counted = page.locator('.ds-select').nth(2);
    const more = counted.locator('.ds-select__more');
    // The fit is re-measured when the web font arrives, so wait for it and read the tags and the counter together.
    await page.evaluate(() => document.fonts.ready);
    const { visible, counter, hiddenText } = await counted.evaluate((el) => ({
      visible: [...el.querySelectorAll('.ds-select__tags > .ds-badge:not(.ds-select__more) .ds-badge__label')].map((l) => l.textContent),
      counter: el.querySelector('.ds-select__more [aria-hidden]')?.textContent,
      hiddenText: el.querySelector('.ds-select__more .ds-select__hidden')?.textContent,
    }));
    assert.ok(visible.length >= 1 && visible.length < 5, `some tags fit (${visible.length})`);
    assert.equal(counter, `+${5 - visible.length}`);
    const names = ['Alex Jhonson', 'Simon Alt', 'Emma Thompson', 'Michael Davis', 'Kate Roberts'];
    assert.equal(hiddenText, `and ${5 - visible.length} more: ${names.slice(visible.length).join(', ')}`);
    // One row, and the counter ends inside the row's padding box (nothing clipped).
    const row = await counted.locator('.ds-select__tags').evaluate((el) => {
      const r = el.getBoundingClientRect(), m = el.querySelector('.ds-select__more').getBoundingClientRect();
      return [r.height, m.right <= r.right - parseFloat(getComputedStyle(el).paddingRight) + 0.5];
    });
    assert.deepEqual(row, [20, true], 'one row, nothing clipped');
    await counted.locator('.ds-select__tags .ds-badge__remove').first().click();
    await tick();
    assert.equal(await counted.locator('.ds-select__tags > .ds-badge:not(.ds-select__more)').count() + Number((await more.count()) ? (await more.locator('[aria-hidden]').textContent()).slice(1) : 0), 4, 'shown + counted = values left');
    // Disabled: no × at all.
    const disabled = page.locator('.ds-select').nth(3);
    assert.equal(await disabled.locator('.ds-badge').count(), 2);
    assert.equal(await disabled.locator('.ds-badge__remove').count(), 0, 'a disabled select has no ×');
  },
  'select avatar: the field shows the selected option\'s avatar instead of the lead icon': async (page, base) => {
    const { open, combobox, listbox, state, press, type, tick } = selectHelpers(page, base);
    await open('components-select--with-avatars');
    const owner = page.locator('.ds-select').first();
    const lead = () => owner.locator('.ds-select__main > :first-child').getAttribute('class');
    assert.equal(await lead(), 'ds-select__media');
    assert.equal(await owner.locator('.ds-select__main .ds-avatar img').count(), 1, 'Simon Alt has a picture');
    await owner.getByRole('combobox').click();
    await tick();
    await owner.getByRole('option', { name: 'Kate Roberts' }).click();
    await tick();
    assert.equal(await owner.locator('.ds-select__main .ds-avatar__initials').textContent(), 'K');
    assert.equal(await owner.locator('.ds-select__value').textContent(), 'Kate Roberts');
    // Empty field: the lead icon; the menu still shows avatars.
    const empty = page.locator('.ds-select').nth(1);
    assert.equal(await empty.locator('.ds-select__main > :first-child').getAttribute('class'), 'ds-select__icon');
    await empty.getByRole('combobox').click();
    await tick();
    assert.equal(await empty.locator('[role="option"] .ds-avatar').count(), 7);
    // A multiple select keeps its lead icon.
    await open('components-select--playground', 'multiple:!true;itemType:Avatar');
    await press('Tab');
    await press('ArrowDown');
    await press('Enter');
    assert.equal(await page.locator('.ds-select__main > :first-child').first().getAttribute('class'), 'ds-select__icon');
  },

  'agent tree: the header counts agents, who runs, needs you and failed, and the total cost; a card shows its branch cost; a branch folds to one line with what it hides and opens again; a failed sub-agent opens its branch and Retry runs it again': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-tree--playground&viewMode=story`);
    const tree = page.getByRole('region', { name: 'Agents' });
    await tree.waitFor();
    const counts = () => tree.locator('.ds-agent-tree__counts').evaluate((el) => [...el.children].map((c) => c.textContent).join(' | '));
    assert.equal(await counts(), '8 agents | 1 running | 1 failed | $2.12');
    const card = (id) => tree.locator(`[data-agent="${id}"]`);
    assert.equal(await card('orchestrator').locator('.ds-agent-tree__cost').textContent(), '$2.12');
    assert.equal(await card('coder').locator('.ds-agent-tree__cost').textContent(), '$0.56');

    // The Coder's branch is open: its Tester failed and offers Retry (the Coder failed because of it: no Retry).
    const coderToggle = card('coder').getByRole('button', { name: '2 sub-agents' });
    assert.equal(await coderToggle.getAttribute('aria-expanded'), 'true');
    const subs = page.locator(`#${await coderToggle.getAttribute('aria-controls')}`);
    assert.equal(await subs.locator('[data-agent]').count(), 2);
    assert.equal(await card('coder').getByRole('button', { name: 'Retry' }).count(), 0);

    // The Researcher's branch is folded: one line with what it hides.
    const researcherToggle = card('researcher').getByRole('button', { name: '2 sub-agents' });
    assert.equal(await researcherToggle.getAttribute('aria-expanded'), 'false');
    const more = tree.locator('[data-agent="researcher"] + .ds-agent-tree__more');
    assert.equal((await more.textContent()).trim(), '2 agents · $0.04');
    await more.click();
    await settles(() => researcherToggle.getAttribute('aria-expanded'), 'true', 'the folded line opens the branch');
    await settles(() => tree.locator('[data-agent="scout-1"]').count(), 1, 'its sub-agents show');
    await researcherToggle.click();
    await settles(() => tree.locator('[data-agent="scout-1"]').count(), 0, 'the toggle folds it again');

    // Folding the Coder hides its sub-agents; Retry runs the Tester again.
    await coderToggle.click();
    await settles(() => tree.locator('[data-agent="tester"]').count(), 0, 'the Coder folds');
    await coderToggle.click();
    await settles(() => tree.locator('[data-agent="tester"]').count(), 1, 'and opens');
    await card('tester').getByRole('button', { name: 'Retry' }).click();
    await settles(counts, '8 agents | 3 running | $2.12', 'Retry runs it again');
    assert.equal(await card('tester').locator('.ds-agent-tree__task').textContent(), 'Run the checkout tests again');
    assert.equal(await tree.locator('.ds-agent-tree__links path').count(), 1);
    assert.equal(await tree.locator('.ds-agent-tree__rail path').count(), 1);

    // Done: all done.
    await page.goto(`${base}/iframe.html?id=patterns-agent-tree--done&viewMode=story`);
    const done = page.getByRole('region', { name: 'Agents' });
    await done.waitFor();
    assert.equal(await done.locator('.ds-agent-tree__counts').evaluate((el) => [...el.children].map((c) => c.textContent).join(' | ')), '8 agents | All done | $2.31');
  },

  'agent graph: the header counts agents, tools, calls and cost; calls and answers run along their links; clicking an agent opens what it did in the last minute; arrow keys move between agents and Escape closes; alerts replace the counts': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-graph--playground&viewMode=story`);
    const graph = page.getByRole('region', { name: 'Agent graph' });
    await graph.waitFor();
    assert.equal(await graph.locator('.ds-agent-graph__counts').evaluate((el) => [...el.children].map((c) => c.textContent).join(' | ')), '5 agents | 7 tools | 34 calls/min | $0.29');
    assert.equal(await graph.locator('.ds-agent-graph__link').count(), 12);
    assert.equal(await graph.locator('.ds-agent-graph__pulse--call').count(), 3);
    assert.equal(await graph.locator('.ds-agent-graph__pulse--answer').count(), 3);
    assert.equal(await graph.locator('.ds-agent-graph__node--running').count(), 3);
    assert.deepEqual(await graph.getByRole('list', { name: 'Links' }).getByRole('listitem').first().textContent(), 'You to Orchestrator');

    // Only agents are buttons; the Coder opens its detail.
    assert.equal(await graph.locator('button.ds-agent-graph__node').count(), 5);
    const coder = graph.locator('[data-node="coder"]');
    assert.equal(await coder.getAttribute('aria-expanded'), 'false');
    await coder.click();
    await settles(() => coder.getAttribute('aria-expanded'), 'true', 'the Coder opens');
    const detail = page.locator(`#${await coder.getAttribute('aria-controls')}`);
    assert.deepEqual(await detail.locator('.ds-agent-graph__row').allTextContents(), ['GitHub3 calls', 'Stripe1 call', 'Last minute$0.08']);

    // Arrow keys move between agents; Escape closes the detail and keeps focus on the Coder.
    await coder.focus();
    await page.keyboard.press('ArrowUp');
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('data-node')), 'writer', 'ArrowUp moves to the Writer');
    await page.keyboard.press('ArrowRight');
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('data-node')), 'researcher', 'ArrowRight moves to the Researcher');
    await page.keyboard.press('Escape');
    await settles(() => coder.getAttribute('aria-expanded'), 'false', 'Escape closes the detail');
    await settles(() => page.evaluate(() => document.activeElement?.getAttribute('data-node')), 'coder', 'focus goes back to the Coder');

    // Needs you and a failed call: alerts replace the tools and calls.
    await page.goto(`${base}/iframe.html?id=patterns-agent-graph--needs-you&viewMode=story`);
    const alert = page.getByRole('region', { name: 'Agent graph' });
    await alert.waitFor();
    assert.equal(await alert.locator('.ds-agent-graph__counts').evaluate((el) => [...el.children].map((c) => c.textContent).join(' | ')), '5 agents | 1 needs you | 1 failed | $0.31');
    assert.equal(await alert.locator('.ds-agent-graph__link--needs-you').count(), 1);
    assert.equal(await alert.locator('.ds-agent-graph__link--failed').count(), 1);
  },

  'conflict radar: a row per file, a column per agent with changed, conflict and kept marks; the panel shows the first conflict to settle; picking a way keeps it (the story applies it at once), the kept file turns green, the panel moves on; Merge unlocks once all are settled': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-conflict-radar--playground&viewMode=story`);
    const radar = page.getByRole('region', { name: 'Parallel work' });
    await radar.waitFor();
    const badge = () => radar.locator('.ds-conflict-radar__header .ds-badge').textContent();
    const merge = radar.getByRole('button', { name: 'Merge' });
    assert.equal(await badge(), '2 conflicts to settle');
    assert.equal(await merge.isDisabled(), true);
    const table = radar.getByRole('table', { name: 'Files' });
    assert.deepEqual(await table.getByRole('columnheader').allTextContents(), ['Checkout', 'Stripe v2', 'Retries']);
    const row = (file) => table.locator(`[data-file="${file}"]`);
    assert.deepEqual(await row('payment').locator('.ds-conflict-radar__sr').allTextContents(), ['Conflict', 'Conflict', 'Conflict']);
    assert.deepEqual(await row('receipt').locator('.ds-conflict-radar__sr').allTextContents(), ['Changed', 'Changed']);
    assert.equal(await row('payment').locator('.ds-conflict-radar__line').count(), 1);

    // The first conflict is open; picking Stripe v2 marks it, and once applied the file is kept and the next opens.
    const payment = row('payment').getByRole('button');
    assert.equal(await payment.getAttribute('aria-expanded'), 'true');
    const panel = page.locator(`#${await payment.getAttribute('aria-controls')}`);
    assert.equal(await panel.getAttribute('aria-label'), 'Pick a way: payment.ts');
    assert.deepEqual(await panel.getByRole('button').evaluateAll((ways) => ways.map((way) => way.getAttribute('aria-pressed'))), ['false', 'false', 'false']);
    await panel.getByRole('button', { name: /^Stripe v2/ }).click();
    await settles(() => row('payment').locator('.ds-conflict-radar__sr').allTextContents(), ['Kept'], 'the app applies it: the file is kept');
    await settles(badge, '1 conflict to settle');
    await settles(() => row('spec').getByRole('button').getAttribute('aria-expanded'), 'true', 'the next conflict opens');

    // The last one: all settled, the footer says so and Merge unlocks.
    await page.locator('.ds-conflict-radar__pick').getByRole('button', { name: /^Checkout/ }).click();
    await settles(badge, 'All settled');
    await settles(() => merge.isDisabled(), false, 'Merge unlocks');
    assert.equal((await radar.getByRole('status').textContent()).trim(), '2 conflicts settled. Merge brings the 3 branches into main.');

    await page.goto(`${base}/iframe.html?id=patterns-conflict-radar--no-conflicts&viewMode=story`);
    const clean = page.getByRole('region', { name: 'Parallel work' });
    await clean.waitFor();
    assert.equal(await clean.locator('.ds-conflict-radar__header .ds-badge').textContent(), 'No conflicts');
    assert.equal(await clean.getByRole('button', { name: 'Merge' }).isDisabled(), false);
  },

  'tool access map: the header counts the tools it can reach, calls and live states; tools it was given sit left, the others right (denied ones dashed); a tool opens to its calls and Replay last call; the switch shows another agent': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-tool-access-map--running&viewMode=story`);
    const map = page.getByRole('region', { name: 'Tool access' });
    await map.waitFor();
    const counts = () => map.locator('.ds-tool-access-map__counts').evaluate((el) => [...el.children].map((c) => c.textContent).join(' | '));
    assert.equal(await counts(), '6 of 8 tools | 8 calls | 1 calling now');
    assert.deepEqual(await map.getByRole('list', { name: 'Tools it was given' }).locator('.ds-tool-access-map__name').allTextContents(), ['GitHub', 'Terminal', 'Stripe', 'Figma', 'Database']);
    assert.deepEqual(await map.getByRole('list', { name: 'Other tools' }).locator('.ds-tool-access-map__note').allTextContents(), ['Not used yet', 'No access', 'No access']);
    assert.equal(await map.locator('.ds-tool-access-map__tool--calling').count(), 1);
    await settles(() => map.locator('.ds-tool-access-map__links circle').count(), 1, 'the live call has its dot');
    await settles(() => map.locator('.ds-tool-access-map__dashed').count(), 1, 'denied tools get dashed links');

    await page.goto(`${base}/iframe.html?id=patterns-tool-access-map--playground&viewMode=story`);
    const play = page.getByRole('region', { name: 'Tool access' });
    await play.waitFor();
    const github = play.getByRole('button', { name: /^GitHub/ });
    assert.equal(await github.getAttribute('aria-expanded'), 'false');
    await github.click();
    await settles(() => github.getAttribute('aria-expanded'), 'true', 'GitHub opens');
    const calls = page.locator(`#${await github.getAttribute('aria-controls')}`);
    assert.deepEqual(await calls.locator('code').allTextContents(), ['create_branch pricing-page', 'commit 4 files', 'open_pr "Pricing page"']);
    assert.equal(await calls.getByRole('button', { name: 'Replay last call' }).count(), 1);
    await github.click();
    await settles(() => github.getAttribute('aria-expanded'), 'false', 'and closes');

    // The switch shows another agent.
    const agents = play.getByRole('group', { name: 'Agents' });
    assert.equal(await agents.getByRole('button', { name: 'Coder' }).getAttribute('aria-pressed'), 'true');
    await agents.getByRole('button', { name: 'Analyst' }).click();
    await settles(() => play.locator('.ds-tool-access-map__agent-name').textContent(), 'Analyst', 'the Analyst shows');
    await settles(counts, '2 of 2 tools | 6 calls | 1 calling now');
    await agents.getByRole('button', { name: 'Analyst' }).click();
    await settles(() => play.locator('.ds-tool-access-map__agent-name').textContent(), 'Analyst', 'pressing it again keeps it');
  },

  'trace waterfall: the header adds up the run; agents fold into segments with a count and open again (chevron, arrow keys); a span opens its details, a failed call its error and input; Escape closes them and gives focus back; a finished run marks its slowest call': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-trace-waterfall--playground&viewMode=story`);
    const trace = page.getByRole('region', { name: 'Trace' });
    await trace.waitFor();
    const stats = () => trace.locator('.ds-trace-waterfall__stat').evaluateAll((els) => els.map((el) => el.textContent).join(' | '));
    assert.equal(await stats(), 'Duration1m 02s | Cost$0.49 | Tokens99.7k | LLM calls9 | Tool calls8 | Errors1');
    assert.equal((await trace.locator('.ds-trace-waterfall__state').textContent()).trim(), 'Live');
    const row = (id) => trace.locator(`[data-span="${id}"]`);
    assert.equal(await trace.locator('.ds-trace-waterfall__row').count(), 11);

    // The Researcher is folded: segments and a count; its chevron opens it.
    assert.equal((await row('researcher').locator('.ds-trace-waterfall__count').textContent()).trim(), '+5');
    assert.equal(await row('researcher').locator('.ds-trace-waterfall__segment').count(), 5);
    assert.equal(await row('researcher').locator('.ds-trace-waterfall__figure').textContent(), '18s · $0.09');
    const fold = trace.getByRole('button', { name: 'Researcher: 5 spans' });
    assert.equal(await fold.getAttribute('aria-expanded'), 'false');
    await fold.click();
    await settles(() => trace.locator('.ds-trace-waterfall__row').count(), 16, 'its spans show');
    // Arrow keys: ← folds an open agent, → opens it, ↓ moves on.
    const name = (id) => row(id).locator('.ds-trace-waterfall__name');
    await name('researcher').focus();
    await page.keyboard.press('ArrowLeft');
    await settles(() => trace.locator('.ds-trace-waterfall__row').count(), 11, '← folds it');
    await page.keyboard.press('ArrowRight');
    await settles(() => trace.locator('.ds-trace-waterfall__row').count(), 16, '→ opens it');
    await page.keyboard.press('ArrowDown');
    await settles(() => page.evaluate(() => document.activeElement?.closest('[data-span]')?.getAttribute('data-span')), 'researcher-1', '↓ moves to the next span');

    // A failed call opens to its error and input; Escape closes and gives focus back.
    await name('tests').click();
    const detail = trace.getByRole('dialog', { name: 'Run checkout tests' });
    await detail.waitFor();
    assert.equal(await name('tests').getAttribute('aria-expanded'), 'true');
    assert.equal(await detail.locator('.ds-trace-waterfall__detail-kind').textContent(), 'Tool call · GitHub');
    assert.equal(await detail.locator('dd').evaluateAll((els) => els.map((el) => el.textContent).join(' | ')), '8.4s | +43s | $0.00');
    assert.match(await detail.locator('.ds-trace-waterfall__failure').textContent(), /coupon codes are not applied/);
    assert.equal(await detail.locator('code').textContent(), 'pnpm test checkout');
    await page.keyboard.press('Escape');
    await settles(() => trace.getByRole('dialog').count(), 0, 'Escape closes the details');
    await settles(() => page.evaluate(() => document.activeElement?.closest('[data-span]')?.getAttribute('data-span')), 'tests', 'and focus goes back to the span');
    // Clicking a row's bar opens its details too; the close button closes them.
    await row('page').locator('.ds-trace-waterfall__lane').click();
    await trace.getByRole('dialog', { name: 'Write pricing page' }).waitFor();
    await trace.getByRole('button', { name: 'Close' }).click();
    await settles(() => trace.getByRole('dialog').count(), 0, 'Close closes them');

    // Done: the slowest call is marked.
    await page.goto(`${base}/iframe.html?id=patterns-trace-waterfall--done&viewMode=story`);
    const done = page.getByRole('region', { name: 'Trace' });
    await done.waitFor();
    assert.equal((await done.locator('.ds-trace-waterfall__state').textContent()).trim(), 'Done');
    assert.equal(await done.locator('[data-span="page"] .ds-trace-waterfall__slowest').count(), 1);
    assert.equal(await done.locator('.ds-trace-waterfall__now').count(), 0);
  },

  'cost waterfall: each step starts where the one before it ended and the run adds up; the switch shows tokens; the top step opens to its prompt and response; an agent folds its steps into one row': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-cost-waterfall--playground&viewMode=story`);
    const run = page.getByRole('region', { name: 'Run cost' });
    await run.waitFor();
    const stats = () => run.locator('.ds-cost-waterfall__stat').evaluateAll((els) => els.map((el) => el.textContent).join(' | '));
    assert.equal(await stats(), 'Total cost$0.46 | Total tokens125k115k in · 10.4k out | Most expensiveWrite the report$0.25');
    const step = (id) => run.locator(`[data-step="${id}"]`);
    const left = (id) => step(id).locator('.ds-cost-waterfall__bar').evaluate((el) => el.getBoundingClientRect().left);
    const right = (id) => step(id).locator('.ds-cost-waterfall__bar').evaluate((el) => el.getBoundingClientRect().right);
    assert.ok(Math.abs((await left('write')) - (await right('researcher'))) < 0.6, 'Write the report starts where the Researcher ended');
    assert.ok(Math.abs((await left('check')) - (await left('reviewer'))) < 0.6, 'a sub-step starts with its parent');
    assert.equal(await step('write').locator('.ds-cost-waterfall__top').count(), 1);
    assert.deepEqual(await step('links').locator('.ds-cost-waterfall__number').allTextContents(), ['–', '–', '–', '1.1s']);

    // The top step opens to its prompt and response.
    const write = step('write').getByRole('button', { name: /Write the report/ });
    assert.equal(await write.getAttribute('aria-expanded'), 'false');
    await write.click();
    await settles(() => write.getAttribute('aria-expanded'), 'true', 'it opens');
    const panel = page.locator(`#${await write.getAttribute('aria-controls')}`);
    assert.deepEqual(await panel.locator('.ds-cost-waterfall__message-label').allTextContents(), ['Prompt', 'Response']);
    await write.click();
    await settles(() => run.locator('.ds-cost-waterfall__panel').count(), 0, 'and closes');

    // Folded steps: the Researcher opens to its four, the Reviewer folds into one row.
    await run.getByRole('button', { name: 'Researcher: 4 steps' }).click();
    await settles(() => step('search').count(), 1, 'the Researcher opens');
    const reviewer = run.getByRole('button', { name: 'Reviewer: 2 steps' });
    await reviewer.click();
    await settles(() => step('check').count(), 0, 'the Reviewer folds');
    assert.equal((await step('reviewer').locator('.ds-cost-waterfall__count').textContent()).trim(), '+2');

    // The switch shows tokens: the Researcher weighs most.
    await run.getByRole('button', { name: 'Tokens' }).click();
    await settles(stats, 'Total tokens125k115k in · 10.4k out | Total cost$0.46 | Most tokensResearcher39.7k', 'the run in tokens');
    assert.equal(await step('researcher').locator('.ds-cost-waterfall__top').count(), 1);
    assert.deepEqual(await run.locator('.ds-cost-waterfall__tick').allTextContents(), ['0', '60k', '120k']);

    // Running: a step waits, the header says so.
    await page.goto(`${base}/iframe.html?id=patterns-cost-waterfall--running&viewMode=story`);
    const running = page.getByRole('region', { name: 'Run cost' });
    await running.waitFor();
    assert.equal(await running.locator('.ds-cost-waterfall__waiting').textContent(), 'waiting');
    assert.equal(await running.locator('.ds-cost-waterfall__stat dt').first().textContent(), 'Cost so far');
  },

  'context map: tiles sized by tokens in columns, the free space last; the header says how full the window is; hovering or focusing a tile shows its tooltip, Escape hides it; near the limit Compact now squeezes the window and Show before brings it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-context-map--filling&viewMode=story`);
    const map = page.getByRole('region', { name: 'Context' });
    await map.waitFor();
    const header = () => map.locator('.ds-context-map__header > .ds-badge, .ds-context-map__used > span').allTextContents();
    assert.deepEqual(await header(), ['200k', '182k', '/ 200k', '91%']);
    assert.equal(await map.locator('.ds-context-map__tile').count(), 12);
    assert.deepEqual(await map.locator('.ds-context-map__tile--free span').allTextContents(), ['Free', '17.9k']);
    const tile = (id) => map.locator(`[data-part="${id}"]`);
    const box = (id) => tile(id).evaluate((el) => { const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
    assert.deepEqual(await box('receipt'), [103, 152]);
    assert.equal(await map.locator('.ds-context-map__threshold').textContent(), 'Compacts at 95%');

    // Hover shows the tooltip; focus does too, and Escape hides it.
    await tile('receipt').hover();
    const tip = map.getByRole('tooltip');
    await tip.waitFor();
    assert.equal(await tip.locator('.ds-context-map__tip-name').textContent(), 'receipt.tsx');
    assert.deepEqual(await tip.locator('dd').allTextContents(), ['23.8k · 12% of the window', '3 times, last at 14:02', 'Renders the seat prices']);
    assert.equal(await tile('receipt').locator('button').getAttribute('aria-describedby'), await tip.getAttribute('id'));
    await page.mouse.move(0, 0);
    await settles(() => map.getByRole('tooltip').count(), 0, 'leaving the tile hides it');
    await tile('chat').locator('button').focus();
    await settles(() => map.getByRole('tooltip').locator('.ds-context-map__tip-name').textContent(), 'Chat', 'focus shows it');
    await page.keyboard.press('Escape');
    await settles(() => map.getByRole('tooltip').count(), 0, 'Escape hides it');

    // Near the limit: the note, Compact now, then Show before.
    await page.goto(`${base}/iframe.html?id=patterns-context-map--playground&viewMode=story`);
    const play = page.getByRole('region', { name: 'Context' });
    await play.waitFor();
    assert.deepEqual(await play.locator('.ds-context-map__header > .ds-badge, .ds-context-map__used > span').allTextContents(), ['200k', '194k', '/ 200k', '97%']);
    assert.equal(await play.locator('.ds-context-map__threshold').count(), 0);
    await play.getByRole('button', { name: 'Compact now' }).click();
    await settles(() => play.locator('.ds-context-map__count').textContent(), '92k', 'the window is compacted');
    assert.equal(await play.locator('[data-part="summary"] .ds-context-map__name').textContent(), 'Summary');
    await play.getByRole('button', { name: 'Show before' }).click();
    await settles(() => play.locator('.ds-context-map__count').textContent(), '194k', 'Show before brings it back');
  },

  'fallback chain: the header sums up the outcome; each model shows its order, status, time and cost; failed branches are red, the tried one blue, the answering one green and later ones not needed; Retry runs a failed request again': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-fallback-chain--trying-the-next-model&viewMode=story`);
    const chain = page.getByRole('region', { name: 'Summarize support ticket' });
    await chain.waitFor();
    const header = () => chain.locator('.ds-fallback-chain__outcome, .ds-fallback-chain__time, .ds-fallback-chain__cost').allTextContents();
    assert.deepEqual(await header(), ['Trying model 3 of 4', '6.9s', '$0.0006']);
    const model = (id) => chain.locator(`[data-model="${id}"]`);
    assert.equal(await model('claude').locator('.ds-fallback-chain__reason').textContent(), 'Rate limited · 429');
    assert.equal(await model('gemini').locator('.ds-fallback-chain__status').textContent(), 'Trying…');
    assert.equal(await model('grok').locator('.ds-fallback-chain__status').textContent(), 'Next if needed');
    assert.deepEqual(await chain.getByRole('list', { name: 'Fallback order' }).getByRole('img').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label'))), ['Model 1', 'Model 2', 'Model 3', 'Model 4']);
    await settles(() => chain.locator('.ds-fallback-chain__link').count(), 8, 'a link to and from every model');
    assert.equal(await chain.locator('.ds-fallback-chain__link--failed').count(), 2);
    assert.equal(await chain.locator('.ds-fallback-chain__link--trying').count(), 1);

    // Answered by a fallback: the answering model runs on to the response, the last one is not needed.
    await page.goto(`${base}/iframe.html?id=patterns-fallback-chain--answered-by-a-fallback&viewMode=story`);
    const answered = page.getByRole('region', { name: 'Summarize support ticket' });
    await answered.waitFor();
    assert.equal(await answered.locator('.ds-fallback-chain__outcome').textContent(), 'Answered');
    assert.equal(await answered.locator('.ds-fallback-chain__note').textContent(), '412 tokens');
    assert.equal(await answered.locator('[data-model="grok"] .ds-fallback-chain__status').textContent(), 'Not needed');
    await settles(() => answered.locator('.ds-fallback-chain__link--answered').count(), 2, 'its links are green');

    // No model answered: Retry runs the request again.
    await page.goto(`${base}/iframe.html?id=patterns-fallback-chain--playground&viewMode=story`);
    const failed = page.getByRole('region', { name: 'Summarize support ticket' });
    await failed.waitFor();
    assert.equal(await failed.locator('.ds-fallback-chain__note').textContent(), '4 of 4 failed');
    await failed.getByRole('button', { name: 'Retry' }).click();
    await settles(() => failed.locator('.ds-fallback-chain__outcome').textContent(), 'Trying model 3 of 4', 'Retry runs it again');
    assert.equal(await failed.getByRole('button', { name: 'Retry' }).count(), 0);
  },
  'judge bracket: winners run on and losers grey out, scores show once a match is done; clicking an answer opens its match with both answers and why; a match the judge cannot call waits for a pick, which decides the bracket': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-judge-bracket--judging&viewMode=story`);
    const bracket = page.getByRole('region', { name: 'Judge Fix: customers charged twice on retry' });
    await bracket.waitFor();
    assert.deepEqual(await bracket.locator('.ds-judge-bracket__state, .ds-judge-bracket__progress').allTextContents(), ['Judging', 'Semifinal · 5 of 7']);
    const quarter = bracket.getByRole('group', { name: 'Quarterfinal' });
    assert.deepEqual(await quarter.locator('.ds-judge-bracket__score').allTextContents(), ['9.1', '6.2', '8.3', '4.1', '8.7', '7.2', '3.8', '5.1']);
    assert.equal(await quarter.locator('.ds-judge-bracket__entry--out').count(), 4);
    assert.equal(await bracket.locator('.ds-judge-bracket__entry--empty').textContent(), 'Judging…');
    assert.equal(await bracket.locator('.ds-judge-bracket__match-title').textContent(), 'Semifinal 2', 'the match being judged is open');
    assert.equal(await bracket.locator('.ds-judge-bracket__verdict').textContent(), 'Opus 5.5 is comparing…');
    assert.equal(await bracket.locator('.ds-judge-bracket__link--won').count(), 5, 'a solid elbow for each winner');

    // Opening a match: both answers, the scores and why; clicking it again goes back to the one being judged.
    const retryGuard = quarter.getByRole('button', { name: 'Retry guard' });
    await retryGuard.click();
    await settles(() => bracket.locator('.ds-judge-bracket__match-title').textContent(), 'Quarterfinal 1', 'the match opens');
    assert.equal(await retryGuard.getAttribute('aria-pressed'), 'true');
    assert.equal(await bracket.locator('.ds-judge-bracket__verdict').textContent(), 'Opus 5.5 · 9.1 vs 6.2');
    assert.deepEqual(await bracket.locator('.ds-judge-bracket__answer--winner .ds-judge-bracket__answer-name').allTextContents(), ['Idempotency key']);
    assert.equal(await bracket.locator('.ds-judge-bracket__meta').first().textContent(), 'Opus 5.5 · +31 −6 · 42/42 tests');
    assert.match(await bracket.locator('.ds-judge-bracket__why').textContent(), /^Idempotency key fixes the cause/);
    await retryGuard.click();
    await settles(() => bracket.locator('.ds-judge-bracket__match-title').textContent(), 'Semifinal 2', 'closing it shows the match being judged');

    // Done: the winner's way is green and the result sums it up.
    await page.goto(`${base}/iframe.html?id=patterns-judge-bracket--winner&viewMode=story`);
    const done = page.getByRole('region', { name: 'Judge Fix: customers charged twice on retry' });
    await done.waitFor();
    assert.deepEqual(await done.locator('.ds-judge-bracket__state, .ds-judge-bracket__progress').allTextContents(), ['Done', '7 of 7 matches']);
    assert.equal(await done.locator('.ds-judge-bracket__entry--winner').textContent(), 'Idempotency key');
    assert.equal(await done.locator('.ds-judge-bracket__entry--champion').count(), 3);
    assert.equal(await done.locator('.ds-judge-bracket__link--champion').count(), 2);
    assert.deepEqual(await done.locator('.ds-judge-bracket__result-text > *').allTextContents(), [
      'Idempotency key wins, 9.4 in the final',
      'It beat Retry guard, Row lock and Webhook dedupe. 42 of 42 tests pass.',
    ]);

    // Too close to call: a person picks, which decides the final.
    await page.goto(`${base}/iframe.html?id=patterns-judge-bracket--playground&viewMode=story`);
    const close = page.getByRole('region', { name: 'Judge Fix: customers charged twice on retry' });
    await close.waitFor();
    assert.deepEqual(await close.locator('.ds-judge-bracket__state, .ds-judge-bracket__progress').allTextContents(), ['Needs you', 'Final · 7 of 7']);
    assert.equal(await close.locator('.ds-judge-bracket__verdict').textContent(), "9.0 vs 8.9 · the judge can't tell");
    assert.equal(await close.locator('.ds-judge-bracket__entry--tie').count(), 2);
    await close.getByRole('button', { name: 'Pick Webhook dedupe' }).click();
    await settles(() => close.locator('.ds-judge-bracket__entry--winner').textContent(), 'Webhook dedupe', 'the pick wins the final');
    assert.equal(await close.locator('.ds-judge-bracket__state').textContent(), 'Done');
    assert.equal(await close.getByRole('button', { name: 'Use this fix' }).count(), 1);
  },
  'root cause tree: hypotheses hang under AND / OR gates with their files and status; the way to the ones in play is lit and ruled-out ones fade; clicking a node opens its evidence; when every hypothesis is ruled out the agent says what it needs': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-root-cause-tree--investigating&viewMode=story`);
    const tree = page.getByRole('region', { name: 'Root cause Checkout tests failing' });
    await tree.waitFor();
    assert.deepEqual(await tree.locator('.ds-root-cause-tree__state, .ds-root-cause-tree__totals').allTextContents(), ['Investigating', '5 hypotheses · 2 ruled out']);
    assert.deepEqual(await tree.locator('.ds-root-cause-tree__gate').allTextContents(), ['OR', 'AND']);
    const node = (id) => tree.locator(`.ds-root-cause-tree__node[data-node="${id}"]`);
    assert.deepEqual(await node('coupon').locator('.ds-root-cause-tree__files > *').allTextContents(), ['coupon.ts', '+1']);
    assert.deepEqual(await node('stripe').locator('.ds-root-cause-tree__status > span').allTextContents(), ['Ruled out', '2:57']);
    assert.equal(await node('cart').locator('.ds-root-cause-tree__status').textContent(), 'Not checked yet');
    assert.equal(await node('failure').locator('.ds-root-cause-tree__status').textContent(), 'Failed · 4 of 12');
    assert.equal(await tree.locator('.ds-root-cause-tree__lit').count(), 2, 'the way to the two hypotheses being checked is lit');
    assert.equal(await node('coupon').getAttribute('aria-pressed'), 'true');
    assert.equal(await tree.locator('.ds-root-cause-tree__focus-title').textContent(), 'Coupon ignored');
    assert.equal(await tree.locator('.ds-root-cause-tree__fact').count(), 3);

    // Opening another node shows its evidence; clicking it again goes back to the one being checked.
    await node('stripe').click();
    await settles(() => tree.locator('.ds-root-cause-tree__focus-status').textContent(), 'Ruled out at 2:57', 'the node opens');
    assert.equal(await tree.locator('.ds-root-cause-tree__mark--skip').count(), 1);
    await node('stripe').click();
    await settles(() => tree.locator('.ds-root-cause-tree__focus-title').textContent(), 'Coupon ignored', 'closing it shows the first hypothesis being checked');
    assert.equal(await node('coupon').getAttribute('aria-pressed'), 'false');

    // Found: the way is red, the cause opens with what to do next.
    await page.goto(`${base}/iframe.html?id=patterns-root-cause-tree--root-cause-found&viewMode=story`);
    const found = page.getByRole('region', { name: 'Root cause Checkout tests failing' });
    await found.waitFor();
    assert.deepEqual(await found.locator('.ds-root-cause-tree__state, .ds-root-cause-tree__totals').allTextContents(), ['Found', '5 hypotheses · 3 ruled out']);
    assert.deepEqual(await found.locator('.ds-root-cause-tree__focus-title, .ds-root-cause-tree__focus-status').allTextContents(), ['Sent as amount', 'Root cause']);
    assert.deepEqual(await found.locator('.ds-root-cause-tree__actions .ds-button').allTextContents(), ['Open the fix', 'Show the run']);

    // Stuck: the agent needs CI logs; giving them sends it on.
    await page.goto(`${base}/iframe.html?id=patterns-root-cause-tree--playground&viewMode=story`);
    const stuck = page.getByRole('region', { name: 'Root cause Checkout tests failing' });
    await stuck.waitFor();
    assert.deepEqual(await stuck.locator('.ds-root-cause-tree__state, .ds-root-cause-tree__totals').allTextContents(), ['Needs you', '5 hypotheses · 5 ruled out']);
    assert.equal(await stuck.locator('.ds-root-cause-tree__lit').count(), 0, 'nothing is lit');
    assert.equal(await stuck.locator('.ds-root-cause-tree__focus-title').textContent(), 'Every hypothesis is ruled out');
    assert.equal(await stuck.locator('.ds-root-cause-tree__mark--need').count(), 2);
    await stuck.getByRole('button', { name: 'Give access to CI logs' }).click();
    await settles(() => stuck.locator('.ds-root-cause-tree__state').textContent(), 'Investigating', 'the agent goes on');
  },
  'decision tree: the agent\'s pick is lit violet until the person chooses; choosing an outcome lights its way blue and fades the rest; a risky outcome asks someone to sign it off; Other… opens a box for the person\'s own answer; Undo and Cancel go back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-decision-tree--playground&viewMode=story`);
    const tree = page.getByRole('region', { name: /^Decisions Acme wants 25% off/ });
    await tree.waitFor();
    assert.deepEqual(await tree.locator('.ds-decision-tree__waiting, .ds-decision-tree__count').allTextContents(), ['2 waiting for you', '1 of 2']);
    assert.deepEqual(await tree.locator('.ds-decision-tree__option-top').allTextContents(), ['Offer 15% instead', 'Ask the VP', 'Accept 25%', 'Other…']);
    await settles(() => tree.locator('.ds-decision-tree__lit--pick').count(), 1, "the agent's pick is lit");
    assert.equal(await tree.locator('.ds-decision-tree__option--pick, .ds-decision-tree__outcome--pick').count(), 2);
    assert.equal(await tree.locator('.ds-decision-tree__footer > p').textContent(), 'Pick a branch, or the outcome you want.');

    // Going with the agent's pick: its way turns blue, the rest fades.
    await tree.getByRole('button', { name: "Go with the agent's pick" }).click();
    await settles(() => tree.locator('.ds-decision-tree__lit--chosen').count(), 1, 'the chosen way is lit blue');
    assert.equal(await tree.locator('.ds-decision-tree__outcome[data-outcome="two-years"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await tree.locator('.ds-decision-tree__option--faded').count(), 3);
    assert.equal(await tree.locator('.ds-decision-tree__footer > p').textContent(), 'The agent offers 15% tied to a 2-year contract and drafts the email for you to check.');
    await tree.getByRole('button', { name: 'Undo' }).click();
    await settles(() => tree.locator('.ds-decision-tree__option--faded').count(), 0, 'Undo goes back');

    // A risky outcome: the footer turns amber and asks finance.
    await tree.locator('.ds-decision-tree__option').filter({ hasText: 'Accept 25%' }).click();
    await settles(() => tree.locator('.ds-decision-tree__footer--risky').count(), 1, 'a risky outcome asks for a sign-off');
    assert.equal(await tree.locator('.ds-decision-tree__outcome[data-outcome="sign-off"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await tree.getByRole('button', { name: 'Ask finance' }).count(), 1);
    await tree.getByRole('button', { name: 'Pick another' }).click();

    // Other…: a box for the person's own answer, sent to the agent.
    await tree.getByRole('button', { name: 'Write my own' }).click();
    const own = tree.getByRole('textbox', { name: 'Your answer' });
    await own.waitFor();
    await own.fill('Offer 20% for 3 years.');
    assert.equal(await tree.locator('.ds-decision-tree__footer > p').textContent(), 'Your answer goes to the agent as a new branch.');
    await tree.getByRole('button', { name: 'Cancel' }).click();
    await settles(() => own.count(), 0, 'Cancel closes the box');
  },
  'agent ledger: each change shows what it did, to what and its before and after; Undo asks first, naming what goes with it and what cannot be taken back; undone changes stay struck through with Redo; Escape and Cancel close the question': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-ledger--playground&viewMode=story`);
    const ledger = page.getByRole('region', { name: 'Ledger Launch agent' });
    await ledger.waitFor();
    assert.equal(await ledger.locator('.ds-agent-ledger__count').textContent(), '7 changes');
    const row = (id) => ledger.locator(`.ds-agent-ledger__change[data-change="${id}"]`);
    assert.deepEqual(await row('deals').locator('.ds-agent-ledger__before, .ds-agent-ledger__detail > span').allTextContents(), ['$29 per seat', '$34 per seat']);
    assert.equal(await row('slack').locator('.ds-agent-ledger__meta').textContent(), '1m ago · Slack');
    assert.equal(await row('email').getByRole('button', { name: 'Undo' }).count(), 0, 'a sent email cannot be undone');

    // Undo asks first: the deals go with it, the email cannot be taken back.
    const undo = row('price').getByRole('button', { name: 'Undo', exact: true });
    await undo.click();
    const dialog = ledger.getByRole('dialog', { name: 'Undo "Changed price"?' });
    await dialog.waitFor();
    assert.equal(await undo.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(await ledger.locator('.ds-agent-ledger__flag').allTextContents(), ["Can't undo", 'Also undone']);
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await settles(() => dialog.count(), 0, 'Cancel closes the question');
    await undo.click();
    await dialog.waitFor();
    await page.keyboard.press('Escape');
    await settles(() => dialog.count(), 0, 'Escape closes the question');

    // Undoing both: struck through with Redo, and a notice says what happened.
    await undo.click();
    await ledger.getByRole('button', { name: 'Undo both' }).click();
    await settles(() => ledger.locator('.ds-agent-ledger__change--undone').count(), 2, 'the change and the deals are undone');
    assert.equal(await ledger.locator('.ds-agent-ledger__count').textContent(), '7 changes · 2 undone');
    assert.match(await ledger.getByRole('status').textContent(), /212 deals are undone/);
    await row('deals').getByRole('button', { name: 'Redo' }).click();
    await settles(() => ledger.locator('.ds-agent-ledger__change--undone').count(), 1, 'Redo puts the change back');

    await page.goto(`${base}/iframe.html?id=patterns-agent-ledger--empty&viewMode=story`);
    await page.getByText('No changes yet').waitFor();
  },
  'agent recap: the header counts what is done, needs you and failed; a peak per event, pointing at one shows that moment; a board of cards acted on in place; a quiet night says so': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-recap--playground&viewMode=story`);
    const recap = page.getByRole('region', { name: 'While you were away' });
    await recap.waitFor();
    assert.deepEqual(await recap.locator('.ds-agent-recap__count').allTextContents(), ['3done', '2need you', '1failed']);
    assert.equal(await recap.locator('.ds-agent-recap__span').textContent(), '13h 30m');
    assert.equal(await recap.locator('.ds-agent-recap__dot').count(), 6);
    assert.deepEqual(await recap.locator('.ds-agent-recap__total').allTextContents(), ['2', '1', '3']);

    // Pointing at a peak (or focusing it) shows that moment.
    const peak = recap.getByRole('button', { name: '3:02 AM: Contact sync to the CRM' });
    await peak.hover();
    const tip = recap.getByRole('tooltip');
    await tip.waitFor();
    assert.match(await tip.textContent(), /token expired after 1,204 of 3,310 contacts/);
    assert.equal(await peak.getAttribute('aria-describedby'), await tip.getAttribute('id'));
    await page.mouse.move(0, 0);
    await settles(() => tip.count(), 0, 'moving away hides it');
    await peak.focus();
    await tip.waitFor();

    // Approving a card moves it to done.
    await recap.locator('.ds-agent-recap__item[data-item="refund"]').getByRole('button', { name: 'Approve' }).click();
    await settles(() => recap.locator('.ds-agent-recap__count').allTextContents(), ['4done', '1needs you', '1failed'], 'the counts follow');
    assert.equal(await recap.locator('.ds-agent-recap__item--acted .ds-agent-recap__acted').textContent(), 'Approved');

    await page.goto(`${base}/iframe.html?id=patterns-agent-recap--quiet-night&viewMode=story`);
    await page.getByText('A quiet night: 2 scheduled runs, both done. Nothing needs you.').waitFor();
    assert.equal(await page.locator('.ds-agent-recap__board').count(), 0);
  },
  'away summary: says how long you were away; rows grouped by needs you, failed and done, one action each; done rows fold behind a count that Show opens; acting on a row turns it green with Undo; Got it folds the card into a divider that opens it again': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-away-summary--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'While you were away' });
    await card.waitFor();
    assert.equal(await card.locator('.ds-away-summary__sub').textContent(), '2h 14m · 8 updates');
    assert.deepEqual(await card.locator('.ds-away-summary__section-title').allTextContents(), ['Needs you', 'Failed', 'Done']);
    assert.equal(await card.locator('.ds-away-summary__row--done').count(), 2);
    assert.equal(await card.locator('.ds-away-summary__row--more strong').textContent(), '3 more');
    await card.getByRole('button', { name: 'Show' }).click();
    await settles(() => card.locator('.ds-away-summary__row--done').count(), 5, 'Show opens the folded done rows');

    await card.locator('[data-item="drop"]').getByRole('button', { name: 'Approve' }).click();
    await settles(() => card.locator('[data-item="drop"]').getAttribute('class'), 'ds-away-summary__row ds-away-summary__row--needs ds-away-summary__row--acted', 'the row turns green');
    await card.locator('[data-item="drop"]').getByRole('button', { name: 'Undo' }).click();
    await settles(() => card.locator('.ds-away-summary__row--acted').count(), 0, 'Undo puts it back');

    // A failed row says why in red; once acted on, what was done is muted like the other details.
    const schema = card.locator('[data-item="schema"]');
    const red = await schema.locator('.ds-away-summary__detail').evaluate((el) => getComputedStyle(el).color);
    await schema.getByRole('button', { name: 'Retry' }).click();
    await settles(() => schema.locator('.ds-away-summary__detail').textContent(), 'Done by you', 'the row says what was done');
    const muted = await card.locator('[data-item="tests"] .ds-away-summary__detail, .ds-away-summary__row--done .ds-away-summary__detail').first().evaluate((el) => getComputedStyle(el).color);
    assert.notEqual(muted, red);
    assert.equal(await schema.locator('.ds-away-summary__detail').evaluate((el) => getComputedStyle(el).color), muted, 'not red once acted on');
    await schema.getByRole('button', { name: 'Undo' }).click();
    await settles(() => card.locator('.ds-away-summary__row--acted').count(), 0, 'Undo puts it back');

    await card.getByRole('button', { name: 'Got it' }).click();
    const divider = page.getByRole('button', { name: 'You were away 2h 14m · 8 updates' });
    await divider.waitFor();
    assert.equal(await divider.getAttribute('aria-expanded'), 'false');
    await divider.click();
    await card.getByRole('button', { name: 'Got it' }).waitFor();

    await page.goto(`${base}/iframe.html?id=patterns-away-summary--nothing-new&viewMode=story`);
    await page.getByRole('button', { name: 'You were away 40m · nothing new' }).waitFor();
  },
  'scheduled runs: counts a split task once; picking up a task opens the sessions that are not over, and the one it is over shows it and fills; Enter drops it there; Escape puts it down; Auto places the rest and Undo takes it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-scheduled-runs--playground&viewMode=story`);
    const week = page.getByRole('region', { name: 'This week' });
    await week.waitFor();
    assert.equal(await week.locator('.ds-scheduled-runs__count').textContent(), '11 tasks');
    assert.equal(await week.locator('.ds-scheduled-runs__total').textContent(), '4');
    const session = week.locator('[data-session="wed-12"]');
    assert.equal(await session.getAttribute('role'), 'group');
    assert.equal(await session.locator('.ds-scheduled-runs__used').textContent(), 'Free');

    // Pick up a task: the sessions open, the past one does not.
    const flaky = week.locator('button[data-task="flaky"]');
    await flaky.click();
    await settles(() => flaky.getAttribute('aria-pressed'), 'true', 'the task is picked up');
    await settles(() => session.getAttribute('aria-label'), 'Move here: Wed 28, 12:00', 'the sessions open');
    assert.equal(await week.locator('[data-session="tue-7"]').getAttribute('role'), 'group');
    await session.focus();
    await settles(() => session.locator('.ds-scheduled-runs__used').textContent(), '35% used', 'the session fills');
    assert.match(await session.getAttribute('class'), /ds-scheduled-runs__session--target/);
    assert.equal(await session.locator('.ds-scheduled-runs__task--ghost[data-task="flaky"]').count(), 1);
    await page.keyboard.press('Escape');
    await settles(() => session.locator('.ds-scheduled-runs__used').textContent(), 'Free', 'Escape puts it down');

    // Pick it up again and drop it with Enter.
    await flaky.click();
    await settles(() => session.getAttribute('role'), 'button', 'the sessions open again');
    await session.focus();
    await settles(() => session.locator('.ds-scheduled-runs__used').textContent(), '35% used', 'the session fills again');
    await session.press('Enter');
    await settles(() => session.getAttribute('role'), 'group', 'the drop puts the task down and closes the sessions');
    assert.equal(await week.locator('.ds-scheduled-runs__total').textContent(), '3', 'it leaves the queue');
    assert.equal(await session.locator('.ds-scheduled-runs__task[data-task="flaky"]').count(), 1);

    // Auto places the rest; Undo takes it back.
    await week.getByRole('button', { name: 'Auto' }).click();
    await week.getByText('Everything is scheduled').waitFor();
    await week.getByRole('status').getByText('Auto placed 3 tasks.').waitFor();
    await week.getByRole('button', { name: 'Undo' }).click();
    await settles(() => week.locator('.ds-scheduled-runs__total').textContent(), '4', 'Undo takes it back');
    assert.equal(await week.getByRole('status').count(), 0);
  },
  'kpi chart: the number, its change and a line per series; the arrow keys on the plot walk the days, showing every series that day; Escape hides it; a fall turns the change red; no data says so': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-kpi-chart--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Revenue' });
    await card.waitFor();
    assert.equal(await card.locator('.ds-kpi-chart__number').textContent(), '$96.4k');
    assert.equal(await card.locator('.ds-kpi-chart__line').count(), 5);
    assert.deepEqual(await card.locator('.ds-kpi-chart__tick').allTextContents(), ['$6k', '$3k', '$0']);
    assert.deepEqual(await card.locator('.ds-kpi-chart__days > span').allTextContents(), ['Mar 3', 'Mar 6', 'Mar 9']);
    const plot = card.getByRole('group', { name: 'Revenue by day' });
    await plot.focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    const tip = card.getByRole('tooltip');
    await settles(() => tip.locator('.ds-chart-tooltip__label').textContent(), 'Mar 7', 'the fifth day');
    assert.deepEqual(await tip.locator('.ds-chart-tooltip__value').allTextContents(), ['$5.4k', '$4.0k', '$2.4k', '$1.6k', '$1.0k']);
    assert.equal(await card.locator('.ds-kpi-chart__dot').count(), 5);
    await page.keyboard.press('End');
    await settles(() => tip.locator('.ds-chart-tooltip__label').textContent(), 'Mar 9', 'End goes to the last day');
    await page.keyboard.press('Escape');
    await settles(() => card.getByRole('tooltip').count(), 0, 'Escape hides it');

    await page.goto(`${base}/iframe.html?id=patterns-kpi-chart--one-series-falling&viewMode=story`);
    const falling = page.getByRole('region', { name: 'Revenue · Paid social' });
    await falling.waitFor();
    assert.match(await falling.locator('.ds-badge').getAttribute('class'), /red/);
    assert.equal(await falling.locator('.ds-kpi-chart__area').count(), 1, 'a single series is filled');

    await page.goto(`${base}/iframe.html?id=patterns-kpi-chart--no-data&viewMode=story`);
    await page.getByText('No revenue in this period').waitFor();
    assert.equal(await page.locator('.ds-kpi-chart__line').count(), 0);
  },
  'breakdown chart: bars stack the segments and the table holds the same numbers; pointing at or focusing a bar lights its row and shows its parts, top first; Segment None draws plain bars and a two-column table': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-breakdown-chart--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Sprint 24' });
    await card.waitFor();
    assert.equal(await card.locator('.ds-breakdown-chart__total').textContent(), '212 tasks');
    assert.deepEqual(await card.locator('.ds-breakdown-chart__table thead th').allTextContents(), ['Status', 'Tasks', 'Urgent', 'High', 'Medium', 'Low', 'None']);
    assert.equal(await card.locator('.ds-breakdown-chart__bar').count(), 6);
    const done = card.getByRole('button', { name: 'Done, 96 tasks' });
    await done.hover();
    const tip = card.getByRole('tooltip');
    await settles(() => tip.locator('.ds-chart-tooltip__name').allTextContents(), ['None', 'Low', 'Medium', 'High', 'Urgent'], 'the bar shows its parts, top first');
    assert.deepEqual(await tip.locator('.ds-chart-tooltip__value').allTextContents(), ['27', '25', '23', '14', '7']);
    assert.equal(await card.locator('.ds-breakdown-chart__row--active th').textContent(), 'Done');
    await page.mouse.move(0, 0);
    await settles(() => card.getByRole('tooltip').count(), 0, 'moving away hides it');
    await card.getByRole('button', { name: 'Todo, 36 tasks' }).focus();
    await settles(() => card.locator('.ds-breakdown-chart__row--active th').textContent(), 'Todo', 'focus lights the row too');

    await card.getByRole('combobox', { name: 'Segment' }).click();
    await page.getByRole('option', { name: 'None' }).click();
    await settles(() => card.locator('.ds-breakdown-chart__table thead th').allTextContents(), ['Status', 'Tasks'], 'no segment: two columns');
    assert.equal(await card.locator('.ds-breakdown-chart__legend').count(), 0);
    assert.equal(await card.locator('.ds-breakdown-chart__bar').first().locator('.ds-breakdown-chart__part').count(), 1, 'one part per bar');

    await page.goto(`${base}/iframe.html?id=patterns-breakdown-chart--empty-sprint&viewMode=story`);
    await page.getByText('No tasks in this sprint yet').waitFor();
    assert.equal(await page.locator('.ds-breakdown-chart__bar').count(), 0);
  },
  'compact breakdown: the total, a bar of parts and a row per part with its value and share; the footer names the largest; pointing at a part dims the rest; the period switch changes the numbers; nothing yet says so': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-compact-breakdown--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Revenue by channel' });
    await card.waitFor();
    assert.equal(await card.locator('.ds-compact-breakdown__number').textContent(), '$57,600');
    assert.deepEqual(await card.locator('.ds-compact-breakdown__share').allTextContents(), ['32%', '29%', '17%', '13%', '9%']);
    assert.equal(await card.locator('.ds-compact-breakdown__footer').textContent(), 'Largest:Organic search');
    assert.equal(await card.getByRole('img', { name: 'Social, $9,800, 17%' }).count(), 1, 'each segment is named');
    await card.locator('[data-part="social"]').hover();
    await settles(() => card.locator('.ds-compact-breakdown__row--dim').count(), 4, 'the other parts dim');
    assert.equal(await card.locator('.ds-compact-breakdown__segment--dim').count(), 4);
    assert.match(await card.locator('[data-part="social"]').getAttribute('class'), /--active/);
    await page.mouse.move(0, 0);
    await settles(() => card.locator('.ds-compact-breakdown__row--dim').count(), 0, 'moving away undims them');

    await card.getByRole('button', { name: '90d' }).click();
    await settles(() => card.locator('.ds-compact-breakdown__number').textContent(), '$161,200', 'the 90 days');
    assert.equal(await card.locator('.ds-badge').textContent(), '−3.4%');
    assert.match(await card.locator('.ds-badge').getAttribute('class'), /red/);
    await card.getByRole('button', { name: '7d' }).click();
    await card.getByText('No revenue in this period').waitFor();
    assert.equal(await card.locator('.ds-compact-breakdown__footer').textContent(), 'Waiting for the first sale');
  },
  'change summary: a row per metric with a tile that says good, bad or about the same; a row with reasons is a button that opens to why, with its action, and closes again; rows without reasons are not buttons; too little data says so': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-change-summary--playground&viewMode=story`);
    const card = page.getByRole('region', { name: "What's changed" });
    await card.waitFor();
    assert.equal(await card.locator('.ds-change-summary__row').count(), 5);
    assert.deepEqual(await card.locator('.ds-change-summary__tile').evaluateAll((tiles) => tiles.map((t) => t.getAttribute('aria-label'))), ['good', 'good', 'good', 'bad', 'about the same']);
    const tickets = card.getByRole('button', { name: /Support tickets/ });
    assert.equal(await tickets.getAttribute('aria-expanded'), 'false');
    await tickets.click();
    await settles(() => tickets.getAttribute('aria-expanded'), 'true', 'the row opens');
    await card.getByText('Replies take 2h 10m on average, up from 1h 25m.').waitFor();
    assert.equal(await card.getByRole('button', { name: 'Open the tickets' }).count(), 1);
    assert.match(await card.locator('[data-change="tickets"]').getAttribute('class'), /--open/);
    await tickets.click();
    await settles(() => card.locator('.ds-change-summary__why').count(), 0, 'and closes again');

    await page.goto(`${base}/iframe.html?id=patterns-change-summary--a-quiet-week&viewMode=story`);
    const quiet = page.getByRole('region', { name: "What's changed" });
    await quiet.waitFor();
    assert.equal(await quiet.getByRole('button').count(), 0, 'rows without reasons do not open');
    assert.equal(await quiet.locator('.ds-change-summary__period').textContent(), 'Last week');

    await page.goto(`${base}/iframe.html?id=patterns-change-summary--not-enough-data&viewMode=story`);
    await page.getByText('Not enough data yet').waitFor();
  },
  'usage meter: the credits used of the limit with its share, a row per feature, a bar per day with the average; near the limit it turns amber, over it red with a mark where the limit ends and a solid Upgrade; an unlimited limit is hatched; a new account says nothing is used yet': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-usage-meter--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Acme AI' });
    await card.waitFor();
    assert.equal(await card.locator('.ds-usage-meter__number').textContent(), '7,420');
    assert.equal(await card.locator('.ds-usage-meter__value > .ds-badge').textContent(), '74%');
    assert.deepEqual(await card.locator('.ds-usage-meter__share').allTextContents(), ['54%', '22%', '15%', '9%']);
    assert.equal(await card.locator('.ds-usage-meter__avg strong').textContent(), '337');
    assert.equal(await card.locator('.ds-usage-meter__day').count(), 30);
    assert.equal(await card.locator('.ds-usage-meter__day--future').count(), 8, 'the days still to come are stubs');
    assert.match(await card.getAttribute('class'), /ds-usage-meter--ok/);
    assert.equal(await card.locator('.ds-usage-meter__limit--near .ds-usage-meter__dot').count(), 1, 'seats are near their limit');
    assert.equal(await card.locator('.ds-usage-meter__limit .ds-usage-bar__segment--striped').count(), 1, 'projects are unlimited');
    await card.getByRole('button', { name: 'Last month' }).click();
    await settles(() => card.getByRole('button', { name: 'Last month' }).getAttribute('aria-pressed'), 'true', 'the period switch');

    await page.goto(`${base}/iframe.html?id=patterns-usage-meter--near-the-limit&viewMode=story`);
    const near = page.getByRole('region', { name: 'Acme AI' });
    await near.waitFor();
    assert.match(await near.getAttribute('class'), /ds-usage-meter--near/);
    assert.equal(await near.locator('.ds-usage-meter__value > .ds-badge').textContent(), '96%');
    assert.ok((await near.locator('.ds-usage-meter__day--peak').count()) > 0, 'the busiest days light up');

    await page.goto(`${base}/iframe.html?id=patterns-usage-meter--over-the-limit&viewMode=story`);
    const over = page.getByRole('region', { name: 'Acme AI' });
    await over.waitFor();
    assert.match(await over.getAttribute('class'), /ds-usage-meter--over/);
    assert.equal(await over.locator('.ds-usage-meter__overage').count(), 1);
    assert.match(await over.getByRole('button', { name: 'Upgrade' }).getAttribute('class'), /ds-button--default/);

    await page.goto(`${base}/iframe.html?id=patterns-usage-meter--new-account&viewMode=story`);
    await page.getByText('No use yet this period').waitFor();
  },
  'experiment card: the test, its status and the leader; a row per variant with its rate and lift (green up, red down, the base plain); too early, the lifts stay grey; a clear winner is marked and Ship B ships it, Undo takes it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-experiment-card--running&viewMode=story`);
    const card = page.getByRole('region', { name: 'Signup button copy' });
    await card.waitFor();
    assert.equal(await card.locator('.ds-experiment-card__phase').textContent(), 'Running');
    assert.equal(await card.locator('.ds-experiment-card__header > .ds-badge').textContent(), 'B +11.9%');
    const lifts = card.locator('.ds-experiment-card__top > .ds-badge');
    assert.deepEqual(await lifts.allTextContents(), ['Base', '+11.9%', '−4.8%']);
    assert.match(await lifts.nth(1).getAttribute('class'), /green/);
    assert.match(await lifts.nth(2).getAttribute('class'), /red/);

    await page.goto(`${base}/iframe.html?id=patterns-experiment-card--too-early-to-tell&viewMode=story`);
    const early = page.getByRole('region', { name: 'Signup button copy' });
    await early.waitFor();
    assert.equal(await early.locator('.ds-experiment-card__header > .ds-badge').count(), 0, 'no leader yet');
    assert.doesNotMatch(await early.locator('.ds-experiment-card__top > .ds-badge').nth(1).getAttribute('class'), /green/);

    await page.goto(`${base}/iframe.html?id=patterns-experiment-card--playground&viewMode=story`);
    const done = page.getByRole('region', { name: 'Signup button copy' });
    await done.waitFor();
    assert.match(await done.locator('[data-variant="b"]').getAttribute('class'), /--winner/);
    await done.getByRole('button', { name: 'Ship B' }).click();
    await settles(() => done.locator('.ds-experiment-card__phase').textContent(), 'Shipped', 'Ship B ships it');
    await done.getByRole('button', { name: 'Undo' }).click();
    await settles(() => done.locator('.ds-experiment-card__phase').textContent(), 'Done', 'Undo takes it back');
  },
  'select in a form: an empty required Select stops the submit and takes the focus; its value is submitted; Reset brings back the first value of a Select with no name': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-select--required-in-a-form&viewMode=story`);
    const form = page.locator('form');
    await form.waitFor();
    const submitted = page.getByTestId('submitted');
    const framework = page.getByRole('combobox', { name: 'Framework' });
    await page.getByRole('button', { name: 'Save' }).click();
    assert.equal(await form.evaluate((f) => f.checkValidity()), false, 'an empty required Select makes the form invalid');
    assert.equal(await submitted.textContent(), '', 'and stops the submit');
    await settles(() => framework.evaluate((el) => el === document.activeElement), true, 'the Select takes the focus');
    await framework.click();
    await page.getByRole('option', { name: 'Next.js' }).click();
    await page.getByRole('button', { name: 'Save' }).click();
    await settles(() => submitted.textContent(), '{"framework":"nextjs"}', 'the chosen value is submitted');
    const size = page.getByRole('combobox', { name: 'Size' });
    await size.click();
    await page.getByRole('option', { name: 'Large' }).click();
    await settles(() => size.textContent().then((t) => t.trim()), 'Large', 'Large chosen');
    await page.getByRole('button', { name: 'Reset' }).click();
    await settles(() => size.textContent().then((t) => t.trim()), 'Medium', 'Reset brings back Medium on a Select with no name');
    await settles(() => framework.textContent().then((t) => t.trim()), 'Select a framework', 'and empties the required one');
  },
  'combobox in a form: an empty required Combobox, or text that matches no option, stops the submit; a chosen option is submitted': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=components-combobox--required-in-a-form&viewMode=story`);
    const form = page.locator('form');
    await form.waitFor();
    const submitted = page.getByTestId('submitted');
    const input = page.getByRole('combobox', { name: 'Framework' });
    await page.getByRole('button', { name: 'Save' }).click();
    assert.equal(await form.evaluate((f) => f.checkValidity()), false, 'an empty required Combobox');
    await input.fill('Unknown');
    await input.press('Enter');
    assert.equal(await form.evaluate((f) => f.checkValidity()), false, 'text that matches no option');
    assert.equal(await input.evaluate((el) => el.validationMessage), 'Choose an option from the list.');
    assert.equal(await submitted.textContent(), '', 'neither is submitted');
    await input.fill('nex');
    await page.getByRole('option', { name: 'Next.js' }).click();
    assert.equal(await form.evaluate((f) => f.checkValidity()), true, 'a chosen option fills it');
    await page.getByRole('button', { name: 'Save' }).click();
    await settles(() => submitted.textContent(), '{"framework":"nextjs"}', 'the chosen value is submitted');
  },
  'data table: a click selects a cell and Shift-click grows the range; copy shows a note; a paste fills cells and Undo takes it back; double-click edits (Enter saves, Esc cancels); a header sorts; ticked rows get Delete; Add row opens an editor': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-data-table--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Design stack' });
    await card.waitFor();
    const grid = card.getByRole('grid');
    const cell = (at) => grid.locator(`[data-cell="${at}"]`);
    const text = (at) => cell(at).textContent().then((t) => t.trim());
    await cell('1:1').click();
    await cell('3:1').click({ modifiers: ['Shift'] });
    await settles(() => grid.locator('[aria-selected="true"]').count(), 3, 'Shift-click grows the range to three cells');
    assert.equal(await card.locator('.ds-data-table__hint').textContent(), 'Shift-click to grow the range');
    assert.equal(await card.locator('.ds-data-table__selection').count(), 1);
    await page.keyboard.press('ControlOrMeta+c');
    await settles(() => card.getByRole('status').textContent().then((t) => t.trim()), '3 cells copied', 'copying the range');

    await cell('0:0').click();
    await page.evaluate(() => {
      const data = new DataTransfer();
      data.setData('text/plain', 'Penpot\tDesign');
      document.querySelector('[data-cell="0:0"]').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await settles(() => text('0:0'), 'Penpot', 'the paste fills the cell');
    await card.getByRole('button', { name: 'Undo', exact: true }).click();
    await settles(() => text('0:0'), 'Figma', 'Undo takes the paste back');

    await cell('2:0').dblclick();
    const editor = card.getByRole('textbox', { name: 'Tool of Notion' });
    await editor.waitFor();
    await editor.fill('Notion AI');
    await editor.press('Enter');
    await settles(() => text('2:0'), 'Notion AI', 'Enter saves');
    await cell('2:0').dblclick();
    await card.getByRole('textbox', { name: 'Tool of Notion AI' }).fill('Something else');
    await page.keyboard.press('Escape');
    await settles(() => text('2:0'), 'Notion AI', 'Esc cancels');

    await card.getByRole('button', { name: 'Renews' }).click();
    await settles(() => grid.locator('th[aria-sort="ascending"]').count(), 1, 'the header sorts');
    await settles(() => grid.locator('tbody tr').first().getAttribute('data-row'), 'github', 'the soonest renewal first');

    await card.getByRole('checkbox', { name: 'Select Figma' }).check();
    await settles(() => card.locator('.ds-data-table__count').textContent().then((t) => t.trim()), '1 selected', 'a ticked row');
    await card.getByRole('button', { name: 'Delete' }).click();
    await settles(() => grid.locator('tbody tr').count(), 4, 'Delete removes the ticked row');

    await card.getByRole('button', { name: 'Add row' }).click();
    const added = card.locator('.ds-data-table__input');
    await added.waitFor();
    await added.fill('Linear');
    await added.press('Enter');
    await settles(() => grid.locator('tbody tr').count(), 5, 'Add row adds one');
    await settles(() => grid.locator('tbody').textContent().then((t) => t.includes('Linear')), true, 'Enter saves the new row');
  },
  'data table, day-first dates: Enter or leaving an unchanged date keeps its day; a typed or pasted date is read day first': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-data-table--day-first-dates&viewMode=story`);
    const card = page.getByRole('region', { name: 'Design stack' });
    await card.waitFor();
    const grid = card.getByRole('grid');
    const cell = (at) => grid.locator(`[data-cell="${at}"]`);
    const text = (at) => cell(at).textContent().then((t) => t.trim());
    assert.equal(await text('0:3'), '12.03.2026');
    await cell('0:3').dblclick();
    const editor = card.getByRole('textbox', { name: /^Renews of / });
    await editor.waitFor();
    await editor.press('Enter');
    await settles(() => text('0:3'), '12.03.2026', 'Enter without a change keeps 12 March');
    await cell('0:3').dblclick();
    await editor.waitFor();
    await cell('1:0').click();
    await settles(() => text('0:3'), '12.03.2026', 'leaving the editor without a change keeps 12 March');
    await cell('0:3').dblclick();
    await editor.waitFor();
    await editor.fill('05.04.2026');
    await editor.press('Enter');
    await settles(() => text('0:3'), '05.04.2026', 'a typed date is read day first');
    await cell('1:3').click();
    await page.evaluate(() => {
      const data = new DataTransfer();
      data.setData('text/plain', '01.02.2027');
      document.querySelector('[data-cell="1:3"]').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await settles(() => text('1:3'), '01.02.2027', 'a pasted date is read day first');
  },
  'billing schedule: the first invoice and the phase total add up the lines; a repeat changed in its chip updates them; a missing price empties them until typed in; a minimum with metered use reads as at least': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-billing-schedule--monthly-with-a-discount&viewMode=story`);
    const card = page.getByRole('region', { name: 'Create a billing schedule' });
    await card.waitFor();
    const totals = card.locator('.ds-billing-schedule__totals strong');
    assert.deepEqual(await totals.allTextContents(), ['$6,124.00', '$19,249.00']);
    assert.equal(await card.locator('[data-line="discount"] .ds-billing-schedule__note').textContent(), '10% off Platform, first 6 months');
    await card.locator('[data-line="platform"]').getByRole('button', { name: 'Repeats: Every month' }).click();
    await page.getByRole('menuitemradio', { name: 'Once' }).click();
    await settles(() => totals.nth(1).textContent(), '$6,124.00', 'Platform once: the total drops to one month');

    await page.goto(`${base}/iframe.html?id=patterns-billing-schedule--a-price-is-missing&viewMode=story`);
    const missing = page.getByRole('region', { name: 'Create a billing schedule' });
    await missing.waitFor();
    const sums = missing.locator('.ds-billing-schedule__totals strong');
    assert.deepEqual(await sums.allTextContents(), ['—', '—']);
    assert.equal(await missing.locator('.ds-billing-schedule__line--missing').count(), 1);
    const price = missing.getByRole('textbox', { name: 'Price of Platform' });
    await price.fill('1250');
    await price.press('Enter');
    await settles(() => sums.nth(1).textContent(), '$19,999.00', 'typing the price fills the totals');
    assert.equal(await missing.locator('.ds-billing-schedule__line--missing').count(), 0);
    await missing.getByRole('button', { name: 'Add discount' }).click();
    await settles(() => missing.locator('.ds-billing-schedule__line--discount').count(), 1, 'Add discount adds a line');

    await page.goto(`${base}/iframe.html?id=patterns-billing-schedule--with-a-minimum&viewMode=story`);
    const minimum = page.getByRole('region', { name: 'Create a billing schedule' });
    await minimum.waitFor();
    assert.deepEqual(await minimum.locator('.ds-billing-schedule__totals strong').allTextContents(), ['$1,250.00', '≥ $20,000.00']);
  },
  'project card: the ring counts the open subtasks; hovering unfolds the subtasks; pointing at a person lights theirs; a filter shows one status; the status picker changes it and a done project closes its ring with a check': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-project-card--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Onboarding flow' });
    await card.waitFor();
    assert.equal(await card.getByRole('img', { name: '3 of 5 subtasks open' }).count(), 1);
    assert.equal(await card.locator('.ds-project-card__segment').count(), 5);
    assert.equal(await card.locator('.ds-project-card__details').isVisible(), false, 'folded at first');
    await card.hover();
    await settles(() => card.locator('.ds-project-card__details').isVisible(), true, 'hovering unfolds it');
    await card.getByRole('button', { name: "Show Maya's subtasks" }).hover();
    await settles(() => card.locator('.ds-project-card__subtask--lit').count(), 2, "Maya's two subtasks light up");
    assert.equal(await card.locator('.ds-project-card__subtask--dim').count(), 3);
    await card.locator('.ds-project-card__filter', { hasText: 'Done' }).click();
    await settles(() => card.locator('.ds-project-card__subtask').count(), 2, 'the Done filter');

    await page.mouse.move(0, 0);
    await card.getByRole('button', { name: 'Change status: In progress' }).click();
    await page.getByRole('menuitemradio', { name: 'Done' }).click();
    await settles(() => card.locator('.ds-project-card__meta .ds-badge__label').textContent().then((t) => t.trim()), 'Done', 'the picker sets the status');
    assert.equal(await card.locator('.ds-project-card__ring-check').count(), 1, 'a done project closes its ring with a check');

    const name = card.getByRole('button', { name: 'Onboarding flow' });
    await page.mouse.move(0, 0);
    await name.click();
    await settles(() => name.getAttribute('aria-expanded'), 'true', 'pressing the name unfolds it');
  },
  'tag input: Enter adds a value; a duplicate stays in the field in red and says so; a pasted list splits; a wrong value turns red and a click puts it back to fix; Backspace removes the last chip; the count follows': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-tag-input--playground&viewMode=story`);
    const field = page.locator('.ds-tag-input').first();
    await field.waitFor();
    const input = page.getByRole('textbox', { name: 'Invite people' });
    const chips = field.locator('.ds-tag-input__chip');
    const count = field.locator('.ds-tag-input__count');
    const message = field.locator('.ds-tag-input__message');
    await input.fill('ana@acme.com');
    await input.press('Enter');
    await settles(() => chips.count(), 3, 'Enter adds the value');
    await settles(() => count.textContent(), '3/10');
    await input.fill('maya@acme.com');
    await input.press(',');
    await settles(() => message.textContent(), 'maya@acme.com is already on the list.', 'a comma adds; a duplicate says so');
    assert.equal(await field.locator('.ds-tag-input__input--duplicate').count(), 1, 'the value typed again stays in the field in red');
    assert.equal(await message.getAttribute('class'), 'ds-tag-input__message ds-tag-input__message--error');
    assert.equal(await input.getAttribute('aria-invalid'), 'true');
    assert.equal(await chips.count(), 3);
    await input.fill('');
    await settles(() => field.locator('.ds-tag-input__input--duplicate').count(), 0, 'typing again drops the warning');
    await input.focus();
    await input.evaluate((el) => {
      const data = new DataTransfer();
      data.setData('text/plain', 'lea@acme.com, omar@acme\nkim@acme.com');
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await settles(() => chips.count(), 6, 'a pasted list splits into chips');
    await settles(() => message.textContent(), 'omar@acme is not a full email address. Click it to fix.', 'a wrong value says why');
    assert.equal(await field.locator('.ds-tag-input__field--invalid').count(), 1);
    await page.getByRole('button', { name: 'Fix omar@acme' }).click();
    await settles(() => input.inputValue(), 'omar@acme', 'a click puts the value back to fix');
    await settles(() => chips.count(), 5);
    await input.fill('');
    await input.press('Backspace');
    await settles(() => chips.count(), 4, 'Backspace in the empty field removes the last chip');
    await settles(() => count.textContent(), '4/10');
    await page.getByRole('button', { name: 'Remove maya@acme.com' }).click();
    await settles(() => count.textContent(), '3/10', 'a chip’s × removes it');
    // A value typed and added before the page renders still empties the field.
    await input.evaluate((el) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, 'zoe@acme.com'); // as typing does, also for React
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    await settles(() => count.textContent(), '4/10', 'a value added before a render lands');
    await settles(() => input.inputValue(), '', 'and the field empties');
  },
  'filter bar: Save view names a new view that opens as a tab; a taken name is refused; on a saved view Save keeps the filters in it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-filter-bar--playground&viewMode=story`);
    const bar = page.locator('.ds-filter-bar__bar');
    await bar.waitFor();
    const result = page.locator('.ds-filter-bar__result');
    const tabs = page.getByRole('tab');
    assert.equal(await tabs.count(), 3);

    // On the first view, Save view names a new one.
    await bar.getByRole('button', { name: 'Add filter' }).click();
    await page.getByRole('dialog', { name: 'Add filter' }).getByRole('option', { name: 'Region' }).click();
    const region = page.getByRole('dialog', { name: 'Region' });
    await region.getByRole('option', { name: 'DACH' }).click();
    await page.keyboard.press('Escape');
    await settles(() => result.textContent(), '3 of 5');
    await settles(() => page.getByRole('button', { name: 'Save', exact: true }).count(), 0, 'the first view is never overwritten');
    await page.getByRole('button', { name: 'Save view' }).click();
    const naming = page.getByRole('dialog', { name: 'Save as new view' });
    await naming.waitFor();
    const nameField = naming.getByRole('textbox', { name: 'View name' });
    await settles(() => nameField.evaluate((el) => el === document.activeElement), true, 'the name field takes the focus');
    const save = naming.getByRole('button', { name: 'Save', exact: true });
    assert.equal(await save.isDisabled(), true, 'Save waits for a name');
    await page.keyboard.type('my deals');
    await settles(() => nameField.getAttribute('aria-invalid'), 'true', 'a taken name is refused');
    assert.equal(await save.isDisabled(), true);
    await nameField.fill('DACH pipeline');
    await settles(() => save.isDisabled(), false, 'a new name can be saved');
    await page.keyboard.press('Enter');
    await settles(() => naming.isVisible(), false, 'Enter saves the view');
    await settles(() => tabs.count(), 4, 'the new view is a tab');
    await settles(() => page.getByRole('tab', { name: 'DACH pipeline' }).getAttribute('aria-selected'), 'true', 'and it is selected');
    await settles(() => page.getByRole('button', { name: 'Cancel' }).count(), 0, 'nothing to save: the view keeps the filters');

    // A search alone also changes the view, is counted, and is saved with the filters.
    const search = page.getByRole('searchbox', { name: 'Search deals' });
    const open = bar.getByRole('button', { name: 'Search deals' });
    await open.click();
    await search.fill('helvetia');
    await settles(() => result.textContent(), '1 of 5');
    await settles(() => bar.getByRole('button', { name: /^Clear all/ }).locator('.ds-button__badge').textContent(), '2', 'the search counts as one more');
    await page.getByRole('button', { name: 'Save as new view' }).click();
    await naming.waitFor();
    await settles(() => naming.locator('.ds-popover__description').textContent(), 'Keeps 1 filter and the search “helvetia”.');
    await settles(() => nameField.evaluate((el) => el === document.activeElement), true, 'the name field takes the focus');
    assert.equal(await nameField.inputValue(), '', 'and starts empty');
    await page.keyboard.type('Helvetia');
    await settles(() => save.isDisabled(), false, 'a new name can be saved');
    await page.keyboard.press('Enter');
    await settles(() => tabs.count(), 5);
    await page.getByRole('tab', { name: 'DACH pipeline' }).click();
    await settles(() => open.count(), 1, 'a view loads its own search: here none, so it is a button again');
    await page.getByRole('tab', { name: 'Helvetia' }).click();
    await settles(() => search.inputValue(), 'helvetia', 'the saved view loads its search');
    await settles(() => result.textContent(), '1 of 5');

    // Another view loads its own filters; the new one gives them back.
    await page.getByRole('tab', { name: 'All deals' }).click();
    await settles(() => result.textContent(), '5 of 5');
    await page.getByRole('tab', { name: 'DACH pipeline' }).click();
    await settles(() => result.textContent(), '3 of 5', 'the saved view loads its filters');

    // On a saved view: Save keeps the new filters in it.
    await bar.getByRole('button', { name: 'Remove Region' }).click();
    await settles(() => page.getByRole('button', { name: 'Save as new view' }).count(), 1, 'on a saved view, Save as new view and Save');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await settles(() => page.getByRole('button', { name: 'Cancel' }).count(), 0, 'Save keeps the filters in the view');
    await page.getByRole('tab', { name: 'All deals' }).click();
    await page.getByRole('tab', { name: 'DACH pipeline' }).click();
    await settles(() => result.textContent(), '5 of 5', 'the view now has no filters');

    // Add view (+) names a view too; Escape closes it without one.
    await page.getByRole('button', { name: 'Add view' }).click();
    await naming.waitFor();
    await settles(() => nameField.evaluate((el) => el === document.activeElement), true, 'the name field takes the focus');
    await page.keyboard.press('Escape');
    await settles(() => naming.isVisible(), false, 'Escape closes it');
    assert.equal(await tabs.count(), 5);
  },

  'filter bar: the search is a button until it is used; the phrase is edited in its field; × and Escape clear it; an empty one folds away without losing a click': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-filter-bar--playground&viewMode=story`);
    const bar = page.locator('.ds-filter-bar__bar');
    await bar.waitFor();
    const result = page.locator('.ds-filter-bar__result');
    const open = bar.getByRole('button', { name: 'Search deals' });
    const search = bar.getByRole('searchbox', { name: 'Search deals' });
    const focused = (locator) => locator.evaluate((el) => el === document.activeElement);
    assert.equal(await search.count(), 0);
    await open.click();
    await settles(() => focused(search), true, 'the button becomes the field, with the focus in it');

    // The phrase stays in the field, where it is edited.
    await page.keyboard.type('helvetia');
    await settles(() => result.textContent(), '1 of 5');
    await page.keyboard.press('Tab');
    const clear = bar.getByRole('button', { name: 'Clear search' });
    await settles(() => focused(clear), true, 'Tab reaches the ×');
    await page.keyboard.press('Tab');
    await settles(() => search.inputValue(), 'helvetia', 'the field stays while it has a phrase');
    await search.click();
    await search.fill('nord');
    await settles(() => result.textContent(), '1 of 5');
    await clear.click();
    await settles(() => result.textContent(), '5 of 5');
    await settles(() => focused(search), true, 'the × keeps the focus in the field');
    await settles(() => clear.count(), 0);

    // Escape clears a phrase, then folds the field into the button.
    await page.keyboard.type('nord');
    await page.keyboard.press('Escape');
    await settles(() => search.inputValue(), '');
    await page.keyboard.press('Escape');
    await settles(() => focused(open), true, 'the focus goes back to the button');

    // Leaving an empty field folds it; a click on the button next to it still lands.
    await page.keyboard.press('Enter');
    await settles(() => focused(search), true);
    await page.keyboard.press('Tab');
    await settles(() => search.count(), 0, 'Tab out of an empty field folds it');
    await open.click();
    await settles(() => focused(search), true);
    const add = await bar.getByRole('button', { name: 'Add filter' }).boundingBox();
    await page.mouse.move(add.x + add.width - 8, add.y + add.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(100);
    await page.mouse.up();
    await page.getByRole('dialog', { name: 'Add filter' }).waitFor();
    await settles(() => search.count(), 0, 'and the field has folded');
  },

  'filter bar: Add filter opens a field’s values; ticks apply at once as a chip; is / is not, the chip’s ×, Clear all and Cancel; the panels work from the keyboard': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-filter-bar--playground&viewMode=story`);
    const bar = page.locator('.ds-filter-bar__bar');
    await bar.waitFor();
    const result = page.locator('.ds-filter-bar__result');
    const chips = bar.locator('.ds-filter-chip');
    assert.equal(await result.textContent(), '5 of 5');
    assert.equal(await chips.count(), 0);
    assert.equal(await bar.getByRole('button', { name: /^Clear all/ }).count(), 0, 'Clear all only shows with filters on');

    // Add filter → a field → its values, focus in their search.
    await bar.getByRole('button', { name: 'Add filter' }).click();
    const fields = page.getByRole('dialog', { name: 'Add filter' });
    await fields.waitFor();
    await fields.getByRole('option', { name: 'Stage' }).click();
    const stage = page.getByRole('dialog', { name: 'Stage' });
    await stage.waitFor();
    const find = stage.getByRole('combobox', { name: 'Search stages' });
    await settles(() => find.evaluate((el) => el === document.activeElement), true, 'a picked field opens with the focus in its search');
    await settles(() => chips.count(), 1, 'a picked field has a chip before it has a value');

    // Keys: Down, Enter ticks; the chip and the result follow at once.
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    const qualified = stage.getByRole('option', { name: 'Qualified' });
    await settles(() => qualified.getAttribute('data-highlighted'), 'true', 'Down moves through the options');
    await page.keyboard.press('Enter');
    await settles(() => qualified.getAttribute('aria-selected'), 'true', 'Enter ticks an option');
    await settles(() => result.textContent(), '2 of 5', 'the filter applies at once');
    const chipText = () => chips.first().evaluate((el) => [...el.querySelectorAll('.ds-filter-chip__field, .ds-filter-chip__values')].map((x) => x.textContent).join(' ').trim());
    await settles(chipText, 'Stage is Qualified', 'the chip names the field, operator and values');
    await stage.getByRole('option', { name: 'Proposal sent' }).click();
    await settles(() => result.textContent(), '3 of 5', 'a click ticks another option');
    await page.keyboard.type('neg');
    await settles(() => stage.getByRole('option').count(), 1, 'the search keeps the matching options');

    // is not
    await stage.getByRole('button', { name: 'is not' }).click();
    await settles(() => result.textContent(), '2 of 5', '“is not” drops the matching rows');
    await page.keyboard.press('Escape');
    await settles(() => stage.isVisible(), false, 'Escape closes the values');
    await settles(() => chips.first().locator('.ds-filter-chip__field').textContent(), 'Stage is not');

    // The count on Clear all, the chip’s ×, Cancel and Clear all.
    const clear = bar.getByRole('button', { name: /^Clear all/ });
    await settles(() => clear.locator('.ds-button__badge').textContent(), '1', 'Clear all counts the fields on');
    await bar.getByRole('button', { name: 'Remove Stage' }).click();
    await settles(() => bar.getByRole('button', { name: 'Add filter' }).evaluate((el) => el === document.activeElement), true, 'the × gives the focus to Add filter');
    await settles(() => chips.count(), 0, 'the chip’s × removes the filter');
    await settles(() => result.textContent(), '5 of 5');

    await page.getByRole('tab', { name: 'My deals' }).click();
    await settles(chipText, 'Owner is Ana Ruiz', 'a view loads its filters');
    await settles(() => result.textContent(), '3 of 5');
    await settles(() => page.getByRole('button', { name: 'Save view' }).count(), 0, 'nothing to save while the filters match the view');
    await bar.getByRole('button', { name: 'Remove Owner' }).click();
    await settles(() => page.getByRole('button', { name: 'Cancel' }).count(), 1, 'Cancel and Save view appear when they no longer match');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await settles(() => chips.count(), 1, 'Cancel loads the view’s filters again');
    await clear.click();
    await settles(() => chips.count(), 0, 'Clear all drops every filter');
    await settles(() => bar.getByRole('button', { name: 'Add filter' }).evaluate((el) => el === document.activeElement), true, 'and gives the focus to Add filter');

    // Add filter from the keyboard: the search narrows the fields, Enter picks one.
    await bar.getByRole('button', { name: 'Add filter' }).click();
    await fields.waitFor();
    const filterBy = fields.getByRole('combobox', { name: 'Filter by…' });
    await settles(() => filterBy.evaluate((el) => el === document.activeElement), true, 'Add filter opens with the focus in its search');
    await page.keyboard.type('reg');
    await settles(() => fields.getByRole('option').count(), 1);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.getByRole('dialog', { name: 'Region' }).waitFor();
    await settles(chipText, 'Region is', 'Enter picks the field and opens its values');
  },
  'date range picker: a preset selects its days; Compare names the previous period; nothing changes until Apply; two days make a custom range; Cancel drops it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-date-range-picker--playground&viewMode=story`);
    const trigger = page.locator('.ds-popover > .ds-button');
    await trigger.waitFor();
    assert.equal((await trigger.textContent()).trim(), 'Oct 23 – Nov 21, 2026');
    await trigger.click();
    const card = page.getByRole('dialog', { name: 'Date range' });
    await card.waitFor();
    const dates = card.locator('.ds-date-range-picker__dates');
    const length = card.locator('.ds-date-range-picker__length');
    assert.equal(await card.getByRole('button', { name: 'Last 30 days' }).getAttribute('aria-pressed'), 'true');
    await card.getByRole('button', { name: 'Last 7 days' }).click();
    await settles(() => dates.textContent(), 'Nov 15 – Nov 21, 2026', 'a preset selects its days');
    await settles(() => length.textContent(), '7 days');
    await card.getByRole('button', { name: 'Previous period' }).click();
    await settles(() => length.textContent(), '7 days · vs Nov 8 – Nov 14', 'Compare names the previous period');
    assert.equal((await trigger.textContent()).trim(), 'Nov 15 – Nov 21, 2026');
    await card.getByRole('button', { name: 'Apply' }).click();
    await settles(() => trigger.textContent().then((t) => t.trim()), 'Last 7 days · vs previous period', 'Apply closes it and names the preset and the comparison');

    await trigger.click();
    await card.waitFor();
    const day = (iso) => card.locator(`.ds-calendar__day:not([data-outside])[data-day="${iso}"]`);
    await day('2026-11-05').click();
    await settles(() => dates.textContent(), 'Nov 5 – pick an end date', 'the first day starts the range');
    assert.equal(await card.getByRole('button', { name: 'Apply' }).isDisabled(), true, 'Apply waits for the end');
    assert.equal(await card.getByRole('button', { name: 'Custom' }).getAttribute('aria-pressed'), 'true');
    await day('2026-11-12').click();
    await settles(() => dates.textContent(), 'Nov 5 – Nov 12, 2026', 'the second day ends it');
    await settles(() => length.textContent(), '8 days · vs Oct 28 – Nov 4');
    await card.getByRole('button', { name: 'Cancel' }).click();
    await settles(() => trigger.textContent().then((t) => t.trim()), 'Last 7 days · vs previous period', 'Cancel drops the draft');
  },
  'progress tracker: Start ticks the next step and moves on; the count and the bar follow; the header folds it into a small bar that opens again': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-progress-tracker--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Getting started' });
    await card.waitFor();
    const count = card.locator('.ds-progress-tracker__count');
    assert.equal((await count.textContent()).trim(), '2/5');
    await card.getByRole('button', { name: 'Start', exact: true }).click();
    await settles(() => count.textContent().then((t) => t.trim()), '3/5', 'Start ticks the step');
    await settles(() => card.locator('.ds-progress-tracker__step--next .ds-progress-tracker__label').textContent(), 'Summarize priorities', 'the next step offers Start');
    assert.equal(await card.getByRole('progressbar').getAttribute('aria-valuenow'), '3');
    await card.getByRole('button', { name: 'Fold Getting started' }).click();
    const folded = page.getByRole('button', { name: 'Open Getting started' });
    await settles(() => folded.count(), 1, 'the header folds it');
    assert.equal((await page.locator('.ds-progress-tracker__fraction').textContent()).trim(), '3/5');
    await folded.click();
    await settles(() => page.locator('.ds-progress-tracker__steps').count(), 1, 'the folded bar opens it again');
  },
  'setup guide: a ready task ticks and unlocks the next; a finished group strikes through and the next one opens; Edit hides a group from the count; it folds and opens again': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-setup-guide--playground&viewMode=story`);
    const guide = page.getByRole('region', { name: 'Setup guide' });
    await guide.waitFor();
    const count = guide.locator('.ds-setup-guide__progress .ds-setup-guide__count');
    assert.equal(await count.textContent(), '0/6');
    assert.equal(await guide.getByRole('button', { name: 'Invite your teammates to collaborate' }).isDisabled(), true, 'the second task waits');
    for (const name of ['Choose a workspace name', 'Invite your teammates to collaborate', 'Connect your calendar']) {
      const task = guide.getByRole('button', { name });
      await settles(() => task.isDisabled(), false, `${name} is ready`);
      await task.click();
    }
    await settles(() => count.textContent(), '3/6', 'the tasks count');
    await settles(() => guide.locator('.ds-setup-guide__group--done .ds-setup-guide__group-name').textContent(), 'Set up your workspace', 'the finished group strikes through');
    assert.equal(await guide.getByRole('button', { name: 'Set up billing' }).getAttribute('aria-expanded'), 'true', 'the next group opens');
    await guide.getByRole('button', { name: 'Edit' }).click();
    const account = guide.getByRole('checkbox', { name: 'Verify your account' });
    await account.waitFor();
    await account.uncheck();
    await guide.getByRole('button', { name: 'Done' }).click();
    await settles(() => count.textContent(), '3/5', 'a hidden group drops out of the count');
    assert.equal(await guide.locator('.ds-setup-guide__group').count(), 2);
    await guide.getByRole('button', { name: 'Fold' }).click();
    await settles(() => guide.locator('.ds-setup-guide__folded').count(), 1, 'it folds');
    await guide.getByRole('button', { name: 'Open' }).click();
    await settles(() => guide.locator('.ds-setup-guide__groups').count(), 1, 'and opens again');
  },
  'tips panel: a tip’s action takes it (it quiets down and says what happened); the header counts it; Undo brings it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-tips-panel--playground&viewMode=story`);
    const panel = page.getByRole('region', { name: 'Tips' });
    await panel.waitFor();
    const count = panel.locator('.ds-tips-panel__count');
    assert.equal(await count.textContent(), '0/9 done');
    assert.equal(await panel.locator('.ds-tips-panel__more').textContent(), '3 more below');
    await panel.getByRole('button', { name: 'Invite', exact: true }).click();
    await settles(() => count.textContent(), '1/9 done', 'the action takes the tip');
    const taken = panel.locator('.ds-tips-panel__tip--taken');
    await settles(() => taken.locator('.ds-tips-panel__text').textContent(), '3 people invited', 'it says what happened');
    await panel.getByRole('button', { name: 'Undo: Invite your team' }).click();
    await settles(() => count.textContent(), '0/9 done', 'Undo brings it back');
    assert.equal(await taken.count(), 0);
  },
  'stepper form: a taken address says so in place; Continue moves on, Back keeps what was typed; Edit on the review goes back to its step; the last step turns the card into the result': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-stepper-form--playground&viewMode=story`);
    const form = page.locator('.ds-stepper-form').first();
    await form.waitFor();
    const title = form.locator('.ds-stepper-form__body .ds-stepper-form__title');
    const continueButton = form.locator('.ds-stepper-form__footer button[type="submit"]');
    await continueButton.click();
    await settles(() => form.locator('.ds-field__caption--error').textContent(), 'This address is taken. Try northwind-studio.', 'a taken address says so under the field');
    assert.equal((await title.textContent()).trim(), 'Name your workspace', 'it stays on the step');
    const url = form.getByRole('textbox', { name: 'Workspace URL' });
    await url.fill('northwind-studio');
    await continueButton.click();
    await settles(() => title.textContent().then((t) => t.trim()), 'Invite your team', 'Continue moves on');
    assert.equal(await form.locator('.ds-stepper__item--complete').count(), 1, 'the first step is done');
    await form.getByRole('button', { name: 'Back' }).click();
    await settles(() => title.textContent().then((t) => t.trim()), 'Name your workspace');
    assert.equal(await url.inputValue(), 'northwind-studio', 'Back keeps what was typed');
    await continueButton.click();
    await settles(() => title.textContent().then((t) => t.trim()), 'Invite your team');
    await continueButton.click();
    await settles(() => title.textContent().then((t) => t.trim()), 'Pick a plan');
    await form.locator('.ds-field--card').first().click();
    await continueButton.click();
    await settles(() => title.textContent().then((t) => t.trim()), 'Review and create');
    await settles(() => form.locator('.ds-stepper-form__row:nth-child(3) .ds-stepper-form__value').textContent(), 'Free', 'the review names the plan picked');
    await form.getByRole('button', { name: 'Edit plan' }).click();
    await settles(() => title.textContent().then((t) => t.trim()), 'Pick a plan', 'Edit goes back to its step');
    await continueButton.click();
    await settles(() => continueButton.textContent().then((t) => t.trim()), 'Create workspace');
    await continueButton.click();
    await settles(() => page.locator('.ds-stepper-form__result .ds-stepper-form__title').first().textContent(), 'Northwind is ready', 'the card becomes the result');
  },
  'dropzone: Retry finishes a failed file, × removes one, the footer counts and Clear empties it; picked files get rows': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-dropzone--playground&viewMode=story`);
    const zone = page.locator('.ds-dropzone').first();
    await zone.waitFor();
    const count = zone.locator('.ds-dropzone__count');
    const rows = zone.locator('.ds-dropzone__file');
    assert.equal(await count.textContent(), '2 of 4 uploaded');
    await zone.getByRole('button', { name: 'Retry Budget-2027.xlsx' }).click();
    await settles(() => count.textContent(), '3 of 4 uploaded', 'Retry finishes it');
    await zone.getByRole('button', { name: 'Remove Product-Demo.mp4' }).click();
    await settles(() => rows.count(), 3, '× removes the row');
    await settles(() => count.textContent(), '3 of 3 uploaded');
    await zone.locator('.ds-dropzone__input').setInputFiles([{ name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') }]);
    await settles(() => rows.count(), 4, 'a picked file gets a row');
    await settles(() => zone.locator('.ds-dropzone__file:nth-child(4) .ds-attachment__title').textContent(), 'notes.pdf');
    await zone.getByRole('button', { name: 'Clear' }).click();
    await settles(() => rows.count(), 0, 'Clear empties the list');
    assert.equal(await zone.getByRole('button', { name: 'browse' }).count(), 1, 'browse stays');
  },
  'integration picker: Up and Down move from the search, Enter connects and the service moves up; its switch disconnects it; a search with no match offers to ask for one': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-integration-picker--playground&viewMode=story`);
    const search = page.getByRole('combobox', { name: 'Search integrations' });
    await search.waitFor();
    const title = page.locator('.ds-integration-picker__title');
    const count = page.locator('.ds-integration-picker__footer > [aria-live]');
    const names = (part) => page.getByRole('group', { name: part, exact: true }).locator('.ds-integration-picker__name').allTextContents();
    const focused = () => search.evaluate((el) => el === document.activeElement);
    assert.equal(await count.textContent(), '3 of 7 connected');
    assert.equal(await title.textContent(), 'Acme + Notion');
    await search.focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
    await settles(() => title.textContent(), 'Acme + Figma', 'Down moves to the next part of the list');
    const active = () => search.evaluate((el) => document.getElementById(el.getAttribute('aria-activedescendant'))?.querySelector('.ds-integration-picker__name')?.textContent);
    assert.equal(await active(), 'Figma');
    assert.equal(await page.getByRole('switch').count(), 0, 'a service that is not connected has no switch');
    await page.keyboard.press('Enter');
    await settles(() => count.textContent(), '4 of 7 connected', 'Enter connects it');
    assert.deepEqual(await names('Connected'), ['Notion', 'Slack', 'GitHub', 'Figma']);
    assert.equal(await title.textContent(), 'Acme + Figma', 'it stays in focus');
    await page.getByRole('switch', { name: 'Acme + Figma' }).click();
    await settles(() => count.textContent(), '3 of 7 connected', 'the switch disconnects it');
    assert.equal(await focused(), true, 'the switch is gone, so the search has the focus');
    await page.getByRole('option', { name: 'Trello' }).click();
    await settles(() => title.textContent(), 'Acme + Trello', 'a click picks one');
    await page.getByRole('button', { name: 'Connect Trello' }).click();
    await settles(() => count.textContent(), '4 of 7 connected', 'Connect connects it');
    await page.getByRole('button', { name: 'Explore integration' }).focus();
    await page.keyboard.press('Control+/');
    await settles(focused, true, 'Ctrl+/ goes back to the search');
    await search.fill('files');
    await settles(() => page.getByRole('option').count(), 2, 'the search looks through what they are for');
    await search.fill('zap');
    await settles(() => page.getByRole('status').textContent(), 'No integrations match “zap”');
    assert.equal(await search.getAttribute('aria-expanded'), 'false');
    await page.getByRole('button', { name: 'Request an integration' }).click();
    await settles(() => page.getByRole('option').count(), 7, 'asking clears the search in this story');
  },
  'integration settings: a change shows the save bar, a wrong address holds Save back, Discard and Save drop it, the switch pauses the fields': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-integration-settings--playground&viewMode=story`);
    const card = page.getByRole('form', { name: 'Slack workspace' });
    await card.waitFor();
    const bar = card.locator('.ds-integration-settings__save');
    const address = card.getByRole('textbox', { name: 'Workspace address' });
    const onCard = () => card.evaluate((el) => el === document.activeElement);
    assert.equal(await bar.count(), 0);
    await address.fill('acme slack');
    await settles(() => card.getByRole('status').textContent(), 'Fix the address to save');
    assert.equal(await card.getByRole('button', { name: 'Save' }).isDisabled(), true);
    assert.equal(await address.getAttribute('aria-invalid'), 'true');
    assert.equal(await card.locator('.ds-field__caption--error').textContent(), 'An address has no spaces. Try acme-slack.slack.com.');
    await address.press('Enter');
    assert.equal(await bar.count(), 1, 'Enter does not save a wrong value');
    await card.getByRole('button', { name: 'Discard' }).click();
    await settles(() => address.inputValue(), 'acme.slack.com', 'Discard brings the saved value back');
    await settles(() => bar.count(), 0, 'and the bar goes');
    assert.equal(await onCard(), true, 'the focus stays on the card');
    await address.fill('north.slack.com');
    await settles(() => card.getByRole('status').textContent(), 'Unsaved changes');
    await card.getByRole('button', { name: 'Save' }).click();
    await settles(() => bar.count(), 0, 'Save saves');
    assert.equal(await address.inputValue(), 'north.slack.com');
    const key = card.getByRole('textbox', { name: 'Bot token' });
    assert.equal(await key.inputValue(), 'xoxb-••••••••••••3f9a');
    await card.getByRole('button', { name: 'Regenerate' }).click();
    await settles(() => key.inputValue(), 'xoxb-sample-key-81c4', 'a new key shows in full');
    await card.getByRole('switch', { name: 'Slack workspace' }).click();
    await settles(() => address.isDisabled(), true, 'paused, the fields are off');
    assert.equal(await card.locator('.ds-integration-settings__status').textContent(), 'Paused – nothing is sent to Slack');
    assert.equal(await key.inputValue(), 'xoxb-••••••••••••81c4', 'and the new key is hidden');
  },

  'comment thread: the result folds open to the changes and Undo takes it back; typing @ suggests who to ask (arrows, Enter picks, Escape closes); a reply that asks @Atlas sets it to work; Resolve becomes Reopen': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-comment-thread--playground&viewMode=story`);
    const thread = page.getByRole('region', { name: 'Comment' });
    await thread.waitFor();
    const result = thread.getByRole('button', { name: 'Edit completed' });
    assert.equal(await result.getAttribute('aria-expanded'), 'false');
    await result.click();
    await settles(() => result.getAttribute('aria-expanded'), 'true', 'the result opens');
    assert.equal(await thread.locator('.ds-comment-thread__changes li').count(), 3);
    await thread.getByRole('button', { name: 'Undo edit' }).click();
    await settles(() => thread.locator('.ds-comment-thread__text').last().textContent(), 'Undid the edit: the pricing page is as it was.', 'Undo takes the edit back');
    const reply = thread.getByRole('combobox', { name: 'Reply' });
    await reply.click();
    await reply.pressSequentially('Thanks @');
    const list = thread.getByRole('listbox', { name: 'People to ask' });
    await settles(() => list.getByRole('option').count(), 2, 'an @ lists the people');
    await reply.pressSequentially('Le');
    await settles(() => list.getByRole('option', { selected: true }).locator('.ds-comment-thread__mention-name').textContent(), 'Lena Lindqvist', 'the best match is first and highlighted');
    await reply.press('ArrowDown');
    await settles(() => list.getByRole('option', { selected: true }).locator('.ds-comment-thread__mention-name').textContent(), 'Atlas', 'arrows move the highlight');
    assert.equal(await reply.getAttribute('aria-activedescendant'), await list.getByRole('option', { selected: true }).getAttribute('id'));
    await reply.press('Escape');
    await settles(() => list.count(), 0, 'Escape closes the list');
    await reply.pressSequentially(' @At');
    await settles(() => list.count(), 1, 'a new @ opens it again');
    await reply.press('Enter');
    await settles(() => reply.inputValue(), 'Thanks @Le @Atlas ', 'Enter puts the name in');
    await settles(() => list.count(), 0);
    await reply.pressSequentially('please check the FAQ too');
    await reply.press('Enter');
    await settles(() => thread.locator('.ds-comment-thread__working').last().textContent(), 'On it…', 'asking @Atlas sets it to work');
    assert.equal(await reply.inputValue(), '', 'the reply empties');
    assert.equal(await thread.locator('.ds-comment-thread__count').textContent(), '4 messages');
    // A reply typed and sent before the page renders still empties the field.
    await reply.evaluate((el) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, 'Looks good'); // as typing does, also for React
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.form.requestSubmit();
    });
    await settles(() => thread.locator('.ds-comment-thread__count').textContent(), '5 messages', 'a reply sent before a render lands');
    await settles(() => reply.inputValue(), '', 'and the field empties');
    await thread.getByRole('button', { name: 'Resolve' }).click();
    await settles(() => thread.getByRole('button', { name: 'Reopen' }).count(), 1, 'Resolve becomes Reopen');
    assert.equal(await thread.evaluate((el) => el.classList.contains('ds-comment-thread--resolved')), true);
  },
  'comments panel: tabs show questions or edits and the Edits count follows what waits; Run edit applies it and Undo takes it back; a new /edit comment lands on top': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-comments-panel--playground&viewMode=story`);
    const panel = page.getByRole('region', { name: 'Comments' });
    await panel.waitFor();
    const comments = panel.locator('.ds-comments-panel__comment');
    const edits = panel.getByRole('tab', { name: /^Edits/ });
    assert.equal(await comments.count(), 4);
    assert.equal(await edits.textContent(), 'Edits2');
    await panel.getByRole('tab', { name: 'Questions' }).click();
    await settles(() => comments.count(), 2, 'Questions shows the comments that are not /edit');
    await edits.click();
    await settles(() => comments.count(), 2, 'Edits shows the /edit comments');
    await panel.getByRole('button', { name: 'Run edit' }).first().click();
    await settles(() => panel.getByRole('status').first().textContent(), 'Applied · 12 changes', 'Run edit applies it');
    await settles(() => edits.textContent(), 'Edits1', 'and the count drops');
    await panel.getByRole('button', { name: 'Undo', exact: true }).click();
    await settles(() => edits.textContent(), 'Edits2', 'Undo takes it back');
    await panel.getByRole('tab', { name: 'All' }).click();
    const field = panel.getByRole('textbox', { name: 'Comment' });
    await field.fill('/edit Make the hero shorter');
    await field.press('Enter');
    await settles(() => comments.first().locator('.ds-comments-panel__text').textContent(), 'Make the hero shorter', 'a new comment lands on top');
    assert.equal(await comments.first().locator('.ds-badge').textContent(), '/edit');
    await settles(() => edits.textContent(), 'Edits3');
    await settles(() => field.inputValue(), '', 'the composer empties');
    // A comment typed and sent before the page renders still empties the field.
    await field.evaluate((el) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, 'Nice'); // as typing does, also for React
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.form.requestSubmit();
    });
    await settles(() => comments.first().locator('.ds-comments-panel__text').textContent(), 'Nice', 'a comment sent before a render lands');
    await settles(() => field.inputValue(), '', 'and the field empties');
  },
  'notification stack: the newest notice in front with a counter; pointing fans the stack out; dismissing takes a notice off and moves the counter': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-notification-stack--playground&viewMode=story`);
    const stack = page.getByRole('region', { name: 'Notifications' });
    await stack.waitFor();
    const notices = stack.locator('.ds-notification-stack__notice');
    assert.equal(await notices.count(), 1);
    assert.equal(await stack.locator('.ds-notification-stack__position').textContent(), '1 of 3');
    assert.equal(await stack.locator('.ds-notification-stack__behind').count(), 2);
    await stack.hover();
    await settles(() => notices.count(), 3, 'pointing at the stack fans it out');
    assert.equal(await stack.locator('.ds-notification-stack__position').count(), 0);
    await page.mouse.move(2, 2);
    await settles(() => notices.count(), 1, 'and it folds back when the pointer leaves');
    await stack.getByRole('button', { name: 'Dismiss' }).focus();
    await settles(() => notices.count(), 3, 'focus fans it out too');
    await page.keyboard.press('Shift+Tab');
    await settles(() => notices.count(), 1, 'and it folds back when focus leaves');
    await stack.hover();
    await settles(() => notices.count(), 3);
    await stack.getByRole('button', { name: 'Dismiss' }).first().click();
    await settles(() => notices.count(), 2, 'Dismiss takes the notice off');
    await settles(() => page.evaluate(() => document.activeElement?.closest('.ds-notification-stack__notice')?.querySelector('.ds-notification-stack__title')?.textContent), 'Scheduled maintenance', 'and focus goes to the next notice');
    await page.mouse.move(2, 2);
    assert.equal(await notices.count(), 2, 'focus keeps the stack fanned out');
    await page.keyboard.press('Shift+Tab');
    await settles(() => stack.locator('.ds-notification-stack__position').textContent(), '2 of 3', 'the counter moves on');
    assert.equal(await stack.locator('.ds-notification-stack__behind').count(), 1);
    assert.equal(await stack.locator('.ds-notification-stack__title').textContent(), 'Scheduled maintenance');
  },

  'reaction bar: pressing a reaction gives it (pressed, count up), pressing again takes it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-reaction-bar--playground&viewMode=story`);
    const bar = page.getByRole('group', { name: 'Reactions' });
    await bar.waitFor();
    const like = bar.getByRole('button', { name: /^Like/ });
    assert.equal(await like.getAttribute('aria-pressed'), 'false');
    assert.equal(await like.getAttribute('aria-label'), 'Like, 24');
    await like.click();
    await settles(() => like.getAttribute('aria-pressed'), 'true', 'a press gives the reaction');
    assert.equal(await like.textContent(), '25');
    await like.press('Space');
    await settles(() => like.getAttribute('aria-pressed'), 'false', 'Space takes it back');
    assert.equal(await like.getAttribute('aria-label'), 'Like, 24');
    assert.equal(await bar.getByRole('button', { name: 'Share' }).getAttribute('aria-pressed'), null);
  },

  'profile menu: the trigger opens the menu with the account, the items and Log out; arrows move; Escape closes it back to the trigger': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-profile-menu--playground&viewMode=story`);
    const trigger = page.getByRole('button', { name: 'Tomek Ortiz' });
    await trigger.waitFor();
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    const menu = page.getByRole('menu', { name: 'Tomek Ortiz' });
    await settles(() => menu.isVisible(), true, '↓ opens the menu');
    await settles(() => page.evaluate(() => document.activeElement?.textContent?.trim()), 'ONTomek Ortiztomek@studio.dev', 'the account takes focus first');
    await page.keyboard.press('ArrowDown');
    await settles(() => page.evaluate(() => document.activeElement?.querySelector('.ds-dropdown__text')?.textContent), 'Profile', '↓ moves to the first item');
    await page.keyboard.press('End');
    await settles(() => page.evaluate(() => document.activeElement?.querySelector('.ds-dropdown__text')?.textContent), 'Log out', 'End moves to Log out');
    await page.keyboard.press('Escape');
    await settles(() => trigger.getAttribute('aria-expanded'), 'false', 'Escape closes the menu');
    await settles(() => page.evaluate(() => document.activeElement?.classList.contains('ds-profile-menu__trigger')), true, 'focus goes back to the trigger');
    await trigger.click();
    await settles(() => menu.isVisible(), true, 'a click opens it');
    await menu.getByRole('menuitem', { name: /Settings/ }).click();
    await settles(() => trigger.getAttribute('aria-expanded'), 'false', 'picking an item closes it');
  },

  'preflight checks: a failure holds Run back; Check again runs the checks (busy, Run waits); Cancel brings the result back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-preflight-checks--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Preflight' });
    await card.waitFor();
    const run = card.getByRole('button', { name: 'Run', exact: true });
    assert.equal(await run.isDisabled(), true, 'a failed check holds Run back');
    assert.equal(await card.getByRole('status').textContent(), 'Fix 1 check to run');
    assert.equal(await card.getByRole('img', { name: 'Failed' }).count(), 1);
    await card.getByRole('button', { name: 'Check again' }).click();
    await settles(() => card.getAttribute('aria-busy'), 'true', 'Check again runs the checks');
    assert.equal(await card.getByRole('status').textContent(), 'Checking 3 of 5…');
    assert.equal(await run.isDisabled(), true, 'Run waits for the checks');
    await card.getByRole('button', { name: 'Cancel' }).click();
    await settles(() => card.getByRole('status').textContent(), 'Fix 1 check to run', 'Cancel brings the result back');
  },

  'policy block: Ask for an exception says who has it; Cancel request takes the ask back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-policy-block--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Blocked by a policy' });
    await card.waitFor();
    assert.equal(await card.getByRole('status').count(), 0);
    await card.getByRole('button', { name: 'Ask for an exception' }).click();
    await settles(() => card.getByRole('status').count(), 1, 'the ask goes out');
    assert.equal(await card.locator('.ds-policy-block__status-text').textContent(), 'Waiting for Dana Kim (Marketing)');
    assert.equal(await card.getByRole('img', { name: 'Waiting' }).count(), 1);
    assert.equal(await card.getByRole('button', { name: 'Keep as draft' }).count(), 0);
    await card.getByRole('button', { name: 'Cancel request' }).click();
    await settles(() => card.getByRole('button', { name: 'Ask for an exception' }).count(), 1, 'Cancel request takes it back');
    assert.equal(await card.getByRole('status').count(), 0);
  },

  'guardrail hits: the switch filters by what was done; a hit opens to its words; Not a hit stops it counting, Undo brings it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-guardrail-hits--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Guardrail hits' });
    await card.waitFor();
    const hits = card.locator('.ds-guardrail-hits__hit');
    const shown = card.locator('.ds-guardrail-hits__shown');
    assert.equal(await hits.count(), 5);
    assert.equal(await card.getByRole('button', { name: 'All 37' }).getAttribute('aria-pressed'), 'true');
    await card.getByRole('button', { name: 'Blocked 9' }).click();
    await settles(() => hits.count(), 2, 'Blocked shows the blocked hits');
    assert.equal(await shown.textContent(), '2 of 9');
    await card.getByRole('button', { name: 'All 37' }).click();
    await settles(() => hits.count(), 5, 'All shows them all');
    const first = card.locator('.ds-guardrail-hits__toggle').first();
    assert.equal(await first.getAttribute('aria-expanded'), 'false');
    await first.click();
    await settles(() => first.getAttribute('aria-expanded'), 'true', 'a click opens the hit');
    assert.equal(await card.locator('.ds-guardrail-hits__match').first().textContent(), '4242 4242 4242 4242');
    assert.equal(await card.locator(`[id="${await first.getAttribute('aria-controls')}"]`).count(), 1, 'the hit controls its details');
    await card.getByRole('button', { name: 'Not a hit', exact: true }).click();
    await settles(() => card.getByRole('button', { name: 'All 36' }).count(), 1, 'a hit marked Not a hit stops counting');
    assert.equal(await shown.textContent(), '5 of 36');
    await card.getByRole('button', { name: 'Undo', exact: true }).click();
    await settles(() => card.getByRole('button', { name: 'All 37' }).count(), 1, 'Undo brings it back');
    await first.press('Enter');
    await settles(() => first.getAttribute('aria-expanded'), 'false', 'Enter closes it');
  },

  'injection warning: Skip folds it to a line and focus follows; Undo brings the choice back; Read it folds it too': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-injection-warning--playground&viewMode=story`);
    const card = page.locator('.ds-injection-warning');
    await card.waitFor();
    assert.equal(await page.getByRole('region', { name: 'This page tries to give the agent orders' }).count(), 1);
    assert.equal(await card.getByRole('img', { name: 'Needs you' }).count(), 1);
    await card.getByRole('button', { name: 'Skip this page' }).click();
    await settles(() => card.getByRole('status').count(), 1, 'Skip folds the card to a line');
    assert.equal(await card.getByRole('status').textContent(), 'Skipped crm-compare.io/blog/pricing-2026. The agent goes on with 3 other pages.');
    const undo = card.getByRole('button', { name: 'Undo' });
    await settles(() => undo.evaluate((el) => el === document.activeElement), true, 'focus moves to Undo');
    await undo.press('Enter');
    await settles(() => card.getByRole('button', { name: 'Skip this page' }).count(), 1, 'Undo brings the choice back');
    await settles(() => card.getByRole('button', { name: 'Skip this page' }).evaluate((el) => el === document.activeElement), true, 'focus moves to Skip');
    await card.getByRole('button', { name: 'Read it, ignore its orders' }).click();
    await settles(() => card.getByRole('img', { name: 'Read, orders ignored' }).count(), 1, 'Read it folds the card');
  },

  'change preview: a checkbox leaves a record out and the count follows; Apply folds it, Undo brings it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-change-preview--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Update 3 customer records' });
    await card.waitFor();
    const count = card.locator('.ds-change-preview__count');
    assert.equal(await count.textContent(), '4 changes');
    assert.equal(await card.getByRole('button', { name: 'Apply 4 changes' }).count(), 1);
    await card.getByRole('checkbox', { name: 'Include Globex SA' }).click();
    await settles(() => count.textContent(), '3 of 4 changes', 'leaving Globex out drops its change');
    assert.equal(await card.locator('.ds-change-preview__record--left .ds-change-preview__fields-count').textContent(), 'Left out');
    await card.getByRole('button', { name: 'Apply 3 changes' }).click();
    await settles(() => card.getByRole('status').count(), 1, 'Apply folds the card');
    assert.equal(await card.getByRole('status').textContent(), 'Updated 2 customer records, 3 changes');
    const undo = card.getByRole('button', { name: 'Undo' });
    await settles(() => undo.evaluate((el) => el === document.activeElement), true, 'focus moves to Undo');
    await undo.click();
    await settles(() => card.getByRole('button', { name: 'Apply 3 changes' }).count(), 1, 'Undo brings the preview back');
  },

  'agent terminal: Esc in the well denies and the agent replies; Run starts the command and focus moves to Stop': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-terminal--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Terminal' });
    await card.waitFor();
    assert.equal(await card.locator('.ds-agent-terminal__state').textContent(), '1 waiting');
    await card.getByRole('checkbox', { name: 'Don’t ask again for this command' }).click();
    assert.equal(await card.getByRole('checkbox', { name: 'Don’t ask again for this command' }).isChecked(), true);
    await card.locator('.ds-agent-terminal__command--waiting').click({ position: { x: 4, y: 4 } });
    await page.keyboard.press('Escape');
    await settles(() => card.locator('.ds-agent-terminal__state').textContent(), 'Denied', 'Esc denies the command');
    assert.equal(await card.locator('.ds-agent-terminal__reply').textContent(), 'Okay, I won’t touch production. Should I run the migrations on staging first?');
    await settles(() => card.evaluate((el) => el === document.activeElement), true, 'focus moves to the card');

    await page.goto(`${base}/iframe.html?id=patterns-agent-terminal--waiting&viewMode=story`);
    const next = page.getByRole('region', { name: 'Terminal' });
    await next.getByRole('button', { name: /^Run/ }).click();
    await settles(() => next.locator('.ds-agent-terminal__state').textContent(), 'Running', 'Run starts the command');
    const stop = next.getByRole('button', { name: 'Stop' });
    await settles(() => stop.evaluate((el) => el === document.activeElement), true, 'focus moves to Stop');
    await stop.click();
    await settles(() => next.locator('.ds-agent-terminal__state').textContent(), 'Failed', 'Stop ends the run');

    await page.goto(`${base}/iframe.html?id=patterns-agent-terminal--two-waiting&viewMode=story`);
    const queue = page.getByRole('region', { name: 'Terminal' });
    const wells = queue.locator('.ds-agent-terminal__command--waiting');
    await wells.first().waitFor();
    assert.equal(await queue.locator('.ds-agent-terminal__state').textContent(), '2 waiting');
    await wells.nth(1).click({ position: { x: 4, y: 4 } });
    await page.keyboard.press('Escape');
    await settles(() => queue.locator('.ds-agent-terminal__command--denied .ds-agent-terminal__text').textContent(), '$ npm publish --tag next', 'Esc denies the command of its own well');
    await settles(() => wells.evaluate((el) => el === document.activeElement), true, 'focus moves to the command still waiting');
    assert.equal(await wells.locator('.ds-agent-terminal__text').textContent(), '$ npm run migrate -- --env=production');
    await page.keyboard.press('Enter');
    await settles(() => queue.getByRole('button', { name: 'Stop' }).evaluate((el) => el === document.activeElement), true, 'Enter runs it and focus moves to Stop');
  },

  'run logs: new lines are followed until the log is scrolled or paused; level, search and Esc filter; C copies, details open': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-run-logs--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Logs' });
    const log = card.getByRole('log');
    await log.waitFor();
    const note = card.locator('.ds-run-logs__note');
    const lines = log.locator('.ds-run-logs__line');
    const atEnd = () => log.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight <= 1);
    await settles(atEnd, true, 'the log opens on its newest line');
    const before = await lines.count();
    const stream = page.getByRole('button', { name: 'Stream new lines' });
    await stream.click();
    await settles(async () => (await lines.count()) > before, true, 'lines arrive');
    await settles(atEnd, true, 'the newest line stays in view');
    await log.evaluate((el) => (el.scrollTop = 0));
    await settles(async () => /^Paused at 12:04:\d\d · [1-9]\d* new lines?$/.test(await note.textContent()), true, 'scrolling up pauses, and the footer counts what arrives');
    assert.equal(await log.evaluate((el) => el.scrollTop), 0, 'a paused log stays where it was');
    await stream.click();
    await card.getByRole('button', { name: 'Jump to latest' }).click();
    await settles(() => note.textContent(), 'Following the newest line', 'Jump to latest follows again');
    await settles(atEnd, true, 'and shows the newest line');
    await settles(() => lines.last().evaluate((el) => el === document.activeElement), true, 'focus moves to the newest line');
    await page.keyboard.press('Home');
    await settles(() => lines.first().evaluate((el) => el === document.activeElement), true, 'Home moves to the first line');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('c');
    await settles(() => card.getByRole('status').textContent(), 'Line copied', 'C copies the line');
    await settles(() => lines.nth(1).locator('.ds-badge').textContent(), 'Copied', 'the copied line says so');
    await settles(() => card.getByRole('status').textContent(), '', 'and stops saying so');

    const field = card.getByRole('textbox', { name: 'Filter lines' });
    await field.fill('PAGE=42');
    await settles(() => lines.count(), 2, 'the search leaves the lines that match, in any case');
    assert.deepEqual(await log.locator('mark').allTextContents(), ['page=42', 'page=42']);
    await field.press('Escape');
    await settles(() => field.inputValue(), '', 'Esc clears the search');
    await card.getByRole('button', { name: /^Error/ }).click();
    const first = lines.first();
    await settles(() => first.getAttribute('aria-expanded'), 'false', 'a level filter lets lines open');
    await first.press('Enter');
    await settles(() => first.getAttribute('aria-expanded'), 'true', 'Enter opens a line');
    await settles(() => log.locator('.ds-run-logs__detail').first().textContent(), 'at upsertContacts (sync/write.ts:88)', 'its details show');
    await field.fill('timeout');
    await settles(() => card.locator('.ds-run-logs__empty-title').textContent(), 'No error lines match “timeout”', 'no match says so');
    await card.getByRole('button', { name: 'Clear filters' }).click();
    await settles(() => field.evaluate((el) => el.value === '' && el === document.activeElement), true, 'Clear filters empties the search and moves to it');
    await settles(() => card.getByRole('button', { name: /^All/ }).getAttribute('aria-pressed'), 'true', 'and shows every level');
  },

  'session replay: the slider moves by keys and by dragging, a step can be picked, Play runs to the end and Replay starts over': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-session-replay--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Replay' });
    const slider = card.getByRole('slider', { name: 'Timeline' });
    await slider.waitFor();
    const position = card.locator('.ds-session-replay__position');
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await settles(() => slider.getAttribute('aria-valuetext'), 'Step 2 of 23, list_tools, 00:03', 'the arrow moves by a step');
    const box = await slider.boundingBox();
    await page.mouse.move(box.x + 4, box.y + 12);
    await page.mouse.down();
    await page.mouse.move(box.x + (box.width * 17.5) / 23, box.y + 12, { steps: 4 });
    await page.mouse.up();
    await settles(() => position.textContent(), 'Step 18 of 23', 'dragging moves the playhead');
    assert.equal(await slider.getAttribute('aria-valuetext'), 'Step 18 of 23, send_email, failed, 02:58');
    await card.getByRole('button', { name: 'Open in logs' }).waitFor();
    await card.getByRole('button', { name: /Group by customer|Draft the reminder email/ }).first().click();
    await settles(() => position.textContent(), 'Step 16 of 23', 'a step in the list can be picked');
    assert.equal(await card.locator('.ds-session-replay__steps button').count(), 6);
    await slider.focus();
    await page.keyboard.press('End');
    await settles(() => position.textContent(), 'Step 23 of 23', 'End goes to the last step');
    await page.keyboard.press('ArrowLeft');
    await card.getByRole('button', { name: '2×' }).click();
    await card.getByRole('button', { name: 'Play', exact: true }).click();
    await settles(() => card.getByRole('button', { name: 'Pause' }).count(), 1, 'Play turns into Pause');
    const replay = card.getByRole('button', { name: 'Replay', exact: true });
    await replay.waitFor();
    assert.equal(await position.textContent(), 'Step 23 of 23', 'it plays to the end and stops');
    await replay.click();
    await settles(() => card.getByRole('button', { name: 'Pause' }).evaluate((el) => el === document.activeElement), true, 'Replay plays from the start and keeps the focus');
    await settles(async () => /^Step [12] of 23$/.test(await position.textContent()), true, 'from the first step');
    await slider.focus();
    await page.keyboard.press('Space');
    await settles(() => card.getByRole('button', { name: 'Play', exact: true }).count(), 1, 'Space pauses');
  },

  'retry timeline: Resume counts down, a try starts and fails, Retry now skips the wait, the fourth recovers; a node shows its error': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-retry-timeline--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Retries' });
    const title = card.locator('.ds-retry-timeline__details-title');
    const note = card.locator('.ds-retry-timeline__note');
    await title.waitFor();
    assert.equal(await title.textContent(), 'Attempt 2 · Timed out');
    await card.getByRole('radio', { name: /^Attempt 2/ }).focus();
    await page.keyboard.press('ArrowLeft');
    await settles(() => title.textContent(), 'Attempt 1 · 429 Too Many Requests', 'the arrow picks the try before');
    assert.equal(await card.getByRole('radio', { name: /^Attempt 1/ }).getAttribute('aria-checked'), 'true');
    await card.getByRole('button', { name: 'Resume' }).click();
    await settles(async () => /^Next try in [1-4] s$/.test(await note.textContent()), true, 'Resume counts down');
    const hold = card.getByRole('button', { name: 'Hold' });
    // The countdown takes 4 s and each try 1.5 s, longer than settles() waits.
    await note.getByText('Attempt 3 is running').waitFor();
    assert.equal(await card.getByRole('button', { name: 'Retry now' }).isDisabled(), true);
    await note.getByText(/^Next try in [78] s$/).waitFor();
    assert.equal(await title.textContent(), 'Attempt 3 · Timed out', 'the last finished try shows');
    await card.getByRole('button', { name: 'Retry now' }).click();
    await settles(() => note.textContent(), 'Attempt 4 is running', 'Retry now skips the wait');
    await settles(() => hold.evaluate((el) => el === document.activeElement), true, 'focus moves to Hold');
    await title.getByText('Recovered on attempt 4').waitFor();
    await settles(() => card.locator('.ds-retry-timeline__details').evaluate((el) => el === document.activeElement), true, 'focus moves to the result');
    assert.equal(await card.getByRole('status').textContent(), 'Recovered on attempt 4');
    await page.goto(`${base}/iframe.html?id=patterns-retry-timeline--gave-up&viewMode=story`);
    await page.getByRole('button', { name: 'Use fallback' }).waitFor();

    // The countdown takes 4 s; the app never starts the try.
    await page.goto(`${base}/iframe.html?id=patterns-retry-timeline--slow-start&viewMode=story`);
    const slow = page.getByRole('region', { name: 'Retries' });
    await slow.locator('.ds-retry-timeline__note').getByText('Next try in 0 s').waitFor();
    await page.getByText('Tries asked for: 1').waitFor();
    await page.waitForTimeout(1500);
    assert.equal(await slow.locator('.ds-retry-timeline__note').textContent(), 'Next try in 0 s', 'the countdown stops at 0');
    assert.equal(await page.getByText(/^Tries asked for:/).textContent(), 'Tries asked for: 1', 'and asks for the try once');
  },

  'cost estimate: a model counts the figures to its own; a run above the credits waits, Top up lets it go and focuses Run': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-cost-estimate--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Estimate' });
    const cost = card.locator('.ds-cost-estimate__value').nth(1).locator('[aria-hidden]');
    const run = card.locator('.ds-cost-estimate__footer .ds-button').last();
    await run.waitFor();
    assert.equal(await cost.textContent(), '$4.40');
    await card.getByText('Small', { exact: true }).click();
    await settles(() => cost.textContent(), '$1.05', 'the cost counts to the small model');
    assert.equal(await run.textContent(), 'Run for ~$1.05');
    assert.match(await card.locator('.ds-cost-estimate__hint').textContent(), /^Small scored 82%/);
    await card.getByText('Large', { exact: true }).click();
    await page.getByRole('button', { name: 'Ten times the tickets' }).click();
    await settles(() => run.isDisabled(), true, 'Run waits for the estimate');
    assert.equal(await card.locator('.ds-cost-estimate__note').textContent(), 'Counting tokens in 12,400 tickets…');
    // The estimate takes 1.5 s.
    await card.getByText('$2.00 more than you have left').waitFor();
    assert.equal(await run.isDisabled(), true, 'Run waits for the credits');
    await card.getByRole('button', { name: 'Top up' }).click();
    await settles(() => run.evaluate((el) => el === document.activeElement), true, 'focus moves to Run');
    assert.equal(await card.locator('.ds-cost-estimate__left').textContent(), '$44.00 of $92.00 left');
    await page.keyboard.press('Enter');
    await settles(() => card.locator('.ds-cost-estimate__left').textContent(), '$44.00 of $48.00 left', 'the run takes its price');
  },

  'token budget: the alert moves by keys and recolours the bars, Teams sums them, days add up until shares are over': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-token-budget--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Token budget' });
    const status = card.getByRole('status');
    await status.waitFor();
    assert.equal(await status.textContent(), '1 agent past the alert');
    await card.getByRole('slider', { name: 'Alert at' }).focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft');
    await settles(() => card.locator('.ds-token-budget__alert-row strong').textContent(), '55%', 'the arrows move the alert');
    await settles(() => status.textContent(), '2 agents past the alert', 'another agent passes it');
    assert.equal(await card.locator('.ds-token-budget__row--alert').count(), 2);
    assert.equal(await card.getByRole('meter', { name: 'support-bot' }).getAttribute('aria-valuetext'), '1.2M of 2M, 60%, past the alert');
    await card.getByText('Teams', { exact: true }).click();
    await settles(() => card.locator('.ds-token-budget__row').count(), 3, 'a block per team');
    assert.equal(await status.textContent(), '2 teams past the alert');
    await card.getByText('Agents', { exact: true }).click();
    const next = page.getByRole('button', { name: 'Next day' });
    for (let i = 0; i < 5; i++) await next.click();
    await settles(() => status.textContent(), '4 agents past the alert, 3 over', 'the days use the shares up');
    assert.match(await card.locator('.ds-token-budget__pace').textContent(), / over$/);
    await card.getByRole('button', { name: 'Edit shares' }).click();
    await settles(() => status.textContent(), '4 agents past the alert', 'larger shares are no longer over');
  },

  'eval scorecard: Run eval works through the cases and focuses the result; a failing metric folds; Stop goes back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-eval-scorecard--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Eval' });
    const start = card.getByRole('button', { name: 'Run eval' });
    await start.click();
    const stop = card.getByRole('button', { name: 'Stop' });
    await settles(() => stop.evaluate((el) => el === document.activeElement), true, 'focus moves to Stop');
    assert.equal(await card.getByRole('progressbar').getAttribute('aria-valuemax'), '200');
    await page.keyboard.press('Enter');
    await settles(() => start.evaluate((el) => el === document.activeElement), true, 'Stop goes back to Run eval');
    await page.keyboard.press('Enter');
    // The run takes 4 s.
    await card.getByText('Regressed', { exact: true }).waitFor();
    await settles(() => card.locator('.ds-eval-scorecard__overall').evaluate((el) => el === document.activeElement), true, 'focus moves to the result');
    assert.equal(await card.getByRole('status').textContent(), 'Regressed, 84% overall');
    const tone = card.getByRole('button', { name: /^Tone/ });
    assert.equal(await tone.getAttribute('aria-expanded'), 'true', 'a metric below its mark starts open');
    assert.equal(await card.locator('.ds-eval-scorecard__case').count(), 3);
    await tone.click();
    await settles(() => card.locator('.ds-eval-scorecard__case').count(), 0, 'the metric folds');
    assert.equal(await tone.getAttribute('aria-expanded'), 'false');
    await page.getByText('Every metric passes').click();
    await card.getByText('Passed', { exact: true }).waitFor();
    assert.equal(await card.getByRole('button', { name: 'Compare runs' }).isVisible(), true);
  },

  'eval compare: Changed filters the cases, a row opens both outputs, Show more focuses the first new row, Failing counts them': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-eval-compare--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Compare runs' });
    const rows = card.locator('.ds-eval-compare__case');
    await rows.first().waitFor();
    assert.equal(await rows.count(), 7);
    await card.getByRole('button', { name: 'Show 113 more' }).click();
    await settles(() => rows.count(), 120, 'every case shows');
    await settles(() => rows.nth(7).evaluate((el) => el === document.activeElement), true, 'focus moves to the first revealed case');
    await card.getByText('Changed 9', { exact: true }).click();
    await settles(() => rows.count(), 7, 'a filter folds the list again');
    const invoice = card.getByRole('button', { name: /^Invoice in EUR/ });
    assert.equal(await invoice.getAttribute('aria-expanded'), 'false');
    await invoice.focus();
    await page.keyboard.press('Enter');
    await settles(() => card.locator('.ds-eval-compare__side').count(), 2, 'both outputs show');
    assert.equal(await invoice.getAttribute('aria-expanded'), 'true');
    assert.match(await card.locator('.ds-eval-compare__side').last().textContent(), /0\.31 · fail\s*We will refund \$184\.00/);
    await card.getByRole('button', { name: /^Refund after 30 days/ }).click();
    await settles(() => invoice.getAttribute('aria-expanded'), 'false', 'one case is open at a time');
    await card.getByText('Failing 6', { exact: true }).click();
    await settles(() => rows.count(), 6, 'only the failing ones');
    assert.equal((await card.getByRole('status').textContent()).trim(), '6 of 120 fail in v14, 4 of them new');
    assert.equal(await card.getByRole('button', { name: 'Open v14 run' }).isVisible(), true);
  },

  'prompt versions: a third tick drops the oldest, Compare shows the word diff, Restore moves Live and Undo brings it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-prompt-versions--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Prompt versions' });
    const note = card.getByRole('status');
    const compare = card.getByRole('button', { name: 'Compare', exact: true });
    const live = () => card.locator('li', { hasText: 'Live' }).locator('.ds-prompt-versions__label').textContent();
    await note.waitFor();
    assert.equal(await compare.isDisabled(), true);
    // The whole row ticks its version.
    await card.getByText('First version with examples').click();
    await settles(() => note.textContent(), 'v11 picked, tick one more', 'one pick');
    await card.getByRole('checkbox', { name: /^Compare v14/ }).focus();
    await page.keyboard.press('Space');
    await card.getByText('List every option').click();
    await settles(() => note.textContent(), 'v12 and v14 picked', 'the oldest pick is dropped');
    assert.equal(await card.getByRole('checkbox', { name: /^Compare v11/ }).isChecked(), false);
    await compare.click();
    const diff = card.getByRole('region', { name: 'Changes from v12 to v14' });
    await settles(() => diff.evaluate((el) => el === document.activeElement), true, 'focus moves to the diff');
    assert.equal(await diff.locator('.ds-prompt-versions__added').textContent(), '+11 words');
    assert.equal(await diff.locator('del').count(), 1);
    await card.getByRole('button', { name: 'Back' }).click();
    await settles(() => compare.evaluate((el) => el === document.activeElement), true, 'Back goes to Compare');
    await page.keyboard.press('Enter');
    await card.getByRole('button', { name: 'Restore v12' }).click();
    await settles(live, 'v12', 'Live moves to v12');
    await settles(() => card.locator('.ds-prompt-versions__restored').evaluate((el) => el === document.activeElement), true, 'focus moves to the message');
    assert.equal(await note.textContent(), 'Restored by you, just now');
    await card.getByRole('button', { name: 'Undo' }).click();
    await settles(live, 'v14', 'Undo brings v14 back');
    assert.equal(await note.textContent(), 'Tick two versions to compare');
  },

  'prompt playground: an empty variable holds Run, ⌘ ↵ streams the answer, a chip opens its field again, Stop ends the run': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-prompt-playground--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Playground' });
    const run = card.locator('.ds-prompt-playground__footer .ds-button').last();
    const note = card.locator('.ds-prompt-playground__note');
    await run.waitFor();
    assert.equal(await run.isDisabled(), true);
    assert.equal(await note.textContent(), 'Fill in {message} to run');
    await card.getByRole('button', { name: 'message: empty' }).click();
    const field = card.getByRole('textbox', { name: 'message' });
    await settles(() => field.evaluate((el) => el === document.activeElement), true, 'the chip goes to its field');
    assert.equal(await field.getAttribute('aria-invalid'), 'true');
    await page.keyboard.type('Where is my order?');
    await card.getByRole('button', { name: 'message: Where is my order?' }).waitFor();
    await settles(() => note.textContent(), '5 variables', 'nothing is missing');
    await page.keyboard.press('Control+Enter');
    const stop = card.getByRole('button', { name: 'Stop' });
    await settles(() => stop.evaluate((el) => el === document.activeElement), true, 'focus moves to Stop');
    assert.equal(await card.getByRole('textbox').count(), 0, 'the fields fold away');
    // It thinks for 0.8 s and streams for about 2 s.
    await card.getByText('Output', { exact: true }).waitFor();
    await settles(() => note.textContent(), 'Run 1', 'the run is done');
    await settles(() => run.evaluate((el) => el === document.activeElement), true, 'focus moves to Run again');
    assert.match(await card.locator('.ds-prompt-playground__row').textContent(), /412 in · 61 out · [\d.]+ s · \d+ tok\/s · \$0\.002/);
    assert.equal(await card.getByRole('button', { name: 'Save as v14' }).isVisible(), true);
    await card.getByRole('button', { name: 'language: Polish' }).click();
    await settles(() => card.getByRole('textbox', { name: 'language' }).evaluate((el) => el === document.activeElement), true, 'a chip opens the fields again');
    await page.keyboard.press('Control+Enter');
    await card.locator('.ds-prompt-playground__caret').waitFor();
    await stop.click();
    await settles(() => note.textContent(), 'Run 2, stopped', 'Stop ends the run');
  },

  'changeset review: Accept and Reject give a hunk its verdict and focus Undo; a rejected hunk takes a reason; Apply folds it, Undo brings it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-changeset-review--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Changeset' });
    await card.waitFor();
    const progress = card.locator('.ds-changeset__progress');
    assert.equal(await progress.textContent(), '1 of 5 hunks decided');
    const second = card.getByRole('group', { name: '@@ -40,3 +41,8 @@' });
    await second.getByRole('button', { name: 'Reject' }).click();
    await settles(() => progress.textContent(), '2 of 5 hunks decided', 'Reject decides the hunk');
    await settles(() => second.getByRole('button', { name: 'Undo' }).evaluate((el) => el === document.activeElement), true, 'focus moves to Undo');
    const why = second.getByRole('textbox', { name: 'Tell the agent why' });
    await why.fill('Keep Math.round');
    assert.equal(await why.inputValue(), 'Keep Math.round');
    await second.getByRole('button', { name: 'Undo' }).click();
    await settles(() => progress.textContent(), '1 of 5 hunks decided', 'Undo takes the verdict back');
    await settles(() => second.getByRole('button', { name: 'Accept' }).evaluate((el) => el === document.activeElement), true, 'focus moves to Accept');
    const file = card.getByRole('button', { name: /credit-note\.ts/ });
    assert.equal(await file.getAttribute('aria-expanded'), 'false');
    await file.click();
    await settles(() => file.getAttribute('aria-expanded'), 'true', 'a file row opens its hunks');
    await card.getByRole('button', { name: 'Reject the rest' }).click();
    await settles(() => progress.textContent(), '1 accepted, 4 rejected', 'Reject the rest rejects every waiting hunk');
    await card.getByRole('button', { name: 'Apply 1 accepted' }).click();
    await settles(() => card.getByRole('status').count(), 1, 'Apply folds the card');
    assert.equal(await card.getByRole('status').textContent(), 'Applied 1 of 5 hunks in 1 file');
    const undo = card.getByRole('button', { name: 'Undo' });
    await settles(() => undo.evaluate((el) => el === document.activeElement), true, 'focus moves to Undo');
    await undo.click();
    await settles(() => card.getByRole('button', { name: 'Apply 1 accepted' }).count(), 1, 'Undo brings the review back');
  },

  'trust levels: each action is a radio group of levels; the arrow keys move and pick; Just do it on a risky action warns and waits for Save; Discard goes back; the rules open from the name': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-trust-levels--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Support agent' });
    await card.waitFor();
    const send = card.getByRole('radiogroup', { name: 'Send replies' });
    assert.equal(await send.getByRole('radio', { name: 'If risky' }).getAttribute('aria-checked'), 'true');
    await send.getByRole('radio', { name: 'If risky' }).focus();
    await page.keyboard.press('ArrowRight');
    await settles(() => send.getByRole('radio', { name: 'Just do it' }).getAttribute('aria-checked'), 'true', 'ArrowRight picks the next level');
    await settles(() => send.getByRole('radio', { name: 'Just do it' }).evaluate((el) => el === document.activeElement), true, 'focus follows the pick');
    assert.equal(await card.locator('.ds-trust-levels__warning').textContent(), 'Replies go to customers without you seeing them. 212 were sent last week.');
    assert.equal(await card.locator('.ds-trust-levels__unsaved').textContent(), '1 unsaved change');
    await page.keyboard.press('ArrowRight');
    await settles(() => send.getByRole('radio', { name: 'Ask first' }).getAttribute('aria-checked'), 'true', 'the levels wrap around');
    await card.getByRole('button', { name: 'Discard' }).click();
    await settles(() => card.locator('.ds-trust-levels__footer').count(), 0, 'Discard goes back to the saved levels');
    assert.equal(await send.getByRole('radio', { name: 'If risky' }).getAttribute('aria-checked'), 'true');
    const locked = card.getByRole('radiogroup', { name: 'Delete customer data' });
    assert.equal(await locked.getByRole('radio', { name: 'Just do it' }).isDisabled(), true, 'a locked action keeps Ask first');
    const refunds = card.getByRole('button', { name: 'Give refunds' });
    assert.equal(await refunds.getAttribute('aria-expanded'), 'false');
    await refunds.click();
    await settles(() => refunds.getAttribute('aria-expanded'), 'true', 'the name opens the rules');
    assert.equal(await card.locator('.ds-trust-levels__risky-title').textContent(), 'Asks you first when');
    await card.getByRole('radiogroup', { name: 'Read the help center' }).getByRole('radio', { name: 'Ask first' }).click();
    await card.getByRole('button', { name: 'Save' }).click();
    await settles(() => card.locator('.ds-trust-levels__footer').count(), 0, 'Save keeps the new levels');
    assert.equal(await card.getByRole('radiogroup', { name: 'Read the help center' }).getByRole('radio', { name: 'Ask first' }).getAttribute('aria-checked'), 'true');
  },
  'agent card: Assign task gives the agent work it finishes after a few seconds; paused or offline, Assign task waits; the @mention opens the small card': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-card--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Front Desk' });
    await card.waitFor();
    const state = card.getByRole('status');
    const assign = card.getByRole('button', { name: 'Assign task' });
    assert.equal(await state.locator('.ds-agent-card__state').textContent(), 'Ready for work');
    await assign.click();
    await settles(() => state.locator('.ds-agent-card__state').textContent(), 'Working on 1 task', 'Assign task gives it work');
    assert.equal(await state.locator('.ds-spinner').count(), 1, 'a spinner while it works');
    await assign.click();
    await settles(() => state.locator('.ds-agent-card__state').textContent(), 'Working on 2 tasks');
    await page.waitForFunction(() => document.querySelector('.ds-agent-card__state')?.textContent === 'Ready for work', null, { timeout: 10000 });
    assert.equal(await state.locator('.ds-agent-card__note').textContent(), 'Last run just now');
    assert.equal(await card.locator('.ds-agent-card__figure dd').first().textContent(), '1,286', 'each finished task counts as a run');
    await page.getByRole('button', { name: 'Pause' }).click();
    await settles(() => state.locator('.ds-agent-card__state').textContent(), 'Paused by you', 'Pause');
    assert.equal(await assign.isDisabled(), true, 'a paused agent takes no work');
    await page.getByRole('button', { name: 'Resume' }).click();
    await settles(() => assign.isDisabled(), false, 'Resume');
    await page.getByRole('button', { name: 'Take offline' }).click();
    await settles(() => state.locator('.ds-agent-card__state').textContent(), 'Offline since 6:00 PM', 'Take offline');
    assert.equal(await assign.isDisabled(), true, 'an offline agent takes no work');
    assert.equal(await page.getByRole('button', { name: 'Pause' }).isDisabled(), true);

    await page.goto(`${base}/iframe.html?id=patterns-agent-card--hover-card&viewMode=story`);
    const mention = page.getByRole('link', { name: '@Front Desk' });
    await mention.waitFor();
    const small = page.locator('.ds-agent-card--sm');
    assert.equal(await small.isVisible(), false);
    await mention.focus();
    await settles(() => small.isVisible(), true, 'focus on the @mention opens the small card');
    assert.equal(await small.getByRole('list', { name: 'Can use' }).getByRole('listitem').count(), 4, 'three apps and +1');
    assert.equal(await small.locator('.ds-agent-card__hidden').textContent(), 'Notion');
    await page.keyboard.press('Escape');
    await settles(() => small.isVisible(), false, 'Escape closes it');
  },
  'agent gallery: a category filters the cards; a card opens the sheet with focus on Close and plays the sample run; Add says Added and is read out; Escape gives focus back to the card': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-gallery--playground&viewMode=story`);
    const gallery = page.getByRole('region', { name: 'Agents' });
    await gallery.waitFor();
    const cards = gallery.locator('.ds-agent-gallery__card');
    assert.equal(await cards.count(), 6);
    await gallery.getByRole('button', { name: 'Engineering', exact: true }).click();
    await settles(() => cards.allTextContents().then((t) => t.map((x) => x.split('Engineering')[0])), ['Bug Reproducer', 'Release Notes'], 'a category filters the cards');
    await gallery.getByRole('button', { name: 'Engineering', exact: true }).click();
    await settles(() => gallery.getByRole('button', { name: 'Engineering', exact: true }).getAttribute('aria-pressed'), 'true', 'the category stays picked');
    await gallery.getByRole('button', { name: 'All', exact: true }).click();
    await settles(() => cards.count(), 6);
    const triage = gallery.locator('[data-agent="inbox-triage"]');
    await triage.click();
    const sheet = page.getByRole('dialog', { name: 'Inbox Triage' });
    await sheet.waitFor();
    assert.equal(await triage.getAttribute('aria-expanded'), 'true');
    await settles(() => sheet.getByRole('button', { name: 'Close' }).first().evaluate((el) => el === document.activeElement), true, 'focus moves to Close');
    assert.equal(await gallery.locator('.ds-agent-gallery__main').evaluate((el) => el.inert), true, 'the gallery behind is inert');
    assert.deepEqual(await sheet.locator('.ds-agent-gallery__tool').allTextContents(), ['Gmail', 'Slack', 'Notion']);
    await page.waitForFunction(() => document.querySelector('.ds-agent-gallery__output') !== null, null, { timeout: 8000 });
    assert.equal(await sheet.locator('.ds-agent-gallery__run-step--done').count(), 3, 'the sample run plays to its end');
    await sheet.getByRole('button', { name: 'Add to workspace' }).click();
    await settles(() => sheet.getByRole('button', { name: 'Added' }).isDisabled(), true, 'Add turns into Added');
    await settles(() => gallery.locator('[role="status"]').textContent(), 'Inbox Triage added to your workspace', 'adding is read out');
    assert.equal(await sheet.locator('.ds-agent-gallery__sheet-footer .ds-button').first().evaluate((el) => el === document.activeElement), true, 'focus stays on Close in the footer');
    await page.keyboard.press('Escape');
    await settles(() => sheet.count(), 0, 'Escape closes the sheet');
    await settles(() => triage.evaluate((el) => el === document.activeElement), true, 'focus goes back to the card');
    assert.equal(await triage.locator('.ds-badge').textContent(), 'Added');
    assert.equal(await gallery.locator('.ds-agent-gallery__count').textContent(), '6 agents · 1 added');
    await gallery.locator('[data-agent="refund-helper"]').click();
    await page.getByRole('dialog', { name: 'Refund Helper' }).waitFor();
    await gallery.locator('.ds-agent-gallery__scrim').click({ position: { x: 10, y: 10 } });
    await settles(() => page.getByRole('dialog').count(), 0, 'the scrim closes the sheet');
  },
  'agent builder: the count turns red past the limit and holds Create; a switch turns a tool off; the file uploads; a question plays the steps and an answer without Gmail': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-builder--playground&viewMode=story`);
    const builder = page.getByRole('region', { name: 'New agent' });
    await builder.waitFor();
    const create = builder.getByRole('button', { name: 'Create agent' });
    assert.equal(await create.isDisabled(), false);
    const name = builder.getByRole('textbox', { name: 'Name' });
    await name.fill('');
    await settles(() => create.isDisabled(), true, 'no name holds Create');
    assert.equal(await builder.locator('.ds-agent-builder__empty').textContent(), 'Ask a question to try the agent. Its answer uses only the tools that are on and the files that are ready.');
    await name.fill('Deal Desk');
    await settles(() => create.isDisabled(), false);
    const instructions = builder.getByRole('textbox', { name: 'Instructions' });
    await instructions.fill('x'.repeat(1001));
    await settles(() => builder.locator('.ds-agent-builder__count--over').textContent(), '1,001 / 1,000', 'the count turns red past the limit');
    assert.equal(await instructions.getAttribute('aria-invalid'), 'true');
    assert.equal(await create.isDisabled(), true, 'too long holds Create');
    await instructions.fill('Answer questions about discounts.');
    await settles(() => create.isDisabled(), false);
    assert.equal(await builder.getByRole('button', { name: 'Coin' }).getAttribute('aria-pressed'), 'true');
    await builder.getByRole('button', { name: 'Robot' }).click();
    await settles(() => builder.getByRole('button', { name: 'Robot' }).getAttribute('aria-pressed'), 'true', 'an avatar is picked');
    const gmail = builder.getByRole('switch', { name: 'Gmail' });
    await gmail.click();
    await settles(() => gmail.isChecked(), false, 'Gmail is off');
    await settles(() => builder.locator('.ds-agent-builder__label-row .ds-agent-builder__count').nth(1).textContent(), '1 of 3 on', 'the count of tools on follows');
    await page.waitForFunction(() => document.querySelectorAll('.ds-agent-builder__file .ds-badge').length === 2, null, { timeout: 8000 });
    assert.equal(await builder.locator('.ds-agent-builder__chat-header .ds-badge').textContent(), '1 tool · 2 files', 'the badge says what the test can use');
    const message = builder.getByRole('textbox', { name: 'Message' });
    await message.focus();
    await page.keyboard.press('Enter');
    await settles(() => builder.locator('.ds-agent-builder__question').textContent(), 'Can Acme get 10% off the Team plan?', 'an empty question asks the sample one');
    assert.equal(await builder.getByRole('log').getAttribute('aria-busy'), 'true');
    await page.waitForFunction(() => document.querySelector('.ds-agent-builder__reply') !== null, null, { timeout: 8000 });
    assert.deepEqual((await builder.locator('.ds-agent-builder__step').allTextContents()).map((t) => t.trim()), ['Looked up Acme in HubSpot', 'Read Pricing 2026.pdf', 'Read Discount rules.pdf']);
    assert.match(await builder.locator('.ds-agent-builder__reply').textContent(), /Gmail is off/, 'the answer knows Gmail is off');
    assert.equal(await builder.getByRole('log').getAttribute('aria-busy'), null);
    await builder.getByRole('button', { name: 'Cancel' }).click();
    await settles(() => builder.locator('.ds-agent-builder__question').count(), 0, 'Cancel clears the test');
  },
  'tool catalog: a switch counts what writes, Discard and Save, Read or Read and write, search and fold': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-tool-catalog--playground&viewMode=story`);
    const catalog = page.getByRole('region', { name: 'Tools' });
    const note = () => catalog.locator('.ds-tool-catalog__note').textContent().then((t) => t.trim());
    await catalog.waitFor();
    assert.equal((await catalog.locator('.ds-tool-catalog__header .ds-tool-catalog__count').textContent()).trim(), '4 of 9 on');
    assert.equal(await note(), '2 tools can change data');
    assert.equal(await catalog.getByRole('button', { name: 'Save' }).isDisabled(), true, 'nothing to save yet');
    await catalog.getByRole('switch', { name: 'Delete files' }).click();
    await settles(note, 'Unsaved: 3 tools can change data', 'a tool that writes counts, unsaved');
    assert.match(await catalog.locator('.ds-tool-catalog__risk').first().textContent(), /trash for 30 days/, 'it says what it risks');
    assert.equal((await catalog.locator('.ds-tool-catalog__header .ds-tool-catalog__count').textContent()).trim(), '5 of 9 on');
    await catalog.getByRole('button', { name: 'Discard' }).click();
    await settles(note, '2 tools can change data', 'Discard goes back to what was saved');
    assert.equal(await catalog.getByRole('switch', { name: 'Delete files' }).isChecked(), false);
    await settles(() => page.evaluate(() => document.activeElement?.matches('.ds-tool-catalog__body input') ?? false), true, 'focus moves to the search');
    await catalog.getByRole('switch', { name: 'Delete files' }).click();
    await catalog.getByRole('button', { name: 'Save' }).click();
    await settles(note, 'Saved just now · 3 tools can change data', 'Save says so');
    assert.equal(await catalog.getByRole('button', { name: 'Saved' }).isDisabled(), true);
    await catalog.locator('.ds-tool-catalog__tool').filter({ hasText: 'Upload files' }).locator('.ds-tool-catalog__access button').first().click();
    await settles(note, 'Unsaved: 2 tools can change data', 'Read only takes a tool off the count');
    await catalog.getByRole('textbox', { name: 'Search tools' }).fill('send');
    await settles(() => catalog.locator('.ds-tool-catalog__name').allTextContents().then((all) => all.map((t) => t.trim())), ['Send replies'], 'only the match shows');
    assert.equal((await catalog.locator('.ds-tool-catalog__group-head .ds-tool-catalog__count').textContent()).trim(), '1 match');
    await catalog.getByRole('textbox', { name: 'Search tools' }).fill('zzz');
    await settles(() => catalog.locator('.ds-tool-catalog__empty').textContent().then((t) => t?.trim()), 'No tools match “zzz”', 'no match says so');
    await catalog.getByRole('textbox', { name: 'Search tools' }).fill('');
    const files = catalog.locator('button.ds-tool-catalog__group-head').first();
    assert.equal(await files.getAttribute('aria-expanded'), 'true');
    await files.click();
    await settles(() => files.getAttribute('aria-expanded'), 'false', 'a group folds');
    assert.equal(await catalog.getByRole('switch', { name: 'Read files' }).count(), 0, 'its tools go');
  },
  'mcp servers: a server opens to its tools, switches count, Sign in connects, Add server fails once then connects': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-mcp-servers--playground&viewMode=story`);
    const panel = page.getByRole('region', { name: 'MCP servers' });
    const badge = () => panel.locator('.ds-mcp-servers__on').textContent().then((t) => t.trim());
    await panel.waitFor();
    assert.equal(await badge(), '2 of 3 on');
    const github = panel.getByRole('button', { name: /^GitHub/ });
    await github.click();
    await settles(() => github.getAttribute('aria-expanded'), 'true', 'the server opens');
    await panel.getByRole('checkbox', { name: 'Open pull requests' }).uncheck();
    await settles(() => panel.locator('.ds-mcp-servers__status').first().textContent().then((t) => t.trim()), '4 tools · 1 off', 'the count says what is off');
    await panel.getByRole('switch', { name: 'GitHub' }).click();
    await settles(badge, '1 of 3 on', 'a switch takes a server off');
    await panel.getByRole('button', { name: 'Sign in' }).click();
    await settles(badge, '2 of 4 on', 'Sign in connects Slack');
    await panel.getByRole('button', { name: 'Add server' }).click();
    const form = panel.getByRole('form', { name: 'Add server' });
    await form.waitFor();
    await settles(() => page.evaluate(() => document.activeElement?.matches('.ds-mcp-servers__add input') ?? false), true, 'focus goes to the name');
    await form.getByLabel('Name', { exact: true }).fill('Sentry');
    await form.getByLabel('URL or command').fill('https://mcp.sentry.dev/sse');
    await form.getByRole('button', { name: 'Connect' }).click();
    await settles(() => form.getByRole('button', { name: 'Connecting…' }).isDisabled(), true, 'it says it is connecting');
    await page.waitForFunction(() => document.querySelector('.ds-mcp-servers__add .ds-field__caption--error') !== null, null, { timeout: 8000 });
    assert.equal((await form.locator('.ds-field__caption--error').textContent()).trim(), 'Sentry answered 401: sign in to Sentry first, or check the URL.');
    assert.equal(await form.getByLabel('URL or command').getAttribute('aria-invalid'), 'true', 'the field is invalid');
    await form.getByRole('button', { name: 'Try again' }).click();
    await page.waitForFunction(() => document.querySelector('.ds-mcp-servers__add') === null, null, { timeout: 8000 });
    await settles(badge, '3 of 5 on', 'the new server is on');
    assert.equal((await panel.locator('.ds-mcp-servers__name').last().textContent()).trim(), 'Sentry');
    assert.equal((await panel.getByRole('status').textContent()).trim(), 'Sentry added');
  },
  'automation card: a run checks off each step, a broken step stops it until Reconnect, the switch pauses it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-automation-card--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Invoice collector' });
    const badge = () => card.locator('.ds-automation-card__status .ds-badge').textContent().then((t) => t.trim());
    const text = () => card.locator('.ds-automation-card__status-text').textContent().then((t) => t.trim());
    await card.waitFor();
    assert.equal(await badge(), 'On');
    await page.getByRole('button', { name: 'Send an invoice' }).click();
    await settles(badge, 'Running', 'a run starts');
    assert.equal(await card.locator('[aria-current="step"]').count(), 1, 'one step runs');
    await page.waitForFunction(() => document.querySelectorAll('.ds-automation-card__step--done').length === 2, null, { timeout: 8000 });
    assert.equal(await card.locator('.ds-automation-card__link--active').count(), 2, 'the links to the steps reached turn blue');
    await page.waitForFunction(() => document.querySelector('.ds-automation-card__status .ds-badge')?.textContent?.trim() === 'On', null, { timeout: 8000 });
    assert.match(await text(), /^15 runs today/);
    await page.getByRole('button', { name: 'Sign Slack out' }).click();
    await page.getByRole('button', { name: 'Send an invoice' }).click();
    await page.waitForFunction(() => document.querySelector('.ds-automation-card__status .ds-badge')?.textContent?.trim() === 'Error', null, { timeout: 8000 });
    assert.equal((await card.locator('.ds-automation-card__error').textContent()).trim(), 'Slack signed out on Tuesday; reconnect it to post again');
    assert.equal(await card.locator('.ds-automation-card__link--failed').count(), 1, 'the link to the broken step turns red');
    await card.getByRole('button', { name: 'Reconnect Slack' }).click();
    await settles(badge, 'On', 'Reconnect turns it back on');
    assert.match(await text(), /^16 runs today/, 'what waited is sent');
    await card.getByRole('switch', { name: 'Invoice collector' }).click();
    await settles(badge, 'Paused', 'the switch pauses it');
    assert.equal(await card.getByRole('button', { name: 'Edit' }).count(), 0, 'Edit waits');
    assert.equal(await page.getByRole('button', { name: 'Send an invoice' }).isDisabled(), true);
    await card.getByRole('switch', { name: 'Invoice collector' }).click();
    await settles(badge, 'On', 'and back on');
  },
  'workflow canvas: a run stops at the rate limit, Retry or Plan B finish it; steps drag, Tidy up, select and move by arrows': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-workflow-canvas--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Ticket replies' });
    const badge = () => card.locator('.ds-workflow-canvas__header .ds-badge').textContent().then((t) => t.trim());
    const footer = () => card.locator('.ds-workflow-canvas__status').textContent().then((t) => t.trim());
    const finished = (status) => page.waitForFunction((s) => document.querySelector('.ds-workflow-canvas__header .ds-badge')?.textContent?.trim() === s, status, { timeout: 15000 });
    await card.waitFor();
    assert.equal(await badge(), 'Live');
    await card.getByRole('button', { name: 'Run', exact: true }).click();
    await settles(badge, 'Running', 'a run starts');
    assert.equal(await card.getByRole('button', { name: 'Running', exact: true }).isDisabled(), true, 'Run waits while it runs');
    assert.equal(await card.locator('[aria-current="step"]').count(), 1, 'one step runs');
    assert.equal(await card.locator('.ds-workflow-canvas__link--active').count(), 1, 'the link to it turns blue');
    await finished('Stopped');
    await settles(footer, 'Sonnet 5.6 hit its rate limit after 7 tickets', 'the footer says why it stopped');
    assert.equal(await card.locator('.ds-workflow-canvas__step--failed .ds-workflow-canvas__step-description').textContent(), 'Rate limit at 7');
    assert.equal(await card.locator('.ds-workflow-canvas__link--failed').count(), 1, 'the link to the broken step turns red');
    await card.getByRole('button', { name: 'Retry 5 tickets' }).click();
    await finished('Live');
    assert.match(await footer(), /12 of 12 tickets answered$/);
    await settles(() => card.locator('.ds-workflow-canvas__item--skipped').count(), 2, 'the No branch is skipped');
    assert.equal(await card.locator('.ds-workflow-canvas__link--skipped').count(), 2, 'with dashed links');
    await card.getByRole('switch', { name: 'Plan B' }).click();
    await card.getByRole('button', { name: 'Run', exact: true }).click();
    await settles(badge, 'Running', 'a run with Plan B');
    await finished('Live');
    await settles(() => card.locator('.ds-workflow-canvas__step--done').count(), 7, 'Plan B answers the rest in the same run');
    const backup = card.getByRole('button', { name: /^AI step Backup model/ });
    await backup.click();
    await settles(() => backup.getAttribute('aria-pressed'), 'true', 'a click selects a step');
    assert.match(await footer(), /^Backup model: Gemini 4 answered 5 of 5 in /, 'the footer says what it did');
    await page.keyboard.press('ArrowRight');
    assert.match(await page.evaluate(() => document.activeElement?.textContent ?? ''), /Send the rest/, 'arrow keys move between steps');
    await page.keyboard.press('Escape');
    await settles(() => backup.getAttribute('aria-pressed'), 'false', 'Escape clears the selection');
    const trigger = card.getByRole('button', { name: /^Trigger 12 new tickets/ });
    const item = trigger.locator('xpath=..');
    const before = await item.evaluate((el) => el.style.left);
    const box = await trigger.boundingBox();
    await page.mouse.move(box.x + 40, box.y + 40);
    await page.mouse.down();
    await page.mouse.move(box.x + 60, box.y + 70, { steps: 5 });
    await page.mouse.up();
    await settles(() => item.evaluate((el) => el.style.left), '36px', 'a step drags');
    assert.equal(await trigger.getAttribute('aria-pressed'), 'false', 'a drag does not select');
    await card.getByRole('button', { name: 'Tidy up' }).click();
    await settles(() => item.evaluate((el) => el.style.left), before, 'Tidy up puts it back');
  },
  'workflow canvas: a swipe leaves the steps alone, a held finger drags one, a second finger puts it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-workflow-canvas--finished&viewMode=story`);
    const step = page.locator('[data-step="backup"]');
    await step.waitFor();
    const left = () => step.evaluate((el) => el.parentElement.style.left);
    const box = await step.boundingBox();
    const x = Math.round(box.x + 50);
    const y = Math.round(box.y + 40);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([px, py], id) => ({ x: px, y: py, id })) });
    try {
      await touch('touchStart', [x, y]);
      for (const dx of [20, 40, 70]) await touch('touchMove', [x + dx, y]);
      await touch('touchEnd');
      assert.equal(await left(), '496px', 'a swipe does not move a step');
      await touch('touchStart', [x, y]);
      await settles(() => page.locator('.ds-workflow-canvas__item--dragging').count(), 1, 'a held finger picks the step up');
      for (const dx of [10, 20, 30]) await touch('touchMove', [x - dx, y]);
      await settles(left, '466px', 'and drags it');
      await touch('touchStart', [x - 30, y], [x - 300, y]);
      await settles(left, '496px', 'a second finger puts it back');
      await touch('touchMove', [x + 60, y], [x - 330, y]);
      await touch('touchEnd');
      assert.equal(await left(), '496px', 'and a pinch does not move it');
      await settles(() => page.locator('.ds-workflow-canvas__item--dragging').count(), 0, 'nothing stays picked up');
    } finally {
      await cdp.detach();
    }
  },
  'extracted fields: values stream in, the total waits for a pick; P peeks, Escape hides; Enter edits, Enter saves; Create bill waits until all is checked': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-extracted-fields--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'INV-4471.pdf' });
    const status = () => card.locator('.ds-extracted-fields__status').textContent().then((t) => t.trim());
    const create = card.getByRole('button', { name: 'Create bill' });
    await card.waitFor();
    assert.equal(await create.isDisabled(), true, 'Create bill waits while it reads');
    await page.waitForFunction(() => document.querySelectorAll('.ds-extracted-fields__field--pending').length === 0, null, { timeout: 8000 });
    await settles(status, '1 field needs a check', 'the total was read two ways');
    assert.equal(await create.isDisabled(), true, 'and waits for a pick');
    await card.getByRole('radio', { name: /€1,291\.50/ }).click();
    // The pointer would rest on the settled row and peek at its line.
    await page.mouse.move(0, 0);
    await settles(status, 'All 7 fields checked', 'a pick settles it');
    assert.equal((await card.locator('.ds-extracted-fields__field').nth(6).locator('.ds-badge').textContent()).trim(), 'Picked');
    const row = card.locator('.ds-extracted-fields__field').nth(1);
    await row.focus();
    await page.keyboard.press('p');
    await settles(() => card.getByRole('tooltip').locator('mark').textContent(), 'INV-4471', 'P shows the line it came from');
    assert.equal(await row.getAttribute('aria-describedby'), await card.getByRole('tooltip').getAttribute('id'), 'the line describes the row');
    await page.keyboard.press('ArrowDown');
    await settles(() => card.getByRole('tooltip').locator('mark').textContent(), '12 December 2026', 'the peek follows the arrow keys');
    await page.keyboard.press('Escape');
    await settles(() => card.getByRole('tooltip').count(), 0, 'Escape hides it');
    await page.keyboard.press('Enter');
    const editor = card.getByRole('textbox');
    await settles(() => editor.evaluate((el) => el === document.activeElement), true, 'Enter edits the value, in a focused field');
    await editor.fill('13 Dec 2026');
    await page.keyboard.press('Enter');
    await settles(() => card.locator('.ds-extracted-fields__field').nth(2).locator('.ds-extracted-fields__value').textContent(), '13 Dec 2026', 'Enter saves');
    assert.equal(await card.locator('.ds-extracted-fields__field').nth(2).evaluate((el) => el === document.activeElement), true, 'focus goes back to the row');
    await page.keyboard.press('Enter');
    await card.getByRole('textbox').fill('nope');
    await page.keyboard.press('Escape');
    await settles(() => card.locator('.ds-extracted-fields__field').nth(2).locator('.ds-extracted-fields__value').textContent(), '13 Dec 2026', 'Escape keeps the value');
    await create.click();
    await settles(() => page.getByText('Bill created for Northwind Supplies Ltd.').count(), 1, 'Create bill saves');
  },
  'ai column: Run fills the cells from the top, the failed one says why and Retry fills it; Stop clears the queue; the head shows the prompt': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-ai-column--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Leads · January outreach' });
    const count = (state) => card.locator(`.ds-ai-column__cell--${state}`).count();
    await card.waitFor();
    assert.equal(await count('empty'), 8, 'nothing filled yet');
    await card.getByRole('button', { name: 'Run on 8 rows' }).click();
    await settles(() => count('filling'), 1, 'one cell fills at a time');
    assert.equal(await card.getAttribute('aria-busy'), 'true');
    await page.waitForFunction(() => document.querySelectorAll('.ds-ai-column__cell--failed').length === 1 && !document.querySelector('.ds-ai-column__cell--filling'), null, { timeout: 12000 });
    assert.equal(await count('done'), 7, 'the others filled');
    assert.equal((await card.locator('.ds-ai-column__count').textContent()).trim(), '7 of 8 · 1 failed');
    await card.getByRole('button', { name: 'Retry' }).click();
    await page.waitForFunction(() => document.querySelectorAll('.ds-ai-column__cell--done').length === 8, null, { timeout: 5000 });
    assert.equal((await card.locator('.ds-ai-column__count').textContent()).trim(), '8 of 8', 'Retry fills it');
    await card.getByRole('button', { name: 'Run again' }).click();
    await settles(() => count('queued'), 7, 'Run again queues the rows');
    await card.getByRole('button', { name: 'Stop' }).click();
    await settles(() => count('queued'), 0, 'Stop clears the queue');
    await card.locator('.ds-ai-column__head-button').focus();
    await settles(() => card.getByRole('tooltip').filter({ hasText: 'Column prompt' }).count(), 1, 'focus on the head shows the prompt');
    await page.keyboard.press('Escape');
    await settles(() => card.locator('.ds-ai-column__prompt').count(), 0, 'Escape hides it');
  },
  'nl filter: Enter reads the sentence into chips and rolls the count; Add takes the suggestion; a chip opens to change its value; Clear empties it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-nl-filter--playground&viewMode=story`);
    const card = page.getByRole('region', { name: 'Deals' });
    const total = () => card.locator('.ds-nl-filter__total').textContent().then((t) => t.trim());
    const chips = () => card.locator('.ds-filter-chip').count();
    await card.waitFor();
    assert.equal(await total(), '128');
    await card.getByRole('textbox', { name: 'Describe the deals you want' }).press('Enter');
    await settles(() => card.getAttribute('aria-busy'), 'true', 'it reads');
    await page.waitForFunction(() => document.querySelectorAll('.ds-nl-filter .ds-filter-chip').length === 3, null, { timeout: 5000 });
    assert.deepEqual(await card.locator('.ds-nl-filter__mark').allTextContents(), ['over $10k', 'closing this month', 'owned by me'], 'the words read are underlined');
    assert.match((await card.locator('.ds-nl-filter__note').textContent()).trim(), /Couldn't read “hot”/);
    await page.waitForFunction(() => document.querySelector('.ds-nl-filter__total')?.textContent?.trim() !== '128' && document.querySelector('.ds-nl-filter__from')?.textContent?.trim() === '128', null, { timeout: 3000 });
    const matched = Number(await total());
    await card.getByRole('button', { name: 'Add' }).click();
    await settles(chips, 4, 'Add takes the suggestion');
    assert.equal(await card.locator('.ds-nl-filter__note').count(), 0, 'and the note goes');
    await settles(async () => Number(await total()) <= matched, true, 'the count narrows');
    await card.locator('.ds-filter-chip__button', { hasText: 'Close date is' }).click();
    const editor = card.getByRole('dialog', { name: 'Edit Close date' });
    await settles(() => editor.isVisible(), true, 'a chip opens its editor');
    await editor.getByRole('combobox', { name: 'Value' }).click();
    await page.getByRole('option', { name: 'Next 14 days' }).click();
    await editor.getByRole('button', { name: 'Done' }).click();
    await settles(() => card.locator('.ds-filter-chip__values').nth(1).textContent(), 'Next 14 days', 'Done changes the chip');
    await settles(() => card.locator('.ds-nl-filter__mark').count(), 3, 'the words stay underlined');
    await card.getByRole('button', { name: 'Remove Owner' }).click();
    await settles(chips, 3, 'the × removes a chip');
    await card.getByRole('button', { name: 'Clear' }).click();
    await settles(chips, 0, 'Clear removes them all');
    assert.equal(await card.getByRole('textbox').inputValue(), '', 'and the sentence');
  },
  'browser frame: it loads, then the agent drives with the pointer on what it checks and the page takes no input; Take over pauses it and hands you the page, Hand back gives it back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-browser-frame--playground&viewMode=story`);
    const frame = page.getByRole('region', { name: 'Browser' });
    const view = frame.locator('.ds-browser-frame__page');
    await frame.waitFor();
    await settles(() => frame.getByRole('progressbar', { name: 'Loading' }).count(), 1, 'it loads first');
    assert.equal(await frame.getAttribute('aria-busy'), 'true');
    await settles(() => frame.locator('.ds-browser-frame__status').textContent().then((t) => t.trim()), 'Agent is checking the items', 'the agent drives');
    assert.equal(await view.getAttribute('inert'), '', 'the page takes no input while it drives');
    await settles(() => frame.locator('.ds-browser-frame__pointer').count(), 1, 'the pointer shows where it is');
    await frame.getByRole('button', { name: 'Take over' }).click();
    await settles(() => frame.getByRole('status').filter({ hasText: 'You’re in control' }).count(), 1, 'Take over hands you the page');
    assert.equal(await view.getAttribute('inert'), null, 'and the page takes input');
    assert.equal(await frame.locator('.ds-browser-frame__pointer').count(), 0, 'the pointer goes');
    await frame.getByRole('button', { name: 'Hand back' }).click();
    await settles(() => frame.locator('.ds-browser-frame__control').count(), 0, 'Hand back gives it back');
    assert.equal(await frame.getByRole('button', { name: 'Take over' }).count(), 1);
  },
  'research progress: the web search header opens and folds it; deep research Stop keeps its place and Resume goes on; the plan folds': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-research-progress--web-search-done&viewMode=story`);
    const search = page.getByRole('region', { name: 'Web search' });
    const header = search.locator('.ds-web-search__header');
    await search.waitFor();
    assert.equal(await header.getAttribute('aria-expanded'), 'false', 'done, it is one line');
    assert.equal((await header.textContent()).trim().startsWith('Read 6 pages from 3 searches'), true);
    await header.click();
    await settles(() => search.locator('.ds-web-search__page').count(), 6, 'the header opens the pages');
    assert.equal(await header.getAttribute('aria-expanded'), 'true');
    await header.press('Enter');
    await settles(() => search.locator('.ds-web-search__page').count(), 0, 'and folds them');

    await page.goto(`${base}/iframe.html?id=patterns-research-progress--web-search-playground&viewMode=story`);
    const live = page.getByRole('region', { name: 'Web search' });
    await live.waitFor();
    assert.equal(await live.getAttribute('aria-busy'), 'true', 'it searches');
    await settles(() => live.locator('.ds-web-search__query').count(), 3, 'the queries go out one by one');
    await page.waitForFunction(() => document.querySelector('.ds-web-search__page--reading'), null, { timeout: 5000 });

    await page.goto(`${base}/iframe.html?id=patterns-research-progress--deep-research-playground&viewMode=story`);
    const research = page.getByRole('region', { name: 'Deep research' });
    const elapsed = () => research.locator('.ds-deep-research__elapsed').textContent().then((t) => t.trim());
    await research.waitFor();
    await settles(async () => (await elapsed()) !== '0:00', true, 'the time runs');
    const toggle = research.locator('.ds-deep-research__toggle');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await toggle.click();
    await settles(() => research.locator('.ds-deep-research__step').count(), 0, 'the plan folds');
    await toggle.click();
    await settles(() => research.locator('.ds-deep-research__step').count(), 4, 'and opens');
    await research.getByRole('button', { name: 'Stop' }).click();
    await settles(() => research.getByRole('button', { name: 'Resume' }).count(), 1, 'Stop turns into Resume');
    assert.match((await research.locator('.ds-deep-research__footer-text').textContent()).trim(), /^Stopped while /, 'the footer says where it stopped');
    assert.equal(await research.locator('.ds-deep-research__step--stopped').count(), 1, 'the step it stopped at is marked');
    const at = await elapsed();
    await page.waitForTimeout(1200);
    assert.equal(await elapsed(), at, 'stopped, the time holds');
    await research.getByRole('button', { name: 'Resume' }).click();
    await settles(() => research.getByRole('button', { name: 'Stop' }).count(), 1, 'Resume goes on');
    await settles(async () => (await elapsed()) !== at, true, 'from where it was');
  },
  'agent dock: the pill counts what runs and needs you and opens the list with focus on Collapse; Approve, Retry and Clear done act on rows; Escape folds it back to the pill': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-dock--playground&viewMode=story`);
    const dock = page.locator('.ds-agent-dock');
    const pill = dock.getByRole('button', { name: 'Background agents: 2 running · 1 needs you' });
    await pill.waitFor();
    assert.equal(await pill.getAttribute('aria-expanded'), 'false');
    assert.equal((await dock.getByRole('status').textContent()).trim(), '1 needs you', 'a polite status says who needs you');
    await pill.click();
    const collapse = dock.getByRole('button', { name: 'Collapse' });
    await settles(() => collapse.evaluate((el) => el === document.activeElement), true, 'opening moves focus to Collapse');
    const panel = dock.getByRole('region', { name: 'Background agents' });
    const names = () => panel.locator('.ds-agent-dock__name').allTextContents();
    assert.deepEqual((await names())[0], 'Invoice agent', 'what needs you comes first');
    await panel.getByRole('button', { name: 'Approve' }).click();
    await settles(() => panel.locator('.ds-agent-dock__agent--waiting').count(), 0, 'Approve lets it run');
    assert.equal(await dock.getByRole('status').textContent(), '', 'and nobody waits');
    await panel.getByRole('button', { name: 'Retry' }).click();
    await settles(() => panel.locator('.ds-agent-dock__agent--failed').count(), 0, 'Retry runs it again');
    await panel.getByRole('button', { name: 'Clear done' }).click();
    await settles(async () => (await names()).includes('Release notes'), false, 'Clear done clears the finished rows');
    await page.keyboard.press('Escape');
    const folded = dock.locator('.ds-agent-dock__pill');
    await settles(() => folded.evaluate((el) => el === document.activeElement), true, 'Escape folds it and focus goes back to the pill');
  },
  'live pill: the pill opens the run card (steps, progress, Stop, Hide, Open run); Escape and Hide close it with focus back on the pill; Stop ends the run with Undo, Undo starts it again': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-agent-dock--live-pill-playground&viewMode=story`);
    const root = page.locator('.ds-live-pill');
    const pill = root.locator('button.ds-live-pill__pill');
    await pill.waitFor();
    assert.equal(await pill.getAttribute('aria-expanded'), 'false');
    await pill.click();
    const card = root.getByRole('region', { name: "Move Thursday's visits to Friday" });
    await card.waitFor();
    assert.equal(await pill.getAttribute('aria-expanded'), 'true');
    assert.equal(await card.getByRole('progressbar').count(), 1);
    assert.equal(await card.locator('.ds-live-pill__card-step').count(), 3);
    await page.keyboard.press('Escape');
    await settles(() => card.count(), 0, 'Escape closes the card');
    await pill.focus();
    await page.keyboard.press('Enter');
    await card.waitFor();
    await card.getByRole('button', { name: 'Hide' }).click();
    await settles(() => card.count(), 0, 'Hide closes it');
    await settles(() => pill.evaluate((el) => el === document.activeElement), true, 'and focus goes back to the pill');
    await pill.click();
    await card.getByRole('button', { name: 'Stop' }).click();
    const undo = root.getByRole('button', { name: 'Undo' });
    await settles(() => undo.evaluate((el) => el === document.activeElement), true, 'Stop ends the run and focus moves to Undo');
    assert.match((await root.locator('.ds-live-pill__agent').textContent()).trim(), /^Stopped after \d of 3$/);
    await undo.click();
    await settles(() => root.locator('button.ds-live-pill__pill').count(), 1, 'Undo starts it again');
  },
  'bulk generation: Insert a column puts a mark at the caret; Generate runs the rows, Pause lets the running ones finish and Resume goes on; Cancel goes to review, where dropping a row makes Keep all mixed; Apply saves, Undo goes back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-bulk-generation--playground&viewMode=story`);
    const root = page.locator('.ds-bulk-generation');
    const input = root.locator('textarea.ds-bulk-generation__input');
    await input.waitFor();
    const until = (fn, arg, message) => page.waitForFunction(fn, arg, { timeout: 8000 }).catch(() => assert.fail(message));
    await input.evaluate((el) => el.setSelectionRange(el.value.length, el.value.length));
    await root.locator('.ds-bulk-generation__column', { hasText: '{Category}' }).click();
    await settles(() => input.evaluate((el) => el.value.endsWith(' {Category}') && el === document.activeElement && el.selectionStart === el.value.length), true, 'Insert a column puts {Category} at the caret and keeps focus there');
    await settles(() => root.locator('.ds-bulk-generation__marks .ds-bulk-generation__mark', { hasText: '{Category}' }).count(), 1, 'and the mark shows in violet');
    await root.getByRole('button', { name: 'Generate 40' }).click();
    const live = root.locator('.ds-bulk-generation__live[role="status"]');
    await settles(async () => /^\d+ of 40 done/.test(await live.textContent()), true, 'a polite status reads the progress');
    await until(() => document.querySelectorAll('.ds-bulk-generation__cell--done').length >= 3, undefined, 'rows get written');
    await root.getByRole('button', { name: 'Pause' }).click();
    const resume = root.getByRole('button', { name: 'Resume' });
    await resume.waitFor();
    await until(() => document.querySelectorAll('.ds-bulk-generation__cell--running').length === 0, undefined, 'paused, the rows that were writing finish');
    const done = await root.locator('.ds-bulk-generation__cell--done').count();
    await page.waitForTimeout(900);
    assert.equal(await root.locator('.ds-bulk-generation__cell--done').count(), done, 'and no new ones start');
    assert.match(await live.textContent(), /Paused$/);
    await resume.click();
    await root.getByRole('button', { name: 'Pause' }).waitFor();
    await until((n) => document.querySelectorAll('.ds-bulk-generation__cell--done').length > n, done, 'Resume goes on');
    await root.getByRole('button', { name: 'Cancel' }).click();
    const keepAll = root.getByRole('checkbox', { name: 'Keep all' });
    await keepAll.waitFor();
    const kept = await root.locator('.ds-bulk-generation__cell--done').count();
    assert.equal(kept, 0, 'review shows no map');
    const apply = root.getByRole('button', { name: /^Apply \d+$/ });
    const count = async () => Number((await apply.textContent()).trim().replace('Apply ', ''));
    const all = await count();
    assert.ok(all >= 3, 'every done row starts kept');
    assert.equal(await keepAll.isChecked(), true);
    await root.getByRole('checkbox', { name: 'Keep Oak shelf unit' }).click();
    await settles(count, all - 1, 'dropping a row takes it out of Apply');
    await settles(() => keepAll.evaluate((el) => el.indeterminate), true, 'and Keep all is mixed');
    await keepAll.click();
    await settles(count, all, 'Keep all keeps every row again');
    await root.getByRole('checkbox', { name: 'Keep Oak shelf unit' }).click();
    await apply.click();
    await settles(async () => (await root.locator('.ds-bulk-generation__saved-text').textContent()).trim(), `${all - 1} descriptions saved`, 'Apply saves the kept rows');
    assert.match(await root.locator('.ds-bulk-generation__summary').textContent(), /1 dropped \(Oak shelf unit\)/);
    await root.getByRole('button', { name: 'Undo' }).click();
    await keepAll.waitFor();
  },
  'conversation list: a row opens its chat; the search filters and marks the match; Rename saves on Enter and Esc cancels; Delete offers Undo, Undo brings the row back with focus on it; Pin moves a chat under Pinned': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-conversation-list--playground&viewMode=story`);
    const root = page.locator('.ds-conversation-list');
    const row = (id) => root.locator(`[data-chat="${id}"]`);
    await row('lisbon').locator('.ds-conversation-list__open').waitFor();
    await row('lisbon').locator('.ds-conversation-list__open').click();
    await settles(() => row('lisbon').locator('.ds-conversation-list__open').getAttribute('aria-current'), 'page', 'a row opens its chat');
    await settles(() => row('release').locator('.ds-conversation-list__open').getAttribute('aria-current'), null, 'and the one before closes');
    const search = root.locator('.ds-conversation-list__search input');
    await search.fill('budget');
    await settles(() => root.locator('[data-chat]').count(), 2, 'the search keeps the matching chats');
    await settles(() => root.locator('.ds-conversation-list__match').allTextContents(), ['budget', 'Budget'], 'and marks the match');
    await search.fill('');
    await settles(() => root.locator('[data-chat]').count(), 8, 'clearing it brings every chat back');
    await row('flaky').hover();
    await row('flaky').getByRole('button', { name: 'Rename' }).click();
    const field = row('flaky').locator('input');
    await settles(() => field.evaluate((el) => el === document.activeElement), true, 'Rename focuses the field');
    await field.fill('Login test fix');
    await page.keyboard.press('Enter');
    await settles(async () => (await row('flaky').locator('.ds-conversation-list__title').textContent()).trim(), 'Login test fix', 'Enter saves the title');
    await settles(() => row('flaky').locator('.ds-conversation-list__open').evaluate((el) => el === document.activeElement), true, 'and focus goes back to the row');
    await row('flaky').hover();
    await row('flaky').getByRole('button', { name: 'Rename' }).click();
    await row('flaky').locator('input').fill('Nope');
    await page.keyboard.press('Escape');
    await settles(async () => (await row('flaky').locator('.ds-conversation-list__title').textContent()).trim(), 'Login test fix', 'Esc keeps the old title');
    await row('pricing').hover();
    await row('pricing').getByRole('button', { name: 'Delete' }).click();
    await settles(async () => (await row('pricing').locator('.ds-conversation-list__deleted').textContent()).trim(), 'Chat deleted', 'Delete offers Undo');
    const undo = row('pricing').getByRole('button', { name: 'Undo' });
    await settles(() => undo.evaluate((el) => el === document.activeElement), true, 'with focus on Undo');
    await undo.click();
    await settles(() => row('pricing').locator('.ds-conversation-list__open').evaluate((el) => el === document.activeElement), true, 'Undo brings the row back, focused');
    await row('lisbon').hover();
    await row('lisbon').getByRole('button', { name: 'Pin' }).click();
    await settles(() => root.locator('.ds-conversation-list__group').first().locator('[data-chat]').evaluateAll((els) => els.map((el) => el.dataset.chat)), ['budget', 'lisbon'], 'Pin moves the chat under Pinned');
  },
  'branch switcher: ‹ › step between versions with the message and answer; Edit opens a field, Send stays off until it changes, Enter sends version 4, which writes, then answers; Esc cancels': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-branch-switcher--playground&viewMode=story`);
    const root = page.locator('.ds-branch-switcher');
    const counter = () => root.locator('.ds-branch-switcher__counter').textContent().then((t) => t.trim());
    const bubble = () => root.locator('.ds-branch-switcher__bubble').textContent().then((t) => t.trim());
    await root.locator('.ds-branch-switcher__counter').waitFor();
    assert.equal(await counter(), '3 / 3');
    assert.equal(await root.getByRole('button', { name: 'Next version' }).isDisabled(), true, 'the latest version has no Next');
    await root.getByRole('button', { name: 'Previous version' }).click();
    await settles(counter, '2 / 3', '‹ goes back a version');
    assert.equal(await bubble(), 'Summarize the v2.81 release for the changelog.', 'with its message');
    assert.match(await root.locator('.ds-branch-switcher__text').textContent(), /^v2\.81: seven/, 'and its answer');
    await root.getByRole('button', { name: 'Previous version' }).click();
    await settles(() => root.getByRole('button', { name: 'Next version' }).evaluate((el) => el === document.activeElement), true, 'at the first version focus moves to Next');
    await root.getByRole('button', { name: 'Edit message' }).click();
    const field = root.locator('.ds-branch-switcher__field textarea');
    await settles(() => field.evaluate((el) => el === document.activeElement), true, 'Edit focuses the field');
    const send = root.getByRole('button', { name: /^Send/ });
    assert.equal(await send.isDisabled(), true, 'Send is off while the text is unchanged');
    assert.equal(await root.locator('.ds-branch-switcher__answer').getAttribute('inert'), '', 'and the answer is inert');
    await page.keyboard.press('Escape');
    await settles(() => root.locator('.ds-branch-switcher__field').count(), 0, 'Esc cancels');
    await settles(() => root.getByRole('button', { name: 'Edit message' }).evaluate((el) => el === document.activeElement), true, 'and focus goes back to Edit');
    await root.getByRole('button', { name: 'Edit message' }).click();
    await field.fill('Summarize the v2.81 release in one line.');
    await settles(() => send.isDisabled(), false, 'a change turns Send on');
    await page.keyboard.press('Enter');
    await settles(counter, '4 / 4', 'Enter sends a new version and shows it');
    assert.equal(await bubble(), 'Summarize the v2.81 release in one line.');
    await settles(() => root.locator('.ds-branch-switcher__writing').count(), 1, 'its answer is being written');
    await page.waitForFunction(() => document.querySelector('.ds-branch-switcher__text') !== null, null, { timeout: 4000 });
    await root.getByRole('button', { name: 'Good answer' }).click();
    await settles(() => root.getByRole('button', { name: 'Good answer' }).getAttribute('aria-pressed'), 'true', 'thumbs up is pressed');
  },
  'response variants: the pick waits until both answers are written; I prefer this keeps one and folds the other away with focus on Undo; Undo brings both back': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-response-variants--playground&viewMode=story`);
    const root = page.locator('.ds-response-variants');
    await root.locator('.ds-response-variants__variant').first().waitFor();
    assert.equal(await root.locator('.ds-response-variants__prefer').first().isDisabled(), true, 'the pick waits while they think');
    await page.waitForFunction(() => document.querySelectorAll('.ds-response-variants__variant[aria-busy]').length === 0, null, { timeout: 8000 });
    await settles(() => root.locator('.ds-response-variants__prefer:disabled').count(), 0, 'once both are written either can be kept');
    await root.locator('[data-variant="b"] .ds-response-variants__prefer').click();
    await settles(async () => (await root.locator('.ds-response-variants__folded-text').textContent()).trim(), 'You kept Response 2. Response 1 is folded away.', 'the other is folded away');
    assert.match(await root.locator('.ds-response-variants__answer .ds-response-variants__text').textContent(), /^Keep 9:00/, 'the kept one stays in the chat');
    const undo = root.getByRole('button', { name: 'Undo' });
    await settles(() => undo.evaluate((el) => el === document.activeElement), true, 'focus moves to Undo');
    await undo.click();
    await settles(() => root.locator('.ds-response-variants__variant').count(), 2, 'Undo brings both back');
    await settles(() => root.locator('[data-variant="b"] .ds-response-variants__prefer').evaluate((el) => el === document.activeElement), true, 'with focus on the one that was kept');
  },
  'welcome screen: a starter types its prompt into the composer; typing yourself stops it; Enter completes it, then sends; reduced motion puts it in whole': async (page, base) => {
    const url = `${base}/iframe.html?id=patterns-welcome-screen--playground&viewMode=story`;
    await page.goto(url);
    const root = page.locator('.ds-welcome-screen');
    const field = root.locator('textarea');
    const card = (name) => root.getByRole('button', { name });
    await field.waitFor();
    assert.equal((await root.locator('h2').textContent()).trim(), 'Good evening, Tomek');
    await card(/^Explain some code/).click();
    await settles(() => field.evaluate((el) => el === document.activeElement), true, 'picking a starter moves focus to the composer');
    await page.waitForFunction(() => document.querySelector('.ds-welcome-screen textarea').value.length > 3);
    assert.equal(await root.locator('.ds-welcome-screen__starter--typing').count(), 1, 'the card is marked while it types');
    await page.keyboard.press('End');
    await page.keyboard.type('!');
    await settles(() => root.locator('.ds-welcome-screen__starter--typing').count(), 0, 'typing yourself lets the card go');
    const stopped = await field.inputValue();
    assert.match(stopped, /!/);
    await page.waitForTimeout(150);
    assert.equal(await field.inputValue(), stopped, 'and no more letters arrive');
    await card(/^Summarize a document/).click();
    await page.waitForFunction(() => document.querySelector('.ds-welcome-screen textarea').value.startsWith('Sum'));
    await page.keyboard.press('Enter');
    await settles(() => field.inputValue(), 'Summarize the key points of the PDF I attach, in five bullets, and list any dates or numbers it mentions.', 'Enter completes the prompt');
    await settles(() => root.locator('.ds-welcome-screen__starter--typing').count(), 0, 'and lets the card go');
    assert.equal((await root.locator('.ds-welcome-screen__subtitle').textContent()).trim(), 'What should we get done?', 'without sending it');
    await page.keyboard.press('Enter');
    await settles(async () => (await root.locator('.ds-welcome-screen__subtitle').textContent()).trim(), 'Sent. Your chat would start here.', 'the next Enter sends');
    assert.equal(await field.inputValue(), '');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await card(/^Plan my week/).click();
    await settles(async () => (await field.inputValue()).endsWith('Friday afternoon free.'), true, 'reduced motion puts the prompt in whole');
    await page.emulateMedia({ reducedMotion: null });
  },
  'mention menu: @ and / open the list; arrows move, Enter and Tab pick, a click picks; Backspace removes a chip whole; Escape closes; Enter sends with the mentions': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-mention-menu--playground&viewMode=story`);
    const root = page.locator('.ds-mention-menu');
    const field = root.locator('textarea');
    const active = async () => (await root.locator('[aria-selected="true"] .ds-mention-menu__name').textContent()).trim();
    const options = () => root.getByRole('option').count();
    const divider = () => root.locator('.ds-ai-composer').evaluate((el) => getComputedStyle(el).boxShadow);
    const line = await divider();
    await field.click();
    await page.waitForTimeout(250);
    assert.equal(await divider(), line, 'the line over the field keeps its colour with focus');
    assert.equal(await options(), 0, 'the list is closed at rest');
    await page.keyboard.type('Ask @');
    await settles(options, 5, '@ lists people, agents and files');
    assert.equal(await active(), 'Maya Chen');
    assert.equal(await field.evaluate((el) => document.getElementById(el.getAttribute('aria-controls'))?.getAttribute('role')), 'listbox', 'the field controls the list');
    await settles(() => field.evaluate((el) => document.getElementById(el.getAttribute('aria-activedescendant'))?.getAttribute('aria-selected')), 'true', 'the field points at the lit option');
    await page.keyboard.press('ArrowDown');
    await settles(active, 'Marek Nowak', 'ArrowDown moves');
    await page.keyboard.press('ArrowUp');
    await settles(active, 'Maya Chen', 'ArrowUp moves back');
    await page.keyboard.type('mai');
    await settles(active, 'Mail agent', 'typing filters');
    await page.keyboard.press('Enter');
    await settles(() => field.inputValue(), 'Ask @Mail agent ', 'Enter picks instead of sending');
    await settles(options, 0, 'and closes the list');
    await settles(() => root.locator('.ds-ai-composer-token').count(), 1, 'the pick is a chip');
    await page.keyboard.type('and @may');
    await settles(active, 'Maya Chen', 'a second @ opens it again');
    await page.keyboard.press('Tab');
    await settles(() => field.inputValue(), 'Ask @Mail agent and @Maya Chen ', 'Tab picks too');
    assert.equal(await field.evaluate((el) => el === document.activeElement), true, 'and keeps the focus');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    await settles(async () => (await field.inputValue()).trimEnd(), 'Ask @Mail agent and', 'Backspace removes the chip whole');
    await field.fill('');
    await page.keyboard.type('@may');
    await page.keyboard.press('Enter');
    await settles(() => field.inputValue(), '@Maya Chen ', 'a mention');
    await page.keyboard.type('@mail');
    await page.keyboard.press('Enter');
    await settles(() => field.inputValue(), '@Maya Chen  @Mail agent ', 'the next one right after it stands two spaces away');
    const chip = root.locator('.ds-ai-composer-token').first();
    const between = () => chip.evaluate((el) => el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().right);
    const gap = await between();
    assert.ok(gap > 2.5 && gap < 4.5, `the words of a mention stand one normal space apart (${gap} px)`);
    await field.evaluate((el) => (el.closest('.ds-ai-composer').style.width = '110px'));
    await field.fill('Please, ask about @Maya Chen now');
    await settles(() => chip.evaluate((el) => el.hasAttribute('data-wrapped') && getComputedStyle(el.children[0]).position), 'static', 'a mention over a line end keeps its words in place');
    await field.evaluate((el) => (el.closest('.ds-ai-composer').style.width = ''));
    await field.fill('Send @');
    await settles(options, 5, 'the list is open');
    await page.keyboard.press('Escape');
    await settles(options, 0, 'Escape closes it');
    assert.equal(await field.inputValue(), 'Send @', 'and keeps the text');
    await field.fill('/');
    await settles(options, 4, '/ lists the commands');
    await root.getByRole('option', { name: /\/plan/ }).click();
    await settles(() => field.inputValue(), '/plan ', 'a click picks');
    assert.equal(await field.evaluate((el) => el === document.activeElement), true, 'and focus stays in the field');
    await field.fill('Hi @zoe');
    await settles(async () => (await root.locator('.ds-mention-menu__empty-title').textContent()).trim(), 'No one matches “zoe”', 'no match says so');
    await field.fill('Share it with @Maya Chen');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    await settles(async () => (await root.locator('.ds-mention-menu__message').textContent()).trim(), 'On it, with Maya Chen.', 'Enter sends with the mentions');
    await settles(() => field.inputValue(), '', 'and the field empties');
  },
  'voice input: the mic starts listening with focus on Stop; the mic button mutes; Escape cancels; Stop puts the words in the message; Send has the answer read, Stop ends it': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-voice-input--playground&viewMode=story`);
    const root = page.locator('.ds-voice-input');
    const field = root.locator('textarea');
    const label = async () => (await root.locator('.ds-voice-input__label').textContent()).trim();
    const focused = (locator) => () => locator.evaluate((el) => el === document.activeElement);
    await root.getByRole('button', { name: 'Talk' }).click();
    await settles(label, 'Listening', 'the mic starts listening');
    await settles(focused(root.getByRole('button', { name: 'Stop recording' })), true, 'with focus on Stop');
    await page.waitForFunction(() => document.querySelector('.ds-voice-input textarea').value.startsWith('Remind me'));
    assert.equal(await field.evaluate((el) => el.readOnly), true, 'the words heard are read only');
    await settles(() => root.locator('.ds-ai-composer__wave').evaluate((el) => el.getAnimations().length), 1, 'the waveform glides');
    await root.getByRole('button', { name: 'Turn the mic off' }).click();
    await settles(label, 'Mic is off', 'the mic button mutes');
    const words = await field.inputValue();
    await page.waitForTimeout(600);
    assert.equal(await field.inputValue(), words, 'nothing is heard while muted');
    await root.getByRole('button', { name: 'Turn the mic on' }).click();
    await settles(label, 'Listening', 'and turns it back on');
    await page.keyboard.press('Escape');
    await settles(() => root.locator('.ds-voice-input__status').count(), 0, 'Escape cancels');
    await settles(focused(field), true, 'with focus back in the message');
    assert.equal(await field.inputValue(), '', 'and drops what was heard');
    await root.getByRole('button', { name: 'Talk' }).click();
    await page.waitForFunction(() => document.querySelector('.ds-voice-input textarea').value.startsWith('Remind me'));
    await root.getByRole('button', { name: 'Stop recording' }).click();
    await settles(label, 'Transcribing', 'Stop reads the last words');
    await settles(() => root.locator('.ds-voice-input__status').count(), 0, 'then the bar goes');
    assert.match(await field.inputValue(), /^Remind me/, 'and the words are in the message');
    await settles(focused(field), true, 'ready to edit');
    await page.keyboard.press('Enter');
    await settles(() => root.locator('.ds-voice-input__speaking').count(), 1, 'Send has the answer read aloud');
    await root.getByRole('button', { name: 'Stop', exact: true }).click();
    await settles(() => root.locator('.ds-voice-input__speaking').count(), 0, 'Stop ends it');
    await settles(focused(field), true, 'with focus back in the message');
  },
  'artifact panel: a version shows its text and its changes; Copy confirms for the version in view; a new version streams in, is followed until you scroll up; Close gives focus back to Open': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-artifact-panel--playground&viewMode=story`);
    const root = page.locator('.ds-artifact-panel');
    const note = async () => (await root.locator('.ds-artifact-panel__note').textContent()).trim();
    const button = (name) => root.getByRole('button', { name, exact: true });
    const changed = () => root.locator('.ds-artifact-panel__line--changed').count();
    await settles(note, '4 lines changed from v2 · A friendlier intro, the date added', 'the newest version is in view');
    assert.equal(await changed(), 4, 'its changed lines are marked');
    await button('v1').click();
    await settles(note, 'First version · 1:58 PM', 'v1 is the first');
    assert.equal(await changed(), 0, 'with nothing to compare');
    await button('v1').click();
    await settles(() => button('v1').getAttribute('aria-pressed'), 'true', 'pressing the open version again keeps it');
    await button('Copy').click();
    await settles(() => button('Copied').count(), 1, 'Copy confirms');
    await button('v2').click();
    await settles(() => button('Copy').count(), 1, 'another version has not been copied');
    const download = page.waitForEvent('download');
    await button('Download').click();
    assert.equal((await download).suggestedFilename(), 'release-notes.md', 'Download saves the file under its name');
    // In a panel lower than its text, the text scrolls and the writing is followed.
    await root.evaluate((el) => (el.style.height = '220px'));
    const body = root.getByRole('region');
    const fromEnd = () => body.evaluate((el) => Math.round(el.scrollHeight - el.scrollTop - el.clientHeight));
    await page.getByRole('button', { name: 'Ask for a longer intro' }).click();
    await settles(() => button('v4').getAttribute('aria-pressed'), 'true', 'the new version is shown');
    await settles(() => button('Copy').isDisabled(), true, 'Copy waits while it is written');
    await page.waitForFunction(() => document.querySelector('.ds-artifact-panel__body').scrollTop > 20);
    assert.ok((await fromEnd()) <= 24, 'the panel follows the text');
    await body.evaluate((el) => (el.scrollTop = 0));
    await settles(note, '1 line changed from v3 · A longer intro', 'once written its changes are counted');
    assert.equal(await body.evaluate((el) => el.scrollTop), 0, 'scrolling up stops the following');
    assert.equal(await button('Copy').isDisabled(), false, 'and Copy is back');
    await button('Close').click();
    await settles(() => root.count(), 0, 'Close closes the panel');
    const open = page.getByRole('button', { name: 'Open release-notes.md' });
    await settles(() => open.evaluate((el) => el === document.activeElement), true, 'focus goes back to Open');
    await open.click();
    await settles(() => root.count(), 1, 'which opens it again');
  },
  'source viewer: opens on the first citation; the numbers and arrows jump, scroll and say the page; an arrow that goes off passes focus on; a passage that has gone says so': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-source-viewer--playground&viewMode=story`);
    const root = page.locator('.ds-source-viewer');
    const text = (part) => async () => (await root.locator(`.ds-source-viewer__${part}`).textContent()).trim();
    const button = (name) => root.getByRole('button', { name, exact: true });
    const inView = () =>
      root.evaluate((el) => {
        const pane = el.querySelector('.ds-source-viewer__document').getBoundingClientRect();
        const mark = el.querySelector('.ds-source-viewer__passage--open')?.getBoundingClientRect();
        return mark !== undefined && mark.top >= pane.top && mark.bottom <= pane.bottom;
      });
    await settles(text('status'), 'Opening Q1-research.pdf', 'the document opens');
    await settles(text('status'), 'Citation 1, page 3', 'then shows the first citation');
    await settles(text('page'), 'p 3 of 12', 'and its page');
    await settles(inView, true, 'the passage is in view');
    assert.equal(await button('Previous citation').isDisabled(), true);
    await button('Citation 4').click();
    await settles(text('passage--open'), 'Cost per finished task fell from $0.42 to $0.27 once budgets were set per agent.', 'a number jumps to its passage');
    await settles(inView, true, 'scrolled into view');
    await settles(text('page'), 'p 9 of 12', 'the header follows');
    assert.equal(await text('gap')(), 'Pages 4–8', 'pages without a citation fold into a gap');
    await button('Citation 4').click();
    await settles(() => button('Citation 4').getAttribute('aria-pressed'), 'true', 'pressing the open one again keeps it');
    await root.locator('.ds-source-viewer__document').evaluate((el) => (el.scrollTop = 0));
    await settles(text('page'), 'p 3 of 12', 'scrolling away says the page in view');
    await button('Previous citation').click();
    await settles(text('missing'), 'Citation 3 is no longer on page 7', 'a passage that has gone says so');
    await root.getByRole('button', { name: 'Open the file' }).click();
    await settles(() => page.getByText('The file would open here.').count(), 1, 'and offers the file');
    await button('Next citation').click();
    await settles(() => button('Previous citation').evaluate((el) => el === document.activeElement), true, 'at the end focus moves to the other arrow');
    await settles(inView, true, 'and the passage is back in view');
  },
  'pinned context: a chip pins its fact and is lit for a moment; Edit saves with Enter and blur, Escape cancels; Unpin gives the fact back with focus; a reply lists the pins it used': async (page, base) => {
    await page.goto(`${base}/iframe.html?id=patterns-pinned-context--playground&viewMode=story`);
    const root = page.locator('.ds-pinned-context');
    const pins = () => root.locator('.ds-pinned-context__text').allTextContents();
    const button = (name) => root.getByRole('button', { name, exact: true });
    const focused = (locator) => () => locator.evaluate((el) => el === document.activeElement);
    await button('Budget €900').click();
    await settles(pins, ['Budget is €900'], 'the fact is pinned');
    await settles(() => root.locator('.ds-pinned-context__pin--new').count(), 1, 'and lit');
    assert.equal(await button('Budget €900').getAttribute('aria-pressed'), 'true');
    assert.equal(await focused(button('Budget €900'))(), true, 'the chip keeps the focus');
    await button('For two').click();
    await settles(pins, ['For two', 'Budget is €900'], 'the newest is on top');
    await page.waitForFunction(() => document.querySelector('.ds-pinned-context__pin--new') === null, null, { timeout: 4000 }); // the light fades
    const field = root.getByRole('textbox');
    await button('Edit Budget is €900').click();
    await settles(focused(field), true, 'Edit opens a field');
    await field.fill('Budget is €1,100');
    await page.keyboard.press('Escape');
    await settles(pins, ['For two', 'Budget is €900'], 'Escape cancels');
    await settles(focused(button('Edit Budget is €900')), true, 'with focus back on Edit');
    await page.keyboard.press('Enter');
    await field.fill('Budget is €1,100');
    await page.keyboard.press('Enter');
    await settles(pins, ['For two', 'Budget is €1,100'], 'Enter saves');
    await settles(focused(button('Edit Budget is €1,100')), true, 'with focus back on Edit');
    await button('Edit For two').click();
    await field.fill('For two adults');
    await root.locator('.ds-pinned-context__bubble').click();
    await settles(pins, ['For two adults', 'Budget is €1,100'], 'leaving the field saves too');
    await page.getByRole('button', { name: 'Ask for another day 3' }).click();
    await settles(() => root.locator('.ds-pinned-context__uses').allTextContents(), ['used 1×', 'used 1×'], 'the reply used them');
    await settles(async () => (await root.locator('.ds-pinned-context__used .ds-badge').allTextContents()).map((t) => t.trim()), ['For two adults', 'Budget is €1,100'], 'and lists them');
    await button('Unpin For two adults').click();
    await settles(pins, ['Budget is €1,100'], 'Unpin takes it off');
    await settles(focused(button('For two')), true, 'focus goes to its chip in the message');
    assert.equal(await button('For two').getAttribute('aria-pressed'), 'false');
    await button('Budget €900').click();
    await settles(() => root.locator('.ds-pinned-context__empty').count(), 1, 'pressing a pinned chip unpins it');
  },
};
