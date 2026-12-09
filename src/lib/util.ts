export const EMPTY_ARRAY: readonly never[] = [];

export const noop = (): void => {};
export const identity = <T>(x: T): T => x;

// biome-ignore lint/suspicious/noExplicitAny: eh
export function timedCached<F extends (...args: any[]) => any>(ttl: number, fn: F): F {
    const cache = new Map<string, { value: ReturnType<F>; expiry: number }>();

    return ((...args) => {
        const key = JSON.stringify(args);
        const cached = cache.get(key);
        if (cached && cached.expiry > Date.now()) {
            return cached.value;
        }
        const value = fn(...args);
        cache.set(key, { value, expiry: Date.now() + ttl });
        return value;
    }) as F;
}

const lazyCache = new WeakMap<() => unknown, () => unknown>();
/**
 * Returns a version of the function that caches the result of the first call.
 *
 * The returned function itself is memoized.
 */
export function lazy<T extends NonNullable<unknown> | null>(fn: () => T): () => T {
    let lazyFn = lazyCache.get(fn) as (() => T) | undefined;

    if (lazyFn === undefined) {
        let value: T | undefined;
        lazyFn = () => {
            if (value === undefined) {
                value = fn();
            }
            return value;
        };
        lazyCache.set(fn, lazyFn);
    }

    return lazyFn;
}
/**
 * Invokes the given function only once and caches the result. Subsequent calls will return the cached value.
 *
 * This behaves the same as `lazy(fn)()`.
 */
export function lazyCall<T extends NonNullable<unknown> | null>(fn: () => T): T {
    let lazyFn = lazyCache.get(fn) as (() => T) | undefined;
    if (lazyFn) {
        return lazyFn();
    }

    const value = fn();
    lazyFn = () => value;
    lazyCache.set(fn, lazyFn);
    return value;
}

export function cachedWeak<T extends object, R>(fn: (item: T) => R): (item: T) => R {
    const cache = new WeakMap<T, R>();

    return (item) => {
        if (cache.has(item)) {
            return cache.get(item)!;
        }
        const value = fn(item);
        cache.set(item, value);
        return value;
    };
}

export function formatDateString(date: string, year: boolean = true): string {
    const parsedTime = Date.parse(date);
    if (Number.isNaN(parsedTime)) {
        return date;
    }
    const parsed = new Date(parsedTime);

    const monthAndDay = `${parsed.toLocaleString("en-us", { month: "short" })} ${parsed.getUTCDate()}`;
    if (year) {
        return `${parsed.getUTCFullYear()} ${monthAndDay}`;
    }
    return monthAndDay;
}

export function groupBy<T, K>(items: Iterable<T>, keyFn: (item: T) => K): Map<K, T[]> {
    const map = new Map<K, T[]>();
    for (const item of items) {
        const key = keyFn(item);
        const group = map.get(key);
        if (group) {
            group.push(item);
        } else {
            map.set(key, [item]);
        }
    }
    return map;
}

export function assert(condition: unknown, message?: string): asserts condition {
    if (!condition) {
        throw new Error(message ?? "Assertion failed");
    }
}

export function capitalize(s: string): string {
    if (s.length === 0) {
        return s;
    }
    return s[0].toUpperCase() + s.slice(1);
}

export function getDomain(url: string): string {
    try {
        const parsedUrl = new URL(url);
        return parsedUrl.host;
    } catch {
        // try to get return something sensible
        return url.replace(/^https?:\/\//, "").replace(/[/?#][\s\S]*/, "");
    }
}

export function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
