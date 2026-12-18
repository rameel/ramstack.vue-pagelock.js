import { test, expect } from "@playwright/test";
import { isLocked, open, update } from "./helpers.js";

test.beforeEach(async ({ page }) => {
    await open(page);
});

test("should share the queue between the functions, the composable, and the directive", async ({ page }) => {
    await page.evaluate(() => {
        __pagelockTest.mount({
            state: { composable: true, directive: true },
            setup: () => usePagelock(() => state.composable),
            template: `<div v-pagelock="state.directive"></div>`
        });
        window.release = pagelock();
    });

    await update(page, { composable: false });
    expect(await isLocked(page)).toBe(true);

    await update(page, { directive: false });
    expect(await isLocked(page)).toBe(true);

    await page.evaluate(() => release());
    expect(await isLocked(page)).toBe(false);
});

test("should release the locks of the components with pageunlock(true)", async ({ page }) => {
    await page.evaluate(() => {
        __pagelockTest.mount({
            state: { open: true },
            setup: () => usePagelock(() => state.open),
            template: `<div v-pagelock="state.open"></div>`
        });
        pageunlock(true);
    });
    expect(await isLocked(page)).toBe(false);

    // The locks of the components are already released, so the new one must stay.
    await page.evaluate(() => { window.release = pagelock(); });
    await update(page, { open: false });
    expect(await isLocked(page)).toBe(true);

    await page.evaluate(() => release());
    expect(await isLocked(page)).toBe(false);
});

test("should share the queue with the minified build", async ({ page }) => {
    await page.evaluate(() => { window.copy = { usePagelock, pageunlock }; });
    await page.addScriptTag({ path: "dist/vue-pagelock.min.js" });
    expect(await page.evaluate(() => copy.usePagelock !== usePagelock)).toBe(true);

    await page.evaluate(() => {
        window.scope = Vue.effectScope();
        scope.run(() => usePagelock());
        window.release = pagelock();
        scope.stop();
    });
    expect(await isLocked(page)).toBe(true);

    await page.evaluate(() => copy.pageunlock());
    expect(await isLocked(page)).toBe(false);
});
