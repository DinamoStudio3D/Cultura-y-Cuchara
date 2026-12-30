import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { collection, getDocs, doc, setDoc, getDoc, updateDoc, deleteDoc, serverTimestamp, writeBatch } from 'firebase/firestore';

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

  const owner = env.authenticatedContext('some-owner').firestore();
  await assertSucceeds(setDoc(doc(admin, 'businessBilling', 'place'), { monthlyAmount: 15 }));
  for (const db of [visitor, owner]) {
    await assertFails(getDoc(doc(db, 'businessBilling', 'place')));
    await assertFails(getDocs(collection(db, 'businessBilling')));
    await assertFails(setDoc(doc(db, 'businessBilling', 'place'), { monthlyAmount: 1 }));
  }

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
  // «Sumar negocio»: el visitante envía solicitud y seguimiento en un mismo lote.
  const application = {
    ownerName:'Persona de prueba',ownerPhone:'0991234567',ownerEmail:'prueba@example.test',
    businessName:'Café de prueba',category:'cafe',description:'Café de altura',address:'Calle de prueba',
    hours:'',mapsUrl:'',socialUrl:'',imageUrl:'',requestedPlan:'free',requestedPlanName:'Parada Presente',
    trackingCode:'SOL-ABCDE12345',status:'pending',source:'sumar-negocio',submittedAt:serverTimestamp()
  };
  const send = (db, id, patch={}, statusPatch={}) => {
    const batch = writeBatch(db), data = {...application,...patch};
    batch.set(doc(db,'businessApplications',id),data);
    batch.set(doc(db,'businessApplicationStatus',data.trackingCode),{trackingCode:data.trackingCode,status:'pending',updatedAt:serverTimestamp(),...statusPatch});
    return batch.commit();
  };
  await assertSucceeds(send(visitor,'one'));
  await assertSucceeds(send(user,'two',{trackingCode:'SOL-ABCDE12346',description:'x'.repeat(700)}));
  for (const patch of [{status:'approved'},{description:'x'.repeat(701)},{ownerPhone:'abc'},{extra:true},{source:'otro'},{trackingCode:'malo'},{submittedAt:new Date(0)}]) {
    await assertFails(send(visitor,'bad',{trackingCode:'SOL-ZZZZZ00000',...patch}));
  }
  await assertFails(send(visitor,'bad',{trackingCode:'SOL-ZZZZZ00001'},{status:'approved'}));
  await assertFails(send(visitor,'three')); // un código usado no se reescribe
  const statusOf = db => doc(db,'businessApplicationStatus','SOL-ABCDE12345');
  await assertSucceeds(getDoc(statusOf(visitor)));
  await assertSucceeds(getDoc(doc(visitor,'businessApplicationStatus','SOL-NOEXISTE1')));
  for (const client of [visitor,user]) {
    await assertFails(getDoc(doc(client,'businessApplications','one')));
    await assertFails(getDocs(collection(client,'businessApplications')));
    await assertFails(getDocs(collection(client,'businessApplicationStatus')));
    await assertFails(updateDoc(statusOf(client),{status:'approved'}));
    await assertFails(deleteDoc(doc(client,'businessApplications','one')));
  }
  await assertSucceeds(getDocs(collection(admin,'businessApplications')));
  await assertSucceeds(updateDoc(doc(admin,'businessApplications','one'),{status:'approved',placeId:'cafe'}));
  await assertSucceeds(setDoc(statusOf(admin),{status:'approved',publicUrl:'/parada/cafe'},{merge:true}));
  console.log('Solicitudes de negocios: envío, seguimiento, privacidad y límites verificados');
  const traveler = env.authenticatedContext('traveler', {email:'traveler@example.test'}).firestore(), mine = doc(traveler,'userProfiles','traveler');
  const profile = (whatsapp,whatsappDisplay) => ({uid:'traveler',fullName:'Persona Viajera',email:'traveler@example.test',whatsapp,whatsappDisplay,city:'Lima',visitorType:'turista',birthDate:'1990-01-01',documentType:'passport',documentNumber:'AB12345',photoURL:'',profileComplete:true,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),consentAt:serverTimestamp()});
  for (const [full,shown] of [['+51987654321','987654321'],['51987654321','51987654321'],['+5939123','+5939123'],['+593991234567','+593991234567'],['+59322570000','+59322570000'],['+0123456789','+0123456789'],['+1234567','+1234567'],['+1234567890123456','+1234567890123456'],['+51 987654321','+51 987654321']]) await assertFails(setDoc(mine,profile(full,shown)));
  await assertSucceeds(setDoc(mine,profile('+593991234567','0991234567')));
  const {createdAt,consentAt,...changes} = profile('+51987654321','+51987654321');
  await assertSucceeds(setDoc(mine,changes,{merge:true}));
  console.log('Perfil de visitante: celular de Ecuador y de otros países verificado');
  console.log('Firestore permissions: visitor and admin scenarios passed');
} finally {
  await env.cleanup();
}
