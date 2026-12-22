"use strict";

const crypto = require("node:crypto");
const LoyaltySeasons = require("./loyalty-season-policy");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentWritten } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue, Timestamp, FieldPath } = require("firebase-admin/firestore");
const { processValidatedVisit } = require("./chabaquito-v1-visit-validation");
const { safeSyncUserMissionsV2 } = require("./chabaquito-missions-v2-service");
const { shouldReconcileLoyaltyVisit } = require("./chabaquito-loyalty-reconciliation");
const { publicRankingProjection, rankingDocumentId, rankingPreferencePatch } = require("./chabaquito-public-ranking");

const loyaltyPoints = require('./loyalty-points-service');
async function pointPlan(action, input) {
 try { return await loyaltyPoints[action](input); }
 catch (error) { if (error instanceof loyaltyPoints.LoyaltyError) throw new HttpsError(error.code, error.message); throw error; }
}

initializeApp();
const db = getFirestore();
const REGION = "us-central1";

function cleanId(value) {
  return String(value || "").replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 180);
}

function requireString(value, name, max = 180) {
  const result = String(value || "").trim();
  if (!result || result.length > max) throw new HttpsError("invalid-argument", `${name} inválido.`);
  return result;
}

function ecuadorDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guayaquil" }).format(date);
}

