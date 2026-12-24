import { test, expect } from '@playwright/test';

test('login, settings, theme and logout against the private API', async ({page})=>{
  await page.goto('/');
  await page.getByLabel('Nazwa użytkownika').fill('browser-owner');
  await page.getByLabel('Hasło',{exact:true}).fill('browser-test-password-only');
  await page.getByRole('button',{name:'Zaloguj się',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Dzisiaj',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Ustawienia',exact:true}).click();
  await page.getByLabel('Nazwa przestrzeni').fill('Testowy zespół MailLido');
  await page.getByRole('button',{name:'Zapisz zmiany'}).click();
  await expect(page.getByRole('status')).toContainText('Zapisano');
  await page.getByRole('button',{name:'Włącz ciemny motyw'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  for(const width of [320,390,768,1024,1440,1920]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await expect(page.getByLabel('Nazwa przestrzeni')).toBeVisible();
  }
  await page.screenshot({path:'test-results/workspace-desktop.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button',{name:'Otwórz menu'}).click();
  await expect(page.getByRole('link',{name:'Kontakty',exact:true})).toBeVisible();
  await page.keyboard.press('Escape');
  await page.screenshot({path:'test-results/workspace-mobile.png',fullPage:true});
  await page.getByRole('button',{name:'Wyloguj',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Witaj w MailLido'})).toBeVisible();
});
