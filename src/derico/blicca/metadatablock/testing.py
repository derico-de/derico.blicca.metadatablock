"""Testing setup for derico.blicca.metadatablock."""

import os

import plone.app.theming
import plone.restapi
from plone.app.testing import FunctionalTesting
from plone.app.testing import IntegrationTesting
from plone.app.testing import PloneSandboxLayer
from plone.app.testing import SITE_OWNER_NAME
from plone.app.testing import SITE_OWNER_PASSWORD
from plone.blicca.auroraeditor.testing import PLONE_BLICCA_AURORAEDITOR_BROWSER_FIXTURE
from plone.testing.zope import WSGI_SERVER_FIXTURE

import derico.blicca.metadatablock


class DericoBliccaMetadatablockLayer(PloneSandboxLayer):
    """Custom testing layer for derico.blicca.metadatablock."""

    def setUpZope(self, app, configurationContext):
        """Set up Zope."""
        # Compile .po -> .mo so add-on translations load during tests.
        os.environ.setdefault("zope_i18n_compile_mo_files", "true")
        self.loadZCML(package=plone.app.theming)
        self.loadZCML(package=plone.restapi)
        self.loadZCML(package=derico.blicca.metadatablock)

    def setUpPloneSite(self, portal):
        """Set up Plone site."""
        self.applyProfile(portal, "derico.blicca.metadatablock:default")
        # The sandbox site has no workflow chain; the catalog's `review_state`
        # row and the service's permission tests need one.
        portal.portal_workflow.setDefaultChain("simple_publication_workflow")


FIXTURE = DericoBliccaMetadatablockLayer()

INTEGRATION_TESTING = IntegrationTesting(
    bases=(FIXTURE,),
    name="DericoBliccaMetadatablockLayer:IntegrationTesting",
)

FUNCTIONAL_TESTING = FunctionalTesting(
    bases=(FIXTURE,),
    name="DericoBliccaMetadatablockLayer:FunctionalTesting",
)

ACCEPTANCE_TESTING = FunctionalTesting(
    bases=(FIXTURE, WSGI_SERVER_FIXTURE),
    name="DericoBliccaMetadatablockLayer:AcceptanceTesting",
)


class DericoBliccaMetadatablockE2ELayer(PloneSandboxLayer):
    """The site the browser test drives: the editor's browser base with this add-on."""

    defaultBases = (PLONE_BLICCA_AURORAEDITOR_BROWSER_FIXTURE,)

    def setUpZope(self, app, configurationContext):
        self.loadZCML(package=derico.blicca.metadatablock)

    def setUpPloneSite(self, portal):
        self.applyProfile(portal, "derico.blicca.metadatablock:default")


E2E_FIXTURE = DericoBliccaMetadatablockE2ELayer()

E2E_TESTING = FunctionalTesting(
    bases=(E2E_FIXTURE, WSGI_SERVER_FIXTURE),
    name="DericoBliccaMetadatablockLayer:E2ETesting",
)


# Test credentials
TEST_USER_ID = "testuser"
TEST_USER_NAME = "testuser"
SITE_OWNER_NAME = SITE_OWNER_NAME
SITE_OWNER_PASSWORD = SITE_OWNER_PASSWORD
