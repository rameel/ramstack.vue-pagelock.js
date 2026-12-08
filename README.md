# @ramstack/vue-pagelock
[![NPM](https://img.shields.io/npm/v/@ramstack/vue-pagelock)](https://www.npmjs.com/package/@ramstack/vue-pagelock)
[![MIT](https://img.shields.io/github/license/rameel/ramstack.vue-pagelock.js)](https://github.com/rameel/ramstack.vue-pagelock.js/blob/main/LICENSE)

`@ramstack/vue-pagelock` is a lightweight utility for managing page scroll locking in Vue applications.
The library is around 1.6 KB in size and depends only on Vue.

It is built on [@ramstack/pagelock](https://github.com/rameel/ramstack.pagelock.js), which is bundled into the package.

## Features

- The `usePagelock` composable locks the page scroll while its value is truthy, and the `v-pagelock` directive does
  the same for an element. The lock is released when the value becomes falsy or the component or the element is
  unmounted.
- `usePagelock` locks the page before the DOM updates, so a style that applies to the new content doesn't affect
  the scrollbar compensation.
- Locks can overlap: the page stays locked until every component, element, and call releases its lock.
- The `pagelock` and `pageunlock` functions are exported for locks outside components.
  `pageunlock(true)` releases all locks at once.
- The package can be imported during server-side rendering, such as in Nuxt. `usePagelock` and the directive don't
  lock anything on the server.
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

The script defines the globals `usePagelock`, `PagelockPlugin`, `vPagelock`, `pagelock`, and `pageunlock`.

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

### Composable

`usePagelock` takes a boolean, a ref, or a getter, and locks the page scroll while the value is truthy.
The lock is released when the value becomes falsy or the component is unmounted.

```vue
<template>
  <button @click="show">Show modal</button>

  <div v-if="isOpen" class="modal">
    <button @click="hide">Close</button>

    <div class="modal__content">
      Lorem ipsum dolor sit amet, consectetur adipiscing elit.
      Praesent ac commodo justo, sit amet pellentesque nunc.
    </div>
  </div>
</template>

<script lang="ts" setup>
  import { ref } from "vue";
  import { usePagelock } from "@ramstack/vue-pagelock";

  const isOpen = ref(false);
  usePagelock(isOpen);

  function show(): void {
    isOpen.value = true;
  }

  function hide(): void {
    isOpen.value = false;
  }
</script>
```

Without an argument, the page stays locked while the component is mounted, which suits a modal component:

```vue
<script lang="ts" setup>
  import { usePagelock } from "@ramstack/vue-pagelock";

  usePagelock();
</script>
```

Call `usePagelock` in `setup` or in an effect scope: the lock is released when the scope is disposed.

### Directive

Register the plugin at the application level.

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
as `0`, and the content shifts. `usePagelock` locks the page before the element appears, so it works with such styles.

## Exports

```ts
// Locks the page scroll while the value is truthy; without an argument, while the component is mounted
export function usePagelock(active?: MaybeRefOrGetter<boolean>): void;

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
