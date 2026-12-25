import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const pages = {
    customer: ['fidelidad.html', 'js/customer-workspace-v226.js', ['points', 'notices']],
    merchant: ['merchant-dashboard.html', 'js/merchant-workspace-v218.js', ['benefits', 'promotions', 'notices']],
    fidelity: ['gestion-fidelidad.html', 'js/admin-fidelity-workspace-v221.js', ['points', 'promotions', 'notices']]
};
const window = {};
vm.runInNewContext(read('js/pending-services.js'), { window });
const { hides } = window.VisitaLojaPendingServices;

for (const [area, [page, workspace, pending]] of Object.entries(pages)) {
    test(`${page}: solo se ocultan los apartados sin servicio`, () => {
        const html = read(page);
        const views = [...html.matchAll(new RegExp(`data-${area}-view="([^"]+)"`, 'g'))].map(match => match[1]);
        assert.deepEqual(views.filter(view => hides(area, view)).sort(), [...pending].sort());
        assert.ok(html.indexOf('js/pending-services.js') > 0);
        assert.ok(html.indexOf('js/pending-services.js') < html.indexOf(workspace));
        assert.ok(read(workspace).includes(`VisitaLojaPendingServices?.hides('${area}',view)`));
    });
}

test('las tarjetas, visitas, premios y cumpleaños siguen a la vista', () => {
    for (const view of ['cards', 'history', 'birthdays']) assert.equal(hides('customer', view), false);
    for (const view of ['overview', 'clients', 'visits', 'rewards', 'birthdays']) assert.equal(hides('merchant', view), false);
    for (const view of ['overview', 'programs', 'access', 'clients', 'activity', 'birthdays']) assert.equal(hides('fidelity', view), false);
});