function rewardCode() {
  return `FID-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

async function authorizedMerchant(request) {
  if (!request.auth) throw new HttpsError("unauthenticated", "Debes iniciar sesión.");
  const ref = db.collection("missionRewardMerchants").doc(request.auth.uid);
  const snap = await ref.get();
  const merchant = snap.exists ? snap.data() : null;
  if (!merchant || merchant.active === false) throw new HttpsError("permission-denied", "Cuenta de negocio no autorizada.");
  return { ...merchant, uid: request.auth.uid, email: request.auth.token.email || "" };
}

function auditRef() {
  return db.collection("systemAudit").doc();
}

exports.confirmLoyaltyVisit = onCall({ region: REGION, enforceAppCheck: false }, async request => {
  const merchant = await authorizedMerchant(request);
  const requestId = requireString(request.data?.requestId, "Código de visita");
  const amountRaw = Number(request.data?.purchaseAmount || 0);
  const purchaseAmount = Number.isFinite(amountRaw) ? Math.max(0, Math.min(100000, Math.round(amountRaw * 100) / 100)) : 0;
  const receiptRef = String(request.data?.receiptRef || "").trim().slice(0, 80);
  const codeRef = db.collection("visitCodes").doc(requestId);

  const result = await db.runTransaction(async tx => {
    const codeSnap = await tx.get(codeRef);
    if (!codeSnap.exists) throw new HttpsError("not-found", "El código no existe.");
    const code = codeSnap.data();
    const liveMerchant = await tx.get(db.collection("missionRewardMerchants").doc(request.auth.uid));
    if (!liveMerchant.exists || liveMerchant.data().active === false || !(liveMerchant.data().placeIds || []).includes(code.placeId)) throw new HttpsError("permission-denied", "Acceso del negocio revocado.");
    if (code.status !== "pending" || !code.expiresAt || code.expiresAt.toMillis() < Date.now()) throw new HttpsError("failed-precondition", "El código venció o ya fue utilizado.");
    if (!(merchant.placeIds || []).includes(code.placeId)) throw new HttpsError("permission-denied", "Este negocio no puede confirmar esta parada.");

    const programRef = db.collection("loyaltyPrograms").doc(code.placeId);
    const passportRef = db.collection("siteContent").doc("passport");
    const counterId = cleanId(`${code.userId}_${code.placeId}`);
    const counterRef = db.collection("loyaltyCounters").doc(counterId);
    const visitRef = db.collection("loyaltyVisits").doc(requestId);
    const [programSnap, passportSnap, counterSnap, visitSnap] = await Promise.all([
      tx.get(programRef), tx.get(passportRef), tx.get(counterRef), tx.get(visitRef)
    ]);
    if (visitSnap.exists) throw new HttpsError("already-exists", "La visita ya fue registrada.");

    const baseProgram = programSnap.exists ? programSnap.data() : {};
    const baseCounter = counterSnap.exists ? counterSnap.data() : {};
    const card = LoyaltySeasons.select(baseProgram,baseCounter,Date.now()), program=programSnap.exists?card.program:null;
    const passport = passportSnap.exists ? passportSnap.data() : {};
    const counter = card.counter;
    const campaignId = passport.campaignId || "pasaporte-2026";
    const stampId = cleanId(`${campaignId}_${code.userId}_${code.placeId}`);
    const stampRef = db.collection("securePassportStamps").doc(stampId);
    const stampSnap = await tx.get(stampRef);
    const today = ecuadorDay();
    const maxDaily = Math.max(1, Math.min(3, Number(program?.maxVisitsPerDay || 1)));
    const previousDaily = counter?.lastVisitDay === today ? Number(counter.dailyVisitCount || 0) : 0;
    if (previousDaily >= maxDaily) throw new HttpsError("resource-exhausted", "El cliente alcanzó el máximo diario.");

    const now = Timestamp.now();
    const newCount = Number(counter?.visitCount || 0) + 1;
    const target = Math.max(10, Number(program?.targetVisits || 10));
    const oldCycles = Number(counter?.rewardCycles || 0);
    const newCycle = Math.floor(newCount / target);
    const earned = Boolean(program && program.active !== false && newCycle > oldCycles);
    const claimed = Number(program?.claimedCount || 0);
    const stockAvailable = program?.stock == null || claimed < Number(program.stock);
    const rewardId = card.seasonal?'season-'+crypto.createHash('sha256').update(JSON.stringify([code.userId,code.placeId,card.id,newCycle])).digest('hex'):cleanId(`${code.userId}_${code.placeId}_${newCycle}`);
    const rewardRef = earned && stockAvailable ? db.collection("loyaltyRewardClaims").doc(rewardId) : null;

    const pointAward = await pointPlan("prepareAward",{tx,db,userId:code.userId,placeId:code.placeId,requestId,now});
    if(pointAward)pointAward.apply();
    tx.update(codeRef, { status: "confirmed", confirmedAt: now, confirmedBy: merchant.uid, confirmedByName: merchant.businessName || merchant.email, passportAdded: !stampSnap.exists, updatedAt: now });
    tx.create(visitRef, { requestId, userId: code.userId, userName: code.userName || "", userEmail: code.userEmail || "", placeId: code.placeId, placeName: code.placeName || "", confirmedBy: merchant.uid, confirmedByName: merchant.businessName || "", confirmedAt: now, passportAdded: !stampSnap.exists, purchaseAmount, receiptRef, status: "confirmed", ...(!card.seasonal?{previousPermanentPolicy:baseCounter.permanentPolicy||null}:{}), ...(card.seasonal?{seasonId:card.id,seasonTarget:target,previousSeasonCard:baseCounter.seasonalCards?.[card.id]||null,previousSeasonClaimedCount:claimed}:{}), pointsEarned: pointAward?.amount || 0, previousVisitCount: Number(counter?.visitCount || 0), previousRewardCycles: oldCycles, previousTotalSpend: Number(counter?.totalSpend || 0), previousDailyVisitCount: previousDaily, previousLastVisitDay: counter?.lastVisitDay || "", previousLastVisitAt: counter?.lastVisitAt || null, previousLastVisitRequestId: counter?.lastVisitRequestId || "", passportStampId: !stampSnap.exists ? stampId : "", rewardClaimId: rewardRef ? rewardId : "" });
    const counterData = { visitorType: code.visitorType || "", city: code.city || "", birthMonthDay: code.birthMonthDay || "", ...LoyaltySeasons.progressPatch(card,baseCounter,newCount,rewardRef?newCycle:oldCycles), lastVisitDay: today, dailyVisitCount: previousDaily + 1, lastVisitRequestId: requestId, lastVisitAt: now, totalSpend: Number(counter?.totalSpend || 0) + purchaseAmount, updatedAt: now };
    if (counterSnap.exists) tx.update(counterRef, counterData);
    else tx.create(counterRef, { userId: code.userId, userName: code.userName || "", userEmail: code.userEmail || "", placeId: code.placeId, placeName: code.placeName || "", ...counterData, firstVisitAt: now });
    if (!stampSnap.exists) tx.create(stampRef, { requestId, campaignId, userId: code.userId, placeId: code.placeId, placeName: code.placeName || "", confirmedBy: merchant.uid, confirmedAt: now });
    if(card.seasonal)tx.update(programRef,{seasonUsage:{...(baseProgram.seasonUsage||{}),[card.id]:true}});
    if (rewardRef) {
      tx.create(rewardRef, { userId: code.userId, userName: code.userName || "", userEmail: code.userEmail || "", placeId: code.placeId, placeName: code.placeName || "", programId: code.placeId, ...(!card.seasonal?{previousPermanentPolicy:baseCounter.permanentPolicy||null}:{}), ...(card.seasonal?{seasonId:card.id,seasonTitle:program.title}:{}),cycle: newCycle, rewardTitle: program.rewardTitle || "Beneficio de fidelidad", rewardDescription: program.rewardDescription || "", claimCode: rewardCode(), status: "pending", createdAt: now, expiresAt: Timestamp.fromMillis(now.toMillis() + Number(program.rewardValidityDays || 30) * 86400000) });
      tx.update(programRef, card.seasonal?{seasonClaimedCounts:{...(baseProgram.seasonClaimedCounts||{}),[card.id]:claimed+1},updatedAt:now}:{ claimedCount: FieldValue.increment(1), updatedAt: now });
    }
    tx.create(auditRef(), { action: "loyalty_stamp_added", actorUid: merchant.uid, actorEmail: merchant.email, actorName: merchant.businessName || "", userId: code.userId, placeId: code.placeId, requestId, purchaseAmount, receiptRef, createdAt: now });
    return { pointsEarned: pointAward?.amount || 0, visitCount: newCount, target, passportAdded: !stampSnap.exists, rewardCreated: Boolean(rewardRef), chabaquitoUserId: code.userId };
  });
  try { await processValidatedVisit({ db, authenticatedUid: result.chabaquitoUserId, method: "staff", visitId: requestId }); } catch (error) { console.warn("Chabaquito discovery sync skipped after confirmed visit", { requestId, message: error?.message || String(error) }); }
  await safeSyncUserMissionsV2({ db, userId: result.chabaquitoUserId, now: Timestamp.now(), logger: console });
  const { chabaquitoUserId, ...publicResult } = result;
  return publicResult;
});

exports.reverseLastLoyaltyVisit = onCall({ region: REGION, enforceAppCheck: false }, async request => {
  const merchant = await authorizedMerchant(request);
  const requestId = requireString(request.data?.requestId, "Visita");
  const visitRef = db.collection("loyaltyVisits").doc(requestId);
  const result = await db.runTransaction(async tx => {
    const visitSnap = await tx.get(visitRef);
    if (!visitSnap.exists) throw new HttpsError("not-found", "La visita no existe.");
    const visit = visitSnap.data();
    if(visit.passportClaimIds?.length)throw new HttpsError("failed-precondition", "Esta visita respalda una recompensa del pasaporte registrada. Solicita revisión al administrador.");
    const liveMerchant = await tx.get(db.collection("missionRewardMerchants").doc(request.auth.uid));
    if (!liveMerchant.exists || liveMerchant.data().active === false || !(liveMerchant.data().placeIds || []).includes(visit.placeId)) throw new HttpsError("permission-denied", "Acceso del negocio revocado.");
    if (visit.status !== "confirmed" || visit.confirmedBy !== merchant.uid) throw new HttpsError("permission-denied", "Solo puede anularla quien la confirmó.");
    if (!(merchant.placeIds || []).includes(visit.placeId)) throw new HttpsError("permission-denied", "Parada no autorizada.");
    if (!visit.confirmedAt || Date.now() > visit.confirmedAt.toMillis() + 15 * 60000) throw new HttpsError("deadline-exceeded", "El plazo para deshacer el sello terminó.");
    const counterId = cleanId(`${visit.userId}_${visit.placeId}`);
    const counterRef = db.collection("loyaltyCounters").doc(counterId);
    const programRef = db.collection("loyaltyPrograms").doc(visit.placeId);
    const counterSnap = await tx.get(counterRef);
    const programSnap = await tx.get(programRef);
    if (!counterSnap.exists || counterSnap.data().lastVisitRequestId !== requestId) throw new HttpsError("failed-precondition", "Solo puede deshacerse el último sello.");
    const stampRef = visit.passportStampId ? db.collection("securePassportStamps").doc(visit.passportStampId) : null;
    const rewardRef = visit.rewardClaimId ? db.collection("loyaltyRewardClaims").doc(visit.rewardClaimId) : null;
    const rewardSnap = rewardRef ? await tx.get(rewardRef) : null;
    if (rewardSnap?.exists && rewardSnap.data().status !== "pending") throw new HttpsError("failed-precondition", "El premio generado ya fue entregado.");
    const now = Timestamp.now();
    const pointReversal = await pointPlan("prepareReversal",{tx,db,visit,requestId,now});
    if(pointReversal)pointReversal.apply();
    tx.update(visitRef, { status: "reversed", reversedAt: now, reversedBy: merchant.uid });
    tx.update(counterRef, { ...LoyaltySeasons.restorePatch(visit,counterSnap.data()), totalSpend: Math.max(0, Number(visit.previousTotalSpend || 0)), dailyVisitCount: Math.max(0, Number(visit.previousDailyVisitCount || 0)), lastVisitDay: visit.previousLastVisitDay || "", lastVisitAt: visit.previousLastVisitAt || visit.confirmedAt, lastVisitRequestId: visit.previousLastVisitRequestId || "", updatedAt: now });
    if (stampRef) tx.delete(stampRef);
    if (rewardRef && rewardSnap?.exists) { tx.delete(rewardRef); if (programSnap.exists) tx.update(programRef, visit.seasonId?{seasonClaimedCounts:LoyaltySeasons.reverseSeasonClaim(programSnap.data(),visit.seasonId),updatedAt:now}:{ claimedCount: FieldValue.increment(-1), updatedAt: now }); }
    tx.create(auditRef(), { action: "loyalty_stamp_reversed", actorUid: merchant.uid, actorEmail: merchant.email, actorName: merchant.businessName || "", userId: visit.userId, placeId: visit.placeId, requestId, purchaseAmount: Number(visit.purchaseAmount || 0), receiptRef: visit.receiptRef || "", createdAt: now });
    return { visitCount: Math.max(0, Number(visit.previousVisitCount || 0)), target: Math.max(10, Number(visit.seasonId?visit.seasonTarget:programSnap.data()?.targetVisits || 10)), chabaquitoUserId: visit.userId };
  });
  try { await processValidatedVisit({ db, authenticatedUid: result.chabaquitoUserId, method: "staff", visitId: requestId }); } catch (error) { console.warn("Chabaquito discovery sync skipped after reversed visit", { requestId, message: error?.message || String(error) }); }
  await safeSyncUserMissionsV2({ db, userId: result.chabaquitoUserId, now: Timestamp.now(), logger: console });
  const { chabaquitoUserId, ...publicResult } = result;
  return publicResult;
});


exports.reconcileChabaquitoAfterLoyaltyVisit = onDocumentWritten({ document: "loyaltyVisits/{requestId}", region: REGION }, async event => {
  const beforeVisit = event.data?.before?.exists ? event.data.before.data() : null;
  const visit = event.data?.after?.exists ? event.data.after.data() : null;
  const requestId = String(event.params?.requestId || "").trim();
  if (!shouldReconcileLoyaltyVisit(beforeVisit, visit, requestId)) return null;
  try {
    await processValidatedVisit({ db, authenticatedUid: visit.userId, method: "staff", visitId: requestId });
  } catch (error) {
    console.error("Chabaquito evidence reconciliation failed", { requestId, userId: visit.userId, status: visit.status, message: error?.message || String(error) });
    throw error;
  }
  const missionSync = await safeSyncUserMissionsV2({ db, userId: visit.userId, now: Timestamp.now(), logger: console });
  if (!missionSync.ok) throw new Error(missionSync.error || "No se pudo reconciliar Misiones Chabaquito V2.");
  return null;
});

exports.validateChabaquitoProximityVisit = onCall({ region: REGION, enforceAppCheck: false }, async request => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Debes iniciar sesión.");
  const qrId = requireString(request.data?.qrId, "QR", 128);
  const coordinates = request.data?.coordinates || {};
  const latitude = Number(coordinates.latitude);
  const longitude = Number(coordinates.longitude);
  const accuracy = Number(coordinates.accuracy);
  const capturedAt = Number(coordinates.capturedAt);
  if (![latitude, longitude, accuracy, capturedAt].every(Number.isFinite)) throw new HttpsError("invalid-argument", "Ubicación inválida.");
  try {
    const discovery = await processValidatedVisit({
      db,
      authenticatedUid: request.auth.uid,
      method: "proximity",
      qrId,
      coordinates: { latitude, longitude, accuracy, capturedAt },
      now: Date.now()
    });
    const missions = await safeSyncUserMissionsV2({ db, userId: request.auth.uid, now: Timestamp.now(), logger: console });
    if (!missions.ok) throw new Error(missions.error || "No se pudo sincronizar el progreso.");
    return { validated: true, alreadyRegistered: discovery.changed !== true, discoveryChanged: discovery.changed === true, missionCount: missions.missionCount, completedCount: missions.completedCount, newlyCompletedMissionIds: missions.newlyCompletedMissionIds || [] };
  } catch (error) {
    console.warn("Chabaquito proximity validation rejected", { uid: request.auth.uid, qrId, message: error?.message || String(error) });
    throw new HttpsError("failed-precondition", error?.message || "No se pudo validar la visita.");
  }
});

exports.syncChabaquitoPublicRanking = onDocumentWritten({ document: "chabaquitoExplorerProfiles/{userId}", region: REGION }, async event => {
  const userId = String(event.params?.userId || "").trim();
  if (!userId) return null;
  const rankingRef = db.collection("chabaquitoPublicRanking").doc(rankingDocumentId(userId));
  if (!event.data?.after?.exists) {
    await rankingRef.delete();
    return null;
  }
  const profile = event.data.after.data() || {};
  let projection;
  try { projection = publicRankingProjection(profile); }
  catch (error) {
    console.error("Chabaquito public ranking projection rejected", { userId, message: error?.message || String(error) });
    await rankingRef.delete();
    return null;
  }
  if (!projection) {
    await rankingRef.delete();
    return null;
  }
  await rankingRef.set({ ...projection, updatedAt: Timestamp.now() }, { merge: false });
  return null;
});

exports.configureChabaquitoRanking = onCall({ region: REGION, enforceAppCheck: false }, async request => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Debes iniciar sesión.");
  let patch;
  try {
    patch = rankingPreferencePatch({
      participateInRanking: request.data?.participateInRanking,
      publicAlias: request.data?.publicAlias
    });
  } catch (error) {
    throw new HttpsError("invalid-argument", error?.message || "Preferencia de ranking inválida.");
  }
  const uid = request.auth.uid;
  const profileRef = db.collection("chabaquitoExplorerProfiles").doc(uid);
  const rankingRef = db.collection("chabaquitoPublicRanking").doc(rankingDocumentId(uid));
  const now = Timestamp.now();
  await db.runTransaction(async tx => {
    const profileSnap = await tx.get(profileRef);
    const current = profileSnap.exists ? profileSnap.data() : {};
    const next = { ...current, ...patch };
    if (!patch.participateInRanking) {
      tx.set(profileRef, { ...patch, updatedAt: now }, { merge: true });
      tx.delete(rankingRef);
      return;
    }
    let projection;
    try { projection = publicRankingProjection(next); }
    catch (error) { throw new HttpsError("failed-precondition", error?.message || "Perfil de ranking inválido."); }
    tx.set(profileRef, { ...patch, updatedAt: now }, { merge: true });
    tx.set(rankingRef, { ...projection, updatedAt: now }, { merge: false });
  });
  return { participateInRanking: patch.participateInRanking, publicAlias: patch.publicAlias };
});

exports.deliverRewardSecurely = onCall({ region: REGION, enforceAppCheck: false }, async request => {
  const merchant = await authorizedMerchant(request);
  const type = requireString(request.data?.type, "Tipo", 20);
  const claimId = requireString(request.data?.claimId, "Premio");
  const config = {
    loyalty: { collection: "loyaltyRewardClaims", time: "deliveredAt", actor: "deliveredBy" },
    passport: { collection: "passportCompletions", time: "deliveredAt", actor: "deliveredBy" },
    mission: { collection: "missionRewardClaims", time: "processedAt", actor: "processedBy" }
  }[type];
  if (!config) throw new HttpsError("invalid-argument", "Tipo de premio inválido.");
  const ref = db.collection(config.collection).doc(claimId);
  return db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.data().status !== "pending") throw new HttpsError("failed-precondition", "El premio ya no está disponible.");
    const claim = snap.data();
    const authorized = type === "loyalty" ? (merchant.placeIds || []).includes(claim.placeId)
      : type === "passport" ? (merchant.passportGrants || []).includes(`${claim.campaignId}:${claim.mode}`)
      : (merchant.campaignIds || []).includes(claim.campaignId);
    if (!authorized) throw new HttpsError("permission-denied", "No tienes permiso para entregar este premio.");
    const now = Timestamp.now();
    if (type === "loyalty") {
      const expiry = claim.expiresAt?.toMillis?.();
      if (!Number.isFinite(expiry)) throw new HttpsError("failed-precondition", "No se pudo confirmar la vigencia del premio.");
      if (expiry <= now.toMillis()) throw new HttpsError("failed-precondition", "El premio está vencido.");
    }
    tx.update(ref, { status: "delivered", [config.time]: now, [config.actor]: type === "loyalty" ? merchant.uid : merchant.email, ...(type === "loyalty" ? { updatedAt: now } : {}) });
    tx.create(auditRef(), { action: `${type}_reward_delivered`, actorUid: merchant.uid, actorEmail: merchant.email, actorName: merchant.businessName || "", userId: claim.userId || "", placeId: claim.placeId || "", claimId, claimCode: claim.claimCode || "", createdAt: now });
    return { delivered: true };
  });
});

// V83 remains disabled until isolated infrastructure validation and explicit activation.
const loyaltyV83 = loyaltyPoints.service({db, timestamp: value => Timestamp.fromMillis(value)});
for (const [name, action] of Object.entries({configureLoyaltyPoints:'configure', saveLoyaltyPointReward:'saveReward', redeemLoyaltyPoints:'redeem', settleLoyaltyPointClaim:'settle', setLoyaltyFollow:'follow', getLoyaltyPointWallet:'wallet', getLoyaltyPointOverview:'overview'})) {
 exports[name] = onCall({region:REGION,enforceAppCheck:false}, async request => {
  try { return await loyaltyV83[action](request.auth,request.data||{}); }
  catch(error) { if(error instanceof loyaltyPoints.LoyaltyError)throw new HttpsError(error.code,error.message); throw new HttpsError('internal','No se pudo completar la operación.'); }
 });
}

// Prepared V88 notification service. Separate opt-in gate; no automatic dispatch or scheduler.
const notificationService = require('./loyalty-notification-service').service({db, timestamp:value=>Timestamp.fromMillis(value),documentId:FieldPath?.documentId?.()||'__name__'});
for(const [name,action] of Object.entries({configureLoyaltyNotifications:'configure',saveLoyaltyPromotion:'save',publishLoyaltyPromotion:'publish',pauseLoyaltyPromotion:'pause',dispatchLoyaltyPromotionBatch:'dispatch',getLoyaltyPromotionOverview:'overview',getLoyaltyNotificationInbox:'inbox',markLoyaltyNotificationRead:'markRead'})){
 exports[name]=onCall({region:REGION,enforceAppCheck:false},async request=>{
  try{return await notificationService[action](request.auth,request.data||{});}
  catch(error){if(error instanceof loyaltyPoints.LoyaltyError)throw new HttpsError(error.code,error.message);throw new HttpsError('internal','No se pudo completar la operación.');}
 });
}
