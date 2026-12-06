import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const NUXT_DIR = join(process.cwd(), '.output', 'public', '_nuxt');

const BUDGETS = {
    totalJsGzipBytes: 200 * 1024,
    largestJsGzipBytes: 95 * 1024,
    totalCssGzipBytes: 50 * 1024,
};

const files = readdirSync(NUXT_DIR);
const jsFiles = files.filter((f) => f.endsWith('.js'));
const cssFiles = files.filter((f) => f.endsWith('.css'));

function measure(list) {
    let raw = 0;
    let gzip = 0;
    let maxGzip = 0;
    let maxName = '';

    for (const name of list) {
        const buf = readFileSync(join(NUXT_DIR, name));
        const gz = gzipSync(buf).length;
        raw += buf.length;
        gzip += gz;
        if (gz > maxGzip) {
            maxGzip = gz;
            maxName = name;
        }
    }

    return { count: list.length, raw, gzip, maxGzip, maxName };
}

const js = measure(jsFiles);
const css = measure(cssFiles);

const kb = (bytes) => `${(bytes / 1024).toFixed(2)} KB`;

console.log(`JS:  ${js.count} files | ${kb(js.raw)} raw | ${kb(js.gzip)} gzip (budget: ${kb(BUDGETS.totalJsGzipBytes)})`);
console.log(`Max JS: ${js.maxName} | ${kb(js.maxGzip)} gzip (budget: ${kb(BUDGETS.largestJsGzipBytes)})`);
console.log(`CSS: ${css.count} files | ${kb(css.raw)} raw | ${kb(css.gzip)} gzip (budget: ${kb(BUDGETS.totalCssGzipBytes)})`);

const failures = [];
if (js.gzip > BUDGETS.totalJsGzipBytes) {
    failures.push(`Total JS gzipped (${kb(js.gzip)}) exceeds ${kb(BUDGETS.totalJsGzipBytes)}`);
}
if (js.maxGzip > BUDGETS.largestJsGzipBytes) {
    failures.push(`Largest JS chunk (${js.maxName}: ${kb(js.maxGzip)}) exceeds ${kb(BUDGETS.largestJsGzipBytes)}`);
}
if (css.gzip > BUDGETS.totalCssGzipBytes) {
    failures.push(`Total CSS gzipped (${kb(css.gzip)}) exceeds ${kb(BUDGETS.totalCssGzipBytes)}`);
}

if (failures.length > 0) {
    for (const msg of failures) console.error(`FAIL: ${msg}`);
    process.exit(1);
}

console.log('PASS: All bundle budgets met.');
