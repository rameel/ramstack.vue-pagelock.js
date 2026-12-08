import { toValue, watch } from "vue";
import type { MaybeRefOrGetter, ObjectDirective, ObjectPlugin } from "vue";
import { pagelock, pageunlock } from "@ramstack/pagelock";

const key = Symbol();

// An element of the directive holds the function that releases its lock.
interface LockElement extends HTMLElement {
    [key]?: (() => void) | null;
}

export const vPagelock: ObjectDirective<HTMLElement, boolean> = {
    mounted(el, { value }) {
        handle(el, value);
    },

    updated(el, { value }) {
        handle(el, value);
    },

    beforeUnmount(el) {
        clear(el);
    }
}

export const PagelockPlugin: ObjectPlugin = {
    install(app) {
        app.directive("pagelock", vPagelock);
    }
}

/**
 * Locks the page scroll while the value is truthy. The lock is released when the value becomes falsy
 * or when the current effect scope, such as that of the component, is disposed.
 *
 * Unlike the directive, the lock is taken before the component updates the DOM,
 * so styles that apply to the new content don't affect the scrollbar compensation.
 *
 * @param {MaybeRefOrGetter<boolean>} [active] - A value, a ref, or a getter. Defaults to `true`:
 * the page stays locked for the lifetime of the scope.
 */
export function usePagelock(active: MaybeRefOrGetter<boolean> = true): void {
    // Vue runs the callback of an immediate watcher during server-side rendering as well,
    // and there is no page to lock there.
    if (typeof document !== "undefined") {
        watch(() => toValue(active), (value, _, onCleanup) => {
            if (value) {
                onCleanup(pagelock());
            }
        }, { immediate: true });
    }
}

export {
    pagelock,
    pageunlock
}

function handle(el: LockElement, value: boolean) {
    if (value) {
        el[key] || (el[key] = pagelock());
    }
    else {
        clear(el);
    }
}

function clear(el: LockElement) {
    el[key]?.();
    el[key] = null;
}
