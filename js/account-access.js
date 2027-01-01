/* Shared Google entry point. Authentication never grants business/admin access. */
(function(root){'use strict';
const messages={
 'auth/unauthorized-domain':'Google no está autorizado en esta dirección. Administración debe añadir este dominio exacto en Firebase Authentication → Configuración → Dominios autorizados.',
 'auth/popup-blocked':'El navegador bloqueó la ventana de Google. Permite ventanas emergentes para este sitio y vuelve a pulsar Ingresar con Google.',
 'auth/popup-closed-by-user':'Se cerró la ventana de Google. Puedes volver a intentarlo sin perder tu progreso.',
 'auth/cancelled-popup-request':'Ya hay una ventana de acceso abierta. Completa o cierra esa ventana antes de volver a intentar.',
 'auth/account-exists-with-different-credential':'Este correo ya tiene una cuenta con otro método de acceso. Ingresa con ese método para conservar tus tarjetas y pasaporte. No crees otra cuenta.',
 'auth/credential-already-in-use':'Esta identidad ya está vinculada a otra cuenta. Ingresa con el método original; no se han combinado cuentas ni modificado tu progreso.',
 'auth/user-disabled':'Esta cuenta está deshabilitada. Consulta con la administración de VisitaLoja.',
 'auth/operation-not-supported-in-this-environment':'Abre esta página en Safari o Chrome para ingresar con Google.',
 'auth/web-storage-unsupported':'El navegador no permite guardar la sesión. Revisa sus ajustes de almacenamiento o abre la página en Safari o Chrome.',
 'auth/network-request-failed':'No se pudo conectar con Google. Revisa tu conexión e inténtalo nuevamente.',
 'auth/operation-not-allowed':'El ingreso con Google no está habilitado. Consulta con la administración.',
 'auth/too-many-requests':'Hay demasiados intentos. Espera unos minutos antes de volver a ingresar.'
};
/* Las mismas claves en inglés; se usan cuando la página está en inglés. */
const english={
 'auth/unauthorized-domain':'Google sign-in is not available at this address. Please open www.visitaloja.com.',
 'auth/popup-blocked':'Your browser blocked the Google window. Allow pop-ups for this site and tap Sign in with Google again.',
 'auth/popup-closed-by-user':'The Google window was closed. You can try again without losing your progress.',
 'auth/cancelled-popup-request':'A sign-in window is already open. Finish or close it before trying again.',
 'auth/account-exists-with-different-credential':'This email already has an account with another sign-in method. Use that method to keep your cards and passport. Do not create another account.',
 'auth/credential-already-in-use':'This identity is already linked to another account. Sign in with the original method; no accounts were merged and your progress has not changed.',
 'auth/user-disabled':'This account is disabled. Please contact VisitaLoja.',
 'auth/operation-not-supported-in-this-environment':'Open this page in Safari or Chrome to sign in with Google.',
 'auth/web-storage-unsupported':'Your browser does not allow the session to be saved. Check its storage settings or open the page in Safari or Chrome.',
 'auth/network-request-failed':'We could not connect to Google. Check your connection and try again.',
 'auth/operation-not-allowed':'Google sign-in is not enabled. Please contact VisitaLoja.',
 'auth/too-many-requests':'Too many attempts. Wait a few minutes before signing in again.'
};
function errorMessage(error,lang=root.document?.documentElement?.lang){return lang==='en'?english[error?.code]||'We could not sign you in. Check your connection and your account’s sign-in method, then try again.':messages[error?.code]||'No se pudo iniciar sesión. Revisa tu conexión y el método de acceso de tu cuenta e inténtalo nuevamente.'}
const pending=new WeakMap();
function google(auth,providerFactory){if(pending.has(auth))return pending.get(auth);let operation;try{const provider=providerFactory();provider.setCustomParameters?.({prompt:'select_account'});/* Invoke synchronously in the click event to retain browser user activation. */operation=Promise.resolve(auth.signInWithPopup(provider))}catch(error){operation=Promise.reject(error)}const work=operation.finally(()=>pending.delete(auth));pending.set(auth,work);return work}
function sameUser(auth,uid){return !!uid&&auth.currentUser?.uid===uid}
function scopeProgress(storage,uid){
 const ownerKey='vl_progress_owner',target=uid||'guest',previous=storage.getItem(ownerKey)||'guest';if(previous===target)return;
 const owned=key=>['cyc_visited_locations','cyc_favorites','cyc_passport_mode','cyc_saved_agenda_events','cyc_saved_festival_events'].includes(key)||key.startsWith('cyc_passport_completed_');
 const keys=Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(key=>key&&owned(key)),snapshot=Object.fromEntries(keys.map(key=>[key,storage.getItem(key)]));
 storage.setItem('vl_progress_'+encodeURIComponent(previous),JSON.stringify(snapshot));let restored={};try{restored=JSON.parse(storage.getItem('vl_progress_'+encodeURIComponent(target))||'{}')||{}}catch(_){}
 keys.forEach(key=>storage.removeItem(key));for(const [key,value]of Object.entries(restored))if(owned(key)&&typeof value==='string')storage.setItem(key,value);storage.setItem(ownerKey,target);
}
const api={google,errorMessage,sameUser,scopeProgress};root.VisitaLojaAccountAccess=api;if(typeof module==='object')module.exports=api;
})(typeof window==='object'?window:globalThis);
