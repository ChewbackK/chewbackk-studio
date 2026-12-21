import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

// Reprend les critères de l'ancien scripts/audit-mobile.mjs : le hero
// Blueprint et le menu se comportent différemment au tactile et à la souris.

/** Bloc .reveal sous le hero : encore masqué juste sous l'écran, révélé en y entrant. */
async function expectRevealOnEnter(page: Page): Promise<void> {
  const statement = page.locator(".manifesto__statement");
  await statement.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - window.innerHeight - 40));
  await page.waitForTimeout(400);
  await expect(statement).toHaveCSS("opacity", "0");
  await statement.scrollIntoViewIfNeeded();
  await expect(statement).toHaveCSS("opacity", "1");
}

test("hero : titre composé, plan adapté au pointeur, rien de tronqué", async ({ page, isMobile }) => {
  await page.goto("/");
  const hero = page.locator("[data-hero]");
  await expect(hero).toHaveClass(/is-done/, { timeout: 6000 });
  await expect(page.locator(".hero__char")).toHaveCount(9);

  if (isMobile) {
    // Plan allégé : sans cartouche (il chevauchait les CTA) ni cote vivante
    // (elle chevauchait le titre).
    await expect(page.locator("[data-plan-base] text")).toHaveCount(0);
    await expect(page.locator("[data-datum-read]")).toBeHidden();
    // Pas d'épinglage au tactile : un swipe ne doit jamais être retenu.
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
  } else {
    await expect(page.locator("[data-plan-base] text")).toHaveCount(3);
    // Desktop : hero épinglé, et navbar + hero = exactement un écran.
    await expect(page.locator(".pin-spacer")).toHaveCount(1);
    const box = await hero.boundingBox();
    expect(Math.abs(box!.y + box!.height - page.viewportSize()!.height)).toBeLessThanOrEqual(2);
  }

  // Les libellés du bloc (« Délai »...) ne débordent pas de leur boîte.
  const truncated = await page
    .locator(".hero__block dt")
    .evaluateAll((dts) => dts.filter((dt) => dt.scrollWidth > Math.ceil(dt.getBoundingClientRect().width)).length);
  expect(truncated).toBe(0);
});

// L'épinglage du hero allonge la page de 75 % d'un écran : s'il n'est pas compté,
// les blocs s'animent sous le bord de l'écran et sont finis avant d'être vus.
test("apparitions au scroll : jouées à l'écran, pas avant", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-hero]")).toHaveClass(/is-done/, { timeout: 6000 });
  await expectRevealOnEnter(page);
});

test("menu mobile : ouverture, page figée, fermeture à Échap", async ({ page, isMobile }) => {
  test.skip(!isMobile, "le menu burger n'existe que sous 640 px");
  await page.goto("/");
  const burger = page.locator("[data-nav-burger]");
  await burger.click();
  await expect(burger).toHaveAttribute("aria-expanded", "true");
  await expect(burger).toHaveAttribute("aria-label", "Fermer le menu");
  await expect(page.locator("html")).toHaveClass(/is-menu-open/);
  await expect(page.locator("[data-nav-scrim]")).toBeVisible();
  expect(await page.locator("#contenu").evaluate((el) => (el as HTMLElement).inert)).toBe(true);

  await page.keyboard.press("Escape");
  await expect(burger).toHaveAttribute("aria-expanded", "false");
  await expect(burger).toBeFocused();
  await expect(page.locator("html")).not.toHaveClass(/is-menu-open/);
});

test("navigation : le lien actif suit la page", async ({ page, isMobile }) => {
  test.skip(isMobile, "liens visibles dans la barre en desktop uniquement");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Navigation principale" });
  await nav.getByRole("link", { name: "Services" }).click();
  await expect(page).toHaveURL(/\/services/);
  await expect(nav.locator('a[aria-current="page"]')).toHaveAttribute("href", "/services");
});

// ClientRouter remplace les attributs de <html> à chaque navigation interne :
// la classe `js` y passait aussi, et avec elle les états masqués de départ. Le
// titre s'affichait avant son entrée et les blocs .reveal n'apparaissaient plus
// au scroll, sans que les tests en chargement direct ne voient rien.
test("navigation : les animations d'entrée se jouent aussi en arrivant par un lien", async ({ page }) => {
  await page.goto("/services/");
  // Relevé juste après l'échange des pages, avant l'affichage de la nouvelle.
  // Un rechargement complet ferait échouer l'attente : c'est bien la navigation
  // interne qui est testée.
  const titleAtSwap = page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        document.addEventListener(
          "astro:after-swap",
          () => resolve(getComputedStyle(document.querySelector("[data-hero-title]")!).visibility),
          { once: true },
        );
      }),
  );
  await page.getByRole("link", { name: "Chewbackk Studio - accueil" }).click();
  expect(await titleAtSwap).toBe("hidden");
  await expect(page.locator("[data-hero]")).toHaveClass(/is-done/, { timeout: 6000 });
  await expect(page.locator("[data-hero-title]")).toBeVisible();
  await expectRevealOnEnter(page);
});
