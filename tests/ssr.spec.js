import { test, expect } from "@playwright/test";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";

for (const script of ["dist/vue-pagelock.esm.js", "dist/vue-pagelock.esm.min.js"]) {
    test(`should render on the server with ${script}`, async () => {
        const { PagelockPlugin, usePagelock } = await import(`../${script}`);

        const app = createSSRApp({
            setup() {
                usePagelock();
                usePagelock(() => true);
            },
            template: `<div v-pagelock="true">Text</div>`
        });

        app.use(PagelockPlugin);

        expect(await renderToString(app)).toBe("<div>Text</div>");
    });
}
