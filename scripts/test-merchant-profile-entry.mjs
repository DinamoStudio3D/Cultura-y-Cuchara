import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('Mi negocio lleva al editor que sube a Cloudinary y conserva la parada elegida', () => {
    const script = /<script>([\s\S]*?)<\/script>/.exec(read('mi-negocio/index.html'))[1];
    let target;
    vm.runInNewContext(script, { location: { search: '?placeId=a%20b', replace: url => { target = url; } } });
    assert.equal(target, '../merchant-profile.html?placeId=a%20b');
});

test('ninguna pantalla de negocios depende de Firebase Storage', () => {
    for (const page of ['mi-negocio/index.html', 'merchant-profile.html']) {
        assert.doesNotMatch(read(page), /firebase-storage|storage\.ref|firebase\.storage/);
    }
});

test('los accesos nuevos y antiguos se suman sin repetir paradas', async () => {
    const window = {};
    vm.runInNewContext(read('js/merchant-business-access.js'), { window, console });
    const db = (modern, legacy) => ({ collection: name => name === 'businessAccess'
        ? { where() { return this; }, get: async () => ({ docs: modern.map(data => ({ id: 'x', data: () => data })) }) }
        : { doc: () => ({ get: async () => ({ exists: !!legacy, id: 'u', data: () => legacy }) }) } });
    const ids = async (modern, legacy) => {
        const access = await window.VisitaLojaMerchantAccess.resolveOwnerAccess(db(modern, legacy), { uid: 'u', email: 'a@b.c' });
        return access && [...access.placeIds];
    };
    const owner = placeId => ({ role: 'owner', placeId });
    assert.deepEqual(await ids([owner('B')], { active: true, placeIds: ['A', 'B'] }), ['B', 'A']);
    assert.deepEqual(await ids([owner('B')], { active: false, placeIds: ['A'] }), ['B']);
    assert.deepEqual(await ids([], { active: true, placeIds: ['A'] }), ['A']);
    assert.equal(await ids([], null), null);
});

test('merchant profile has large photo buttons and warns before losing changes', () => {
    const page = readFileSync(new URL('../merchant-profile.html', import.meta.url), 'utf8');
    for (const id of ['logoFile', 'heroFile', 'galleryFiles']) {
        assert.match(page, new RegExp('<label class="file-pick"><span>[^<]+</span><input id="' + id + '"'));
        assert.match(page, new RegExp('id="' + id + 'Picked"'));
    }
    assert.match(page, /if\(unsaved&&!confirm\(/);
    assert.match(page, /addEventListener\('beforeunload'/);
});
