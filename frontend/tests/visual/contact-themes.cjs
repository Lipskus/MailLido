// Run from frontend with node tests/visual/contact-themes.cjs after installing Playwright.
const {
  chromium
} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
fs.mkdirSync('test-results/themes', {
  recursive: true
});
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  });
  try {
    let p = await b.newPage({
      viewport: {
        width: 1586,
        height: 992
      },
      colorScheme: 'light'
    });
    const errors = [];
    p.on('pageerror', error => errors.push(error.message));
    const users = ['Jan Wrona', 'Ewa Maj', 'Marta Nowak', 'Piotr Król', 'Anna Lis', 'Tomasz Kot', 'Michał Zając', 'Katarzyna Śliwa', 'Rafał Płonka', 'Justyna Dąbrowska'].map((name, i) => ({
      id: String(i + 1),
      name,
      custom: {
        position: ['Dyrektor operacyjny', 'Kierownik marketingu', 'Dyrektor sprzedaży', 'Dyrektor ds. rozwoju', 'Account Manager', 'Prezes zarządu', 'Dyrektor IT', 'Kierownik zakupów', 'Dyrektor finansowy', 'Specjalista ds. marketingu'][i],
        phone: '+48 500 123 456',
        relationship: ['Klient', 'Prospekt', 'Klient', 'Partner', 'Klient', 'Prospekt', 'Klient', 'Prospekt', 'Partner', 'Klient'][i],
        owner_label: 'Adam Lis',
        last_contact: ['15 sty 2025', '14 sty 2025', '16 sty 2025', '10 sty 2025', '8 sty 2025', '7 sty 2025', '3 sty 2025', '30 gru 2024', '20 gru 2024', '18 gru 2024'][i]
      },
      company: ['Portico', 'Solena', 'Nordline', 'Navis', 'Baltica', 'Sfera', 'Invero', 'Lumen', 'Vergo', 'Altera'][i],
      email: name.split(' ')[0].toLowerCase() + '@example.pl',
      language: 'pl',
      revision: 1
    }));
    let theme = 'system';
    await p.route('**/*', async r => {
      let u = new URL(r.request().url()),
        path = u.pathname.slice(8);
      if (u.pathname.startsWith('/crm/')) return r.fulfill({
        path: 'public' + u.pathname + (u.pathname.endsWith('/') ? 'index.html' : '')
      });
      if (r.request().method() === 'PUT') theme = r.request().postDataJSON().theme;
      let json = {
        'session/': {
          role: 'admin',
          username: 'Adam Lis',
          workspace: 'Konto firmowe'
        },
        'account/theme/': {
          theme
        },
        'contacts/fields/': [{
          key: 'position',
          label: 'Stanowisko',
          kind: 'text'
        }, {
          key: 'phone',
          label: 'Telefon',
          kind: 'text'
        }, {
          key: 'owner_label',
          label: 'Opiekun',
          kind: 'choice',
          options: ['Adam Lis']
        }],
        'contacts/': {
          results: users,
          count: 10
        },
        'contacts/3/': users[2],
        'contacts/3/history/': {
          notes: [],
          conversations: [],
          submissions: [],
          exclusions: []
        },
        'tasks/': {
          count: 0,
          results: []
        },
        'sales/assignees/': {
          results: []
        },
        'auth/csrf/': {
          csrfToken: 'test'
        }
      }[path];
      if (!json && path !== 'auth/logout/') errors.push('Unexpected request: ' + path);
      await r.fulfill({
        json: json || {}
      });
    });
    await p.goto('http://localhost/crm/');
    await p.getByText('Marta Nowak', {
      exact: true
    }).first().click({
      timeout: 3000
    });
    await p.locator('#edit input[name=name]').waitFor({
      timeout: 3000
    });
    await p.waitForTimeout(360);
    await p.locator('[name=extra-phone]').focus();
    await p.waitForTimeout(260);
    await p.screenshot({
      path: 'test-results/themes/light.png'
    });
    await p.locator('#edit input[name=name]').fill('draft');
    for (let mode of ['dark', 'light', 'system']) {
      await p.locator('.account-menu summary').click();
      await p.selectOption('#theme-picker', mode);
      await p.waitForFunction(mode => document.querySelector('#theme-picker').value === mode && !document.querySelector('#theme-picker').disabled, mode, {
        timeout: 2000
      });
      assert.equal(await p.locator('#edit input[name=name]').inputValue(), 'draft');
      await p.locator('.account-menu summary').click();
      if (mode === 'dark') {
        await p.waitForTimeout(350);
        await p.locator('#edit button[type=reset]').click();
        await p.locator('[name=extra-phone]').focus();
        await p.waitForTimeout(260);
        await p.screenshot({
          path: 'test-results/themes/dark.png'
        });
        await p.locator('#edit input[name=name]').fill('draft');
      }
    }
    const filters = p.locator('#search [aria-controls="page-filters"]');
    await filters.click();
    await p.locator('tbody input[type=checkbox]').first().check();
    assert.equal(await p.locator('thead input').evaluate(el=>el.indeterminate), true);
    await p.locator('#page-filters input').check();
    assert.equal(await p.locator('tbody tr:visible').count(), 1);
    await p.locator('#page-filters input').uncheck();
    await p.locator('thead input').check();
    assert.equal(await p.locator('tbody input:checked').count(), 10);
    await p.locator('thead input').uncheck();
    await filters.click();
    await p.locator('th .sort').last().click();
    assert.equal(await p.locator('tbody .record').first().textContent(), 'Justyna Dąbrowska');
    await p.locator('th .sort').first().click();
    assert.equal(await p.locator('tbody .record').first().textContent(), 'Anna Lis');
    await p.locator('tr.picked .more').click();
    assert.equal(await p.locator('tr.picked .row-extra a').getAttribute('href'), '#contacts/3');
    await p.locator('tr.picked .more').click();
    await p.locator('.account-menu summary').click();
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.account-menu').evaluate(el=>el.open), false);
    assert.equal(await p.locator('#edit input[name=name]').inputValue(), 'draft');
    console.log('Page filters, sorting, row actions and account keyboard controls OK');
    await p.emulateMedia({
      colorScheme: 'dark',
      reducedMotion: 'reduce'
    });
    await p.waitForSelector('html[data-theme=dark]', {
      timeout: 2000
    });
    for (let width of [320, 375, 768, 1024, 1100, 1280, 1440, 1586, 1920]) {
      await p.setViewportSize({
        width,
        height: 900
      });
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
      for (const selector of ['header', '.layout .scroll']) {
        const overflow = await p.locator(selector).evaluate(el => el.scrollWidth - el.clientWidth);
        assert.equal(overflow, 0, selector + ' overflow at ' + width);
      }
      assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
    }
    await p.locator('#edit button[type=reset]').click();
    await p.locator('[name=extra-phone]').fill('1234');
    const call = p.waitForRequest(r => r.method() === 'PATCH', {
      timeout: 3000
    });
    await p.locator('#edit button.primary').click();
    const patch = (await call).postDataJSON();
    assert.deepEqual(patch.custom, {
      ...users[2].custom,
      phone: '1234'
    });
    assert.equal(patch.revision, 1);
    assert.ok(!Object.keys(patch).some(k => k.startsWith('extra-')));
    console.log('PATCH OK');
    await p.waitForTimeout(300);
    await p.locator('.shortcuts button[aria-label="Historia kontaktu"]').click({
      timeout: 2000
    });
    assert.equal(await p.evaluate(() => document.activeElement.id), 'contactEvents');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#edit', {
      state: 'detached',
      timeout: 2000
    });
    console.log('History + Escape OK');
    await p.locator('header [data-do=logout]').click({
      timeout: 2000
    });
    await p.waitForSelector('#login', {
      timeout: 2000
    });
    assert.equal(await p.locator('main').getAttribute('data-section'), null);
    assert.equal(await p.locator('html').getAttribute('data-theme'), null);
    assert.deepEqual(errors, []);
    console.log('Logout and layout OK');
    await compareImages(b, 'light', 'makieta-jasna');
    await compareImages(b, 'dark', 'makieta-ciemna');
  } finally {
    await b.close();
  }
})();
async function compareImages(browser, name, reference) {
  const page = await browser.newPage();
  const png = path => 'data:image/png;base64,' + fs.readFileSync(path, 'base64');
  const result = await page.evaluate(async sources => {
    const [render, mock] = await Promise.all(sources.map(async src => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    }));
    const canvas = document.createElement('canvas');
    const width = canvas.width = Math.min(render.width, mock.width);
    const height = canvas.height = Math.min(render.height, mock.height);
    const ctx = canvas.getContext('2d', {
      willReadFrequently: true
    });
    function pixels(image) {
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, width, height).data;
    }
    const a = pixels(render),
      b = pixels(mock);
    let different = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 40) different++;
    }
    return {
      width,
      height,
      different,
      percent: (100 * different / (width * height)).toFixed(2)
    };
  }, [png('test-results/themes/' + name + '.png'), png('../docs/product-pl/' + reference + '.png')]);
  await page.close();
  console.log(name, result);
}
