/* Prepara la portada al publicar. index.html sigue siendo la fuente completa:
   aquí solo se quita lo que el visitante no usa y se separa el código grande
   en un archivo con huella que el navegador puede guardar.
   Uso: node scripts/build-home.mjs [carpeta]  (en Vercel, la raíz del sitio) */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const LARGE = 20_000;

export async function buildHome(source, minify) {
    const files = {};
    // El panel antiguo es una plantilla que ningún código abre; la administración vive en admin.html.
    let html = source.replace(/\s*<template id="legacyAdminPanelTemplate">[\s\S]*?<\/template>/, '');
    const parts = html.split(/(<(?:script|style|template|textarea|pre)\b[^>]*>[\s\S]*?<\/(?:script|style|template|textarea|pre)>)/i);
    for (let i = 0; i < parts.length; i++) {
        const script = /^<script\b([^>]*)>([\s\S]*)<\/script>$/i.exec(parts[i]);
        if (i % 2 === 0) { parts[i] = parts[i].replace(/<!--(?!\[if)[\s\S]*?-->/g, '').replace(/\n[ \t]+/g, '\n').replace(/\n{2,}/g, '\n'); continue; }
        if (!script || /\bsrc\s*=/.test(script[1]) || (/\btype\s*=/.test(script[1]) && !/text\/javascript/.test(script[1]))) continue;
        const code = (await minify(script[2])).trim();
        if (code.length < LARGE) { parts[i] = `<script${script[1]}>${code.replace(/<\/script/gi, '<\\/script')}</script>`; continue; }
        const path = `assets/home/home-${createHash('sha256').update(code).digest('hex').slice(0, 12)}.js`;
        files[path] = code;
        // Clásico y sin defer: se ejecuta en el mismo punto y orden que cuando estaba dentro de la página.
        parts[i] = `<script${script[1]} src="/${path}"></script>`;
    }
    html = parts.join('');
    const preload = Object.keys(files).map(path => `<link rel="preload" as="script" href="/${path}">`).join('');
    html = html.replace('</title>', '</title>' + preload);
    return { html, files };
}

export function addToShell(worker, paths) {
    const marker = "'./index.html',";
    if (!worker.includes(marker)) throw new Error('El service worker no contiene la lista esperada');
    return worker.replace(marker, marker + paths.map(path => ` './${path}',`).join(''));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const root = resolve(process.argv[2] || '.');
    if (!process.argv[2] && !process.env.VERCEL) throw new Error('Indica una carpeta de salida: este paso reescribe index.html');
    const { transform } = await import('esbuild');
    const { html, files } = await buildHome(readFileSync(`${root}/index.html`, 'utf8'), async code =>
        (await transform(code, { loader: 'js', minify: true, charset: 'utf8', target: 'es2022', legalComments: 'none' })).code);
    if (!Object.keys(files).length) throw new Error('No se encontró el código principal de la portada');
    mkdirSync(`${root}/assets/home`, { recursive: true });
    for (const [path, code] of Object.entries(files)) writeFileSync(`${root}/${path}`, code);
    writeFileSync(`${root}/index.html`, html);
    writeFileSync(`${root}/service-worker.js`, addToShell(readFileSync(`${root}/service-worker.js`, 'utf8'), Object.keys(files)));
}
