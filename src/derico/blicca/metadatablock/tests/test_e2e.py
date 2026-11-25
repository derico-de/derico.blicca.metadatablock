"""Browser test: the Metadata blocks in the Aurora editor and on the page.

Runs through ``invoke e2e`` (see the README); skipped otherwise.
"""

from pathlib import Path

from plone.blicca.auroraeditor import e2e

from derico.blicca.metadatablock.testing import E2E_TESTING


class TestBrowser(e2e.BrowserScriptTestCase):
    layer = E2E_TESTING
    e2e_dir = Path(__file__).parents[5] / "e2e"

    def test_installed_blocks(self):
        self.run_script(
            "installed-blocks.e2e.js",
            expect_blocks=("derico.metadata", "derico.metadataSection"),
        )
