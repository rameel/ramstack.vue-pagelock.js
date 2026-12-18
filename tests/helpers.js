import process from "node:process";

export async function open(page) {
    await page.goto(`file://${process.cwd()}/tests/assets/index.html`);
}

// Returns true if the overflow of the body is hidden, which locks the page.
export function isLocked(page) {
    return page.evaluate(() => getComputedStyle(document.body).overflowY === "hidden");
}

// Changes the state of the app and waits until the DOM is updated.
export async function update(page, changes) {
    await page.evaluate(changes => {
        Object.assign(state, changes);
        return Vue.nextTick();
    }, changes);
}
