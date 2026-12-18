import { test, expect } from "@playwright/test";
import { isLocked, open, update } from "./helpers.js";

test.beforeEach(async ({ page }) => {
    await open(page);
});

test("should lock the page while the component is mounted", async ({ page }) => {
    await page.evaluate(() => {
        __pagelockTest.mount({
            state: { show: false },
            components: {
                Modal: {
                    setup: () => usePagelock(),
                    template: `<div></div>`
                }
            },
            template: `<Modal v-if="state.show" />`
        });
    });
    expect(await isLocked(page)).toBe(false);

    await update(page, { show: true });
    expect(await isLocked(page)).toBe(true);

    await update(page, { show: false });
    expect(await isLocked(page)).toBe(false);
});

for (const [name, source] of [
    ["a ref", () => usePagelock(Vue.toRef(state, "open"))],
    ["a getter", () => usePagelock(() => state.open)]
]) {
    test(`should follow ${name}`, async ({ page }) => {
        await page.evaluate(source => {
            __pagelockTest.mount({
                state: { open: false },
                setup: () => (0, eval)(source)(),
                template: `<div></div>`
            });
        }, `(${source})`);
        expect(await isLocked(page)).toBe(false);

        await update(page, { open: true });
        expect(await isLocked(page)).toBe(true);

        await update(page, { open: false });
        expect(await isLocked(page)).toBe(false);

        await update(page, { open: true });
        expect(await isLocked(page)).toBe(true);
    });
}

test("should not lock the page when the value is false", async ({ page }) => {
    await page.evaluate(() => {
        __pagelockTest.mount({ setup: () => usePagelock(false), template: `<div></div>` });
    });

    expect(await isLocked(page)).toBe(false);
});

test("should release the lock when the component is unmounted while the value is true", async ({ page }) => {
    await page.evaluate(() => {
        window.app = __pagelockTest.mount({
            state: { open: true },
            setup: () => usePagelock(() => state.open),
            template: `<div></div>`
        });
    });
    expect(await isLocked(page)).toBe(true);

    await page.evaluate(() => app.unmount());
    expect(await isLocked(page)).toBe(false);

    await update(page, { open: false });
    await update(page, { open: true });
    expect(await isLocked(page)).toBe(false);
});

test("should hold one lock when the value changes and stays truthy", async ({ page }) => {
    await page.evaluate(() => {
        __pagelockTest.mount({
            state: { count: 1 },
            setup: () => usePagelock(() => state.count),
            template: `<div></div>`
        });
    });

    await update(page, { count: 2 });
    expect(await isLocked(page)).toBe(true);

    await update(page, { count: 0 });
    expect(await isLocked(page)).toBe(false);
});

test("should keep the page locked until every component releases its lock", async ({ page }) => {
    await page.evaluate(() => {
        __pagelockTest.mount({
            state: { first: true, second: true },
            setup() {
                usePagelock(() => state.first);
                usePagelock(() => state.second);
            },
            template: `<div></div>`
        });
    });

    await update(page, { first: false });
    expect(await isLocked(page)).toBe(true);

    await update(page, { second: false });
    expect(await isLocked(page)).toBe(false);
});

test("should release the lock when the effect scope is stopped", async ({ page }) => {
    await page.evaluate(() => {
        window.scope = Vue.effectScope();
        scope.run(() => usePagelock());
    });
    expect(await isLocked(page)).toBe(true);

    await page.evaluate(() => scope.stop());
    expect(await isLocked(page)).toBe(false);
});

test("should compensate for the scrollbar that a style of the new content hides", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "The scrollbars are shown only in Chromium");

    await page.addStyleTag({ content: "html:has(.modal) { overflow: hidden; }" });
    await page.evaluate(() => {
        __pagelockTest.mount({
            state: { open: false },
            setup: () => usePagelock(() => state.open),
            template: `<div v-if="state.open" class="modal"></div>`
        });
    });

    const width = await page.evaluate(() => innerWidth - document.documentElement.clientWidth);
    expect(width).toBeGreaterThan(0);

    await update(page, { open: true });
    await expect(page.locator("html")).toHaveCSS("padding-right", `${width}px`);

    await update(page, { open: false });
    await expect(page.locator("html")).toHaveCSS("padding-right", "0px");
});
