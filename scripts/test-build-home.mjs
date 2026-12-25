import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { addToShell, buildHome } from './build-home.mjs';

const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const worker = readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
const same = async code => code;
const { html, files } = await buildHome(source, same);
const ids = text => [...text.replace(/<script\b[\s\S]*?<\/script>/gi, '').matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);

test('separa el código grande en archivos con huella y conserva su contenido', () => {
    const paths = Object.keys(files);
    assert.ok(paths.length >= 1);
    for (const path of paths) {
        assert.match(path, /^assets\/home\/home-[0-9a-f]{12}\.js$/);
        assert.ok(source.includes(files[path]));
        assert.equal(html.split(`src="/${path}"`).length, 2);
    }
    assert.ok(html.length < source.length * 0.5);
});

test('solo elimina del HTML el panel antiguo', () => {
    const template = /<template id="legacyAdminPanelTemplate">[\s\S]*?<\/template>/.exec(source)[0];
    const removed = new Set(ids(template));
    assert.deepEqual(ids(html), ids(source).filter(id => !removed.has(id)));
});

test('mantiene el orden de los scripts y los datos para buscadores', () => {
    const count = text => (text.match(/<script\b/gi) || []).length;
    assert.equal(count(html), count(source));
    const ld = text => /<script type="application\/ld\+json">[\s\S]*?<\/script>/.exec(text)[0];
    assert.equal(ld(html), ld(source));
});

test('la portada separada queda disponible sin conexión', () => {
    const updated = addToShell(worker, Object.keys(files));
    for (const path of Object.keys(files)) assert.ok(updated.includes(`'./${path}'`));
    assert.throws(() => addToShell('sin lista', ['x']));
});
