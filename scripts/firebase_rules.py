"""Publish or restore a reviewed Firestore ruleset. No writes by default."""
import difflib
import hashlib
import json
import os
import re
import urllib.request
from pathlib import Path

PROJECT = "projects/cultura-y-cuchara"
RELEASE = PROJECT + "/releases/cloud.firestore"
SETS = PROJECT + "/rulesets"

def api(path, method="GET", payload=None):
    request = urllib.request.Request(
        "https://firebaserules.googleapis.com/v1/" + path,
        method=method,
        headers={"Authorization": "Bearer " + os.environ["FIREBASE_ACCESS"],
                 "Content-Type": "application/json"},
        data=json.dumps(payload).encode() if payload else None)
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)

def checked(value):
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,128}", value):
        raise ValueError("Identificador de reglas inválido")
    return value

def set_id(name):
    if not name.startswith(SETS + "/"):
        raise ValueError("Proyecto inesperado")
    return checked(name[len(SETS)+1:])

def digest(source):
    return hashlib.sha256(source.encode()).hexdigest()

def source_of(identifier):
    files = api(SETS + "/" + checked(identifier))["source"]["files"]
    if len(files) != 1:
        raise ValueError("La versión tiene varios archivos. Revisar antes de publicar.")
    return files[0]["content"]

def report(line):
    print(line, flush=True)
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as out:
            print(line, file=out)
            print(file=out)

def numbered(source):
    # Preserve internal whitespace, strings, comments and line order.
    return [(n, s.strip(" \t")) for n, s in
            enumerate(source.replace("\r\n", "\n").split("\n"), 1) if s.strip(" \t")]

def compare_lines(live, reference):
    a, b = numbered(live), numbered(reference)
    matcher = difflib.SequenceMatcher(None, [s for _, s in a],
                                      [s for _, s in b], autojunk=False)
    changes = [op for op in matcher.get_opcodes() if op[0] != "equal"]
    if not changes:
        report("Coinciden las líneas sin contar sangría, saltos CRLF, espacios de borde y líneas vacías.")
        return
    report("Bloques con diferencias de texto: " + str(len(changes)))
    def span(rows, start, end):
        return "—" if start == end else f"{rows[start][0]}-{rows[end-1][0]}"
    for _, i, j, k, l in changes[:40]:
        report(f"Firebase líneas {span(a,i,j)} | GitHub líneas {span(b,k,l)}")
    if len(changes) > 40:
        report("Informe limitado a los primeros 40 bloques.")

def run(mode, expected, target):
    current = api(RELEASE)
    previous = set_id(current["rulesetName"])
    live = source_of(previous)
    local = Path("firestore.rules").read_text(encoding="utf-8")
    report("Versión activa antes de la operación `" + previous + "`")
    report("SHA-256 en Firebase `" + digest(live) + "`")
    report("SHA-256 en GitHub `" + digest(local) + "`")
    if mode == "comparar":
        report("Las reglas coinciden." if live == local else "Hay diferencias. No se publicó nada.")
        if live != local:
            compare_lines(live, local)
        marker = "    match /subscriptionFollowups/{eventId} {"
        if live != local and local.count(marker) == 1 and "    match /{document=**}" in local.split(marker)[1]:
            start = local.index(marker)
            stop = local.index("    match /{document=**}", start)
            baseline = local[:start] + local[stop:]
            def trimmed(source):
                return [s for _, s in numbered(source)]
            if trimmed(live) == trimmed(baseline) and live.strip() != baseline.strip():
                report("Sin el bloque de seguimiento comercial, solo varían sangrías, saltos CRLF, espacios de borde o líneas vacías.")
            if live.strip() == baseline.strip():
                report("La única diferencia es el bloque de seguimiento comercial.")
        return
    if mode not in ("publicar", "restaurar") or previous != checked(expected):
        raise ValueError("Operación inválida o versión activa distinta de la revisada")
    if mode == "publicar":
        if digest(local) != target:
            raise ValueError("Las reglas ya no coinciden con la revisión")
        if live == local:
            report("Sin cambios pendientes.")
            return
        body = {"source":{"files":[{"name":"firestore.rules","content":local}]}}
        selected = set_id(api(SETS, "POST", body)["name"])
        if source_of(selected) != local:
            raise ValueError("La versión creada no coincide con el archivo")
    else:
        selected = checked(target)
        if selected == previous or "service cloud.firestore" not in source_of(selected):
            raise ValueError("Revisa el identificador de restauración")
    if api(RELEASE)["rulesetName"] != current["rulesetName"]:
        raise ValueError("Las reglas cambiaron durante la operación")
    name = SETS + "/" + selected
    report("Versión solicitada `" + selected + "`")
    api(RELEASE, "PATCH", {"release":{"name":RELEASE, "rulesetName":name},"updateMask":"rulesetName"})
    if api(RELEASE)["rulesetName"] != name:
        raise RuntimeError("Revisar Firebase. No se pudo verificar la versión final.")
    report("Versión activa verificada `" + selected + "`")

if __name__ == "__main__":
    run(os.getenv("MODE") or "comparar", os.getenv("EXPECTED", ""), os.getenv("TARGET", ""))
