import { test, expect } from "@playwright/test";
import { isLocked, open, update } from "./helpers.js";

test.beforeEach(async ({ page }) => {
    await open(page);
});

function mount(page, template, state = {}) {
    return page.evaluate(({ template, state }) => {
        __pagelockTest.mount({ template, state });
    }, { template, state });
}

test("should lock the page when the element is mounted with a true value", async ({ page }) => {
    await mount(page, `<div v-pagelock="true"></div>`);
    expect(await isLocked(page)).toBe(true);
});

test("should follow the value", async ({ page }) => {
    await mount(page, `<div v-pagelock="state.open"></div>`, { open: false });
    expect(await isLocked(page)).toBe(false);

    await update(page, { open: true });
    expect(await isLocked(page)).toBe(true);

    await update(page, { open: false });
    expect(await isLocked(page)).toBe(false);

    await update(page, { open: true });
    expect(await isLocked(page)).toBe(true);
});

test("should release the lock when the element is removed", async ({ page }) => {
    await mount(page, `<div v-if="state.show" v-pagelock="true"></div>`, { show: true });
    expect(await isLocked(page)).toBe(true);

    await update(page, { show: false });
    expect(await isLocked(page)).toBe(false);
});

test("should hold one lock when the element is updated", async ({ page }) => {
    await mount(page, `<div v-pagelock="state.open">{{ state.text }}</div>`, { open: true, text: "one" });

    await update(page, { text: "two" });
    await update(page, { text: "three" });
    await expect(page.locator("#app")).toHaveText("three");
    expect(await isLocked(page)).toBe(true);

    await update(page, { open: false });
    expect(await isLocked(page)).toBe(false);
});

test("should keep the page locked until every element releases its lock", async ({ page }) => {
    await mount(page, `
        <div v-pagelock="state.first"></div>
        <div v-if="state.second" v-pagelock="true"></div>`,
        { first: true, second: true }
    );

    await update(page, { first: false });
    expect(await isLocked(page)).toBe(true);

    await update(page, { second: false });
    expect(await isLocked(page)).toBe(false);
});

test("should work when it is registered in the component", async ({ page }) => {
    await page.evaluate(() => {
        __pagelockTest.mount({
            directives: { lock: vPagelock },
            template: `<div v-lock="true"></div>`
        });
    });

    expect(await isLocked(page)).toBe(true);
});
