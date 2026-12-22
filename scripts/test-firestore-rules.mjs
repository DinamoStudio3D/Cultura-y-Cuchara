import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { collection, getDocs, doc, setDoc, getDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

const env = await initializeTestEnvironment({
  projectId: 'demo-visitaloja',
  firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') }
});
try {
  const visitor = env.unauthenticatedContext().firestore();
  const admin = env.authenticatedContext('test-admin', { admin: true }).firestore();
  const qr = doc(visitor, 'qrCodes', 'sample-menu');
  const view = doc(visitor, 'qrMenuViews', 'sample-view');
  const plan = doc(visitor, 'qrSubscriptionPlans', 'sample-plan');

  await env.withSecurityRulesDisabled(async ctx => {
    await setDoc(doc(ctx.firestore(), 'qrCodes', 'sample-menu'), { active: true, title: 'Demo' });
  });

  await assertSucceeds(getDoc(qr));
  await assertFails(setDoc(qr, { active: false }));
  await assertFails(updateDoc(qr, { active: false }));
  await assertFails(deleteDoc(qr));

  await assertSucceeds(setDoc(view, {
    menuId: 'sample-menu', day: '2026-10-14', createdAt: serverTimestamp()
  }));
  await assertFails(getDoc(view));
  await assertFails(updateDoc(view, { menuId: 'other' }));
  await assertFails(deleteDoc(view));
  await assertFails(setDoc(doc(visitor, 'qrMenuViews', 'invalid'), {
    menuId: 'bad/menu', day: 'not-a-day', createdAt: serverTimestamp()
  }));

  await assertFails(getDoc(plan));
  await assertFails(setDoc(plan, { title: 'Hacked' }));
  await assertSucceeds(setDoc(doc(admin, 'qrSubscriptionPlans', 'sample-plan'), { title: 'Demo' }));
  await assertSucceeds(getDoc(doc(admin, 'qrSubscriptionPlans', 'sample-plan')));
  await assertSucceeds(setDoc(doc(admin, 'qrCodes', 'sample-menu'), { active: true }));
  const user = env.authenticatedContext('test-user', { admin:false, role:'visitor', email:'visitor@example.test' }).firestore();
  await env.withSecurityRulesDisabled(async ctx => {
    await setDoc(doc(ctx.firestore(), 'locales', 'sample-place'), {title:'Demo'});
  });
  const entry = db => doc(db, 'subscriptionFollowups', 'visit');
  const history = db => collection(db, 'subscriptionFollowups');
  const record = {placeId:'sample-place',uid:'test-admin',createdAt:serverTimestamp(),note:'Prueba privada',state:'waiting'};
  await assertSucceeds(setDoc(entry(admin),record));
  await assertSucceeds(getDoc(entry(admin)));
  await assertSucceeds(getDocs(history(admin)));
  for (const client of [visitor,user]) {
    await assertFails(getDoc(entry(client)));
    await assertFails(getDocs(history(client)));
    await assertFails(setDoc(doc(history(client)), {...record,uid:'test-user'}));
  }
  for (const patch of [{uid:'test-user'},{createdAt:new Date(0)},{state:'unknown'},{note:'x'.repeat(501)},
    {placeId:'missing'},{placeId:'sample-place/nested'},{extra:true}]) {
    await assertFails(setDoc(doc(history(admin)), {...record,...patch}));
  }
  for (const state of ['answered','closed']) {
    await assertSucceeds(setDoc(doc(history(admin)), {...record,state,note:'x'.repeat(500)}));
  }
  await assertFails(updateDoc(entry(admin),{state:'closed'}));
  await assertFails(deleteDoc(entry(admin)));
  console.log('Seguimiento privado: lectura, creación, límites e historial verificados');
  console.log('Firestore permissions: visitor and admin scenarios passed');
} finally {
  await env.cleanup();
}
