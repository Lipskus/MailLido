import json
import tempfile
import unittest
from pathlib import Path

from collect_notices import collect_node


class NoticeTests(unittest.TestCase):
    def test_notices_include_scoped_fonts_and_keep_missing_text_explicit(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)/"node_modules"
            for folder,data in [("plain",{"name":"plain","version":"1","license":"MIT"}),("@fontsource/inter",{"name":"@fontsource/inter","version":"1","license":"OFL-1.1"})]:
                path=root/folder;path.mkdir(parents=True)
                (path/"package.json").write_text(json.dumps(data))
            (root/"@fontsource/inter/LICENSE").write_text("fixture font notice")
            results={item["name"]:item for item in collect_node(root)}
            self.assertEqual(results["@fontsource/inter"]["notices"]["LICENSE"],"fixture font notice")
            self.assertFalse(results["@fontsource/inter"]["notice_review_required"])
            self.assertTrue(results["plain"]["notice_review_required"])
