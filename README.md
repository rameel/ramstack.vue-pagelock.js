# @ramstack/vue-pagelock
[![NPM](https://img.shields.io/npm/v/@ramstack/vue-pagelock)](https://www.npmjs.com/package/@ramstack/vue-pagelock)
[![MIT](https://img.shields.io/github/license/rameel/ramstack.vue-pagelock.js)](https://github.com/rameel/ramstack.vue-pagelock.js/blob/main/LICENSE)

`@ramstack/vue-pagelock` is a lightweight utility for managing page scroll locking in Vue applications.
The library is around 1.5 KB in size and depends only on Vue.

It is built on [@ramstack/pagelock](https://github.com/rameel/ramstack.pagelock.js), which is bundled into the package.

## Features

- The `v-pagelock` directive locks the page scroll while its value is truthy.
  The lock is released when the value becomes falsy or the element is unmounted.
- Locks can overlap: the page stays locked until every element and every call releases its lock.
- The `pagelock` and `pageunlock` functions are exported for locks outside templates.
  `pageunlock(true)` releases all locks at once.
- Copies of `@ramstack/pagelock` 2.0 or later loaded on the same page share one queue of locks with this package.
- The scrollbar compensation comes from `@ramstack/pagelock`: it follows the side of the scrollbar and
  `scrollbar-gutter: stable`, and `position: fixed` elements can follow it through custom properties.
  See [its features](https://github.com/rameel/ramstack.pagelock.js#features).

## Installation

### Using NPM
```sh
npm install @ramstack/vue-pagelock
```

### Using CDN
```html
<script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@ramstack/vue-pagelock@2/dist/vue-pagelock.min.js"></script>

<script>
    const app = Vue.createApp({
        setup() {
        }
    });

    // Register the pagelock plugin
    app.use(PagelockPlugin);

    app.mount("#app");
</script>
```

The script defines the globals `PagelockPlugin`, `vPagelock`, `pagelock`, and `pageunlock`.

### Using the ES module build
```html
<script type="module">
    import { createApp } from "https://unpkg.com/vue@3/dist/vue.esm-browser.js";
    import { PagelockPlugin } from "https://cdn.jsdelivr.net/npm/@ramstack/vue-pagelock@2/dist/vue-pagelock.esm.min.js";

    const app = createApp({
        setup() {
        }
    });

    // Register the pagelock plugin
    app.use(PagelockPlugin);

    app.mount("#app");
</script>
```

## Usage examples

After installation, register the plugin at the application level.

```js
import App from "./App";
import { createApp } from "vue";
import { PagelockPlugin } from "@ramstack/vue-pagelock";

const app = createApp(App);
app.use(PagelockPlugin);
app.mount("#app");
```

Alternatively, you can import the directive directly into the components where it is needed.

```vue
<template>
  <button @click="show">Show modal</button>

  <div v-if="isOpen" class="modal">
    <button @click="hide">Close</button>

    <div v-pagelock="isOpen" class="modal__content">
      Lorem ipsum dolor sit amet, consectetur adipiscing elit.
      Praesent ac commodo justo, sit amet pellentesque nunc.
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref } from "vue";
  import { vPagelock } from "@ramstack/vue-pagelock";

  const isOpen = ref(false);

  function show(): void {
    isOpen.value = true;
  }

  function hide(): void {
    isOpen.value = false;
  }
</script>
```

The directive measures the scrollbar when the element is mounted. Don't hide the overflow of the page with a style
that applies once the element appears, such as `html:has(.modal) { overflow: hidden }`: a hidden scrollbar measures
as `0`, and the content shifts.

## Exports

```ts
// Locks the page scroll while its value is truthy
export const vPagelock: ObjectDirective<HTMLElement, boolean>;

// Registers the directive as v-pagelock
export const PagelockPlugin: ObjectPlugin;

// The functions of @ramstack/pagelock
export function pagelock(): () => void;
export function pageunlock(force?: boolean): void;
```

## License
This package is released under the **MIT License**.
