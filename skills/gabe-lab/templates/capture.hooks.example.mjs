/* capture.hooks.mjs: optional async functions that capture.config.json steps call by name:
 *     { "hook": "login", "args": { "role": "member" } }
 * Each hook receives one object:
 *   page      the Playwright Page (the app is open in it)
 *   context   the Playwright BrowserContext (cookies, storage, request)
 *   args      the step's "args" object ({} when absent)
 *   config    the parsed capture.config.json
 *   labDir    absolute path of the lab folder
 *   appUrl    the resolved app URL
 *   log       console.log with a "capture:" prefix
 * A hook that throws marks the state or fragment that ran it as skipped; the capture goes on.
 * Both hooks below do nothing: fill them in for your app, or delete this file if no step uses a hook. */

/** Sign in so the states show a real session. Typical bodies:
 *    - fill the form:   await page.fill('#email', process.env.LAB_USER); await page.click('button[type=submit]');
 *    - reuse a session: await context.addCookies([...]) or point app.storageState at a saved state file
 *    - a test-login button the app ships for automation: await page.click('[data-testid="test-login"]');
 *  Never write a real password into this file; read it from the environment. */
export async function login({ page, context, args, log }) {
  log('login hook: nothing to do');
}

/** Put the app into a known data state before capture (so two captures show the same thing). Typical bodies:
 *    - call a fixture endpoint:  await context.request.post(new URL('/test/seed', appUrl).href, { data: args });
 *    - set storage:              await page.evaluate((v) => localStorage.setItem('seed', v), args.name);
 *    - upload a file:            await page.setInputFiles('input[type=file]', labDir + '/fixtures/sample.json'); */
export async function seed({ page, args, appUrl, log }) {
  log('seed hook: nothing to do');
}
