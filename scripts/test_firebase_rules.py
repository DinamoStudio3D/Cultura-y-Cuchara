import unittest
from unittest.mock import patch
import firebase_rules as f

class RulesTest(unittest.TestCase):
    def setUp(self):
        self.active = "original"
        self.calls = []
        self.live = "service cloud.firestore { }"
        self.local = "service cloud.firestore { /* cambio */ }"
        self.sets = {"original":self.live}
        for p in (patch.object(f, "api", self.api),patch.object(f, "report"),patch.object(f.Path, "read_text", return_value=self.local)):
            p.start()
            self.addCleanup(p.stop)

    def api(self, path, method="GET", payload=None):
        self.calls.append(method)
        if method=="POST":
            self.assertEqual(path, f.SETS)
            self.sets["new"]=payload["source"]["files"][0]["content"]
            return {"name":f.SETS+"/new"}
        if method=="PATCH":
            self.assertEqual(path, f.RELEASE)
            self.assertEqual(payload["release"]["name"], f.RELEASE)
            self.active=f.set_id(payload["release"]["rulesetName"])
            return {}
        if path==f.RELEASE:
            return {"rulesetName":f.SETS+"/"+self.active}
        return {"source":{"files":[{"content":self.sets[f.set_id(path)]}]}}

    def test_compare(self):
        f.run("comparar","","")
        self.assertEqual(set(self.calls),{"GET"})

    def test_guard(self):
        for args in [("publicar","original","wrong"),("publicar","other",f.digest(self.local)),("restaurar","original","../id"),("invalid","original","x")]:
            with self.assertRaises(ValueError):
                f.run(*args)
        self.assertEqual(set(self.calls),{"GET"})

    def test_release_and_restore(self):
        f.run("publicar","original",f.digest(self.local))
        self.assertEqual(self.active,"new")
        self.calls.clear()
        f.run("publicar","new",f.digest(self.local))
        self.assertEqual(set(self.calls),{"GET"})
        f.run("restaurar","new","original")
        self.assertEqual(self.active,"original")

    def test_concurrent_update(self):
        def race(*args,**kwargs):
            result=self.api(*args,**kwargs)
            if args[0]==f.SETS:
                self.active="changed"
            return result
        with patch.object(f,"api",race),self.assertRaises(ValueError):
            f.run("publicar","original",f.digest(self.local))
        self.assertNotIn("PATCH",self.calls)

    def test_comparison_format_and_private_text(self):
        f.compare_lines(" a\r\n\n b ", "a\nb")
        self.assertIn("Coinciden", f.report.call_args.args[0])
        f.compare_lines("a\nPRIVATE  VALUE", "a\nPRIVATE VALUE")
        self.assertIn("2-2", f.report.call_args.args[0])
        self.assertNotIn("PRIVATE", str(f.report.call_args_list))

    def test_comparison_followups_read_only(self):
        self.sets["original"] = "a\r\n match /{document=**} {"
        with patch.object(f.Path, "read_text", return_value=
                "a\n    match /subscriptionFollowups/{eventId} {\n    }\n    match /{document=**} {"):
            f.run("comparar", "", "")
        self.assertEqual(self.calls, ["GET", "GET"])
        self.assertIn("Sin el bloque", f.report.call_args.args[0])

if __name__=="__main__":
    unittest.main()
