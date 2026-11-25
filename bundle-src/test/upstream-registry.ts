/**
 * An Aurora-shaped registry, and nothing more.
 *
 * Ticket 02 established that Blicca is upstream **plus deltas**, and that
 * the deltas are the risk this block carries. The delta that remains is
 * `backgroundColor`'s `styleFieldDefinition`, which only the Blicca wrapper
 * registers. `choices`, `textarea` and `select` were Blicca-only until
 * `@plone/cmsui` 1.0.0-alpha.15 registered them upstream.
 *
 * ## This used to be a transcription. Ticket 15 replaced it with the real thing.
 *
 * Ticket 06 built this fixture by hand-copying `@plone/cmsui`'s
 * `config/widgets.ts` registration list and pointing each key at a named
 * placeholder component, leaving ticket 15 the choice of whether to install
 * the real Aurora installers instead. It decided: **install them**, and the
 * deciding argument was not fidelity in general but a specific circularity.
 *
 * The assertions this fixture exists to support are assertions about what
 * upstream registers and what it does not, such as a `backgroundColor` style
 * field. Against a transcription those pass because *we chose what to
 * transcribe*. They restate the
 * fixture's own construction and cannot fail while the hypothesis they
 * describe is false. Against the packages Aurora actually ships, the same
 * line is an observation about upstream, which is what ticket 02 named as
 * the risk and what ticket 15 was asked to verify.
 *
 * A transcription is also a copy that must be resynced by hand: were
 * `@plone/cmsui` to rename or drop a widget, the copy would keep passing.
 * The real install fails, which is the point.
 *
 * Cost, stated honestly: the five installers pull the Aurora app stack into
 * this block's **devDependencies** (154 packages became ~670). They are
 * devDependencies only — the shipped bundle externalises `@plone/registry`
 * and `@plone/helpers` and carries none of the rest (see `vite.config.ts`),
 * and `test/aurora-harness.test.tsx` holds that line. They ship raw
 * TypeScript (`"main": "index.ts"`), so vitest transforms them directly with
 * no build step, and the whole install runs in well under a second.
 *
 * The versions are pinned to the ones the host provides — read off
 * `plone.blicca.auroraeditor`'s `wrapper/package.json`, not off npm's
 * `latest`, because the question this fixture answers is what THIS host's
 * Aurora does. npm may have newer ones.
 *
 * ## What is still local
 *
 * `UPSTREAM_WIDTHS` stays a transcribed literal deliberately: reading it back
 * out of the registry would make `workspace.test.tsx`'s width assertion
 * compare the registry to itself. As a literal it is a drift detector — if
 * `@plone/blocks` changes the four widths, that test fails.
 *
 * `BLICCA_ONLY_REGISTRATIONS` is likewise a hand-read list, transcribed from
 * the wrapper's `bootstrap/config.ts`, so a test can assert an override's
 * absence *by name* rather than with a bare `toBeUndefined()`.
 */
import type { ComponentType } from 'react';

import installTheming from '@plone/theming';
import installPlate from '@plone/plate';
import installBlocks from '@plone/blocks';
import installLayout from '@plone/layout';
import installCmsui from '@plone/cmsui';

/**
 * The four widgets a block's schema may lean on, imported the same
 * way `@plone/cmsui/config/widgets.ts` imports them.
 *
 * Imported INDEPENDENTLY rather than read back out of the registry, which is
 * what makes `expect(getWidget('align')).toBe(UpstreamAlignWidget)` a claim
 * about cmsui rather than a tautology. Both imports resolve to the one
 * installed `@plone/cmsui`, so the objects are identical — asserted directly
 * in `aurora-harness.test.tsx` before anything is built on it.
 */
import { AlignWidget } from '@plone/cmsui/components/PickerWidgets/PickerWidgets';
import { TextWidget } from '@plone/cmsui/components/TextWidget/TextWidget';
import ImageWidget from '@plone/cmsui/components/ImageWidget/ImageWidget';
import { ObjectBrowserWidget } from '@plone/cmsui/components/ObjectBrowserWidget/ObjectBrowserWidget';

export type UpstreamConfig = {
  blocks: {
    blocksConfig: Record<string, unknown>;
    widths?: unknown[];
    plateBlocksConfig?: Record<string, unknown>;
  };
  widgets: Record<string, any>;
  settings: Record<string, any>;
  registerWidget: (options: { key: string; definition: unknown }) => void;
  registerDefaultWidget: (widget: unknown) => void;
  getWidget: (key: string) => ComponentType<any> | undefined;
  registerUtility: (options: {
    type: string;
    name: string;
    method: unknown;
  }) => void;
  getUtility: (options: { type: string; name: string }) => { method?: unknown };
};

/** Upstream's default widget: every unmatched field lands here. */
export const UpstreamTextWidget = TextWidget as unknown as ComponentType<any>;
export const UpstreamAlignWidget = AlignWidget as unknown as ComponentType<any>;
export const UpstreamImageWidget = ImageWidget as unknown as ComponentType<any>;
export const UpstreamObjectBrowserWidget =
  ObjectBrowserWidget as unknown as ComponentType<any>;

/**
 * `@plone/blocks`' four widths, verbatim. `blockWidth` is a style field, so
 * this list is what the sidebar control offers; a block declares
 * `blockWidth` in its schema rather than fixing one (contract §1.4).
 */
export const UPSTREAM_WIDTHS = [
  {
    style: { '--block-width': 'var(--narrow-container-width)' },
    name: 'narrow',
    label: 'Narrow',
  },
  {
    style: { '--block-width': 'var(--default-container-width)' },
    name: 'default',
    label: 'Default',
  },
  {
    style: { '--block-width': 'var(--layout-container-width)' },
    name: 'layout',
    label: 'Layout',
  },
  { style: { '--block-width': '100%' }, name: 'full', label: 'Full Width' },
];

/**
 * The blocks `@plone/blocks` registers (the Blicca wrapper drops `maps`).
 * A block must appear ALONGSIDE these, displacing none: registration is
 * last-wins by key, so no block claims an upstream key.
 */
export const UPSTREAM_BLOCKS = ['image', 'teaser', 'video', 'listing', 'maps'];

/**
 * Apply Aurora's registrations to a config, in the host's own order —
 * theming, plate, blocks, layout, cmsui — read off the Blicca wrapper's
 * `bootstrap/config.ts`, which mirrors Aurora's `registry.config.ts`.
 * Blocks must run before cmsui: it is what creates `blocksConfig`.
 *
 * Idempotent. `installBlocks` resets `blocksConfig` to `{}`, so a second
 * call through a shared module singleton would drop the block's own
 * registration.
 * Tracked in a WeakSet rather than a marker property because `@plone/registry`
 * seals its config object — assigning to it throws, which is itself worth
 * knowing: nothing can bolt state onto the host's registry at runtime.
 */
const installed = new WeakSet<object>();

export function installUpstreamRegistry<T extends UpstreamConfig>(config: T): T {
  if (installed.has(config)) return config;

  installTheming(config as any);
  installPlate(config as any);
  installBlocks(config as any);
  installLayout(config as any);
  installCmsui(config as any);

  installed.add(config);
  return config;
}

/**
 * How the host resolves a `choices` widget.
 *
 * Upstream registers the choices widget as a bare component, not as a
 * `{ name: Component }` map, so it IS the category: `widgets.choices`.
 * `getWidget('choices')` looks inside categories and cannot see it.
 * `Field.tsx` reads `config.widgets.choices` directly, and every assertion
 * about `choices` must use the same path, or it is vacuous.
 */
export function choicesWidgetOf(config: UpstreamConfig): unknown {
  return (config as any).widgets?.choices;
}

/**
 * The wrapper's overrides, listed so a test can assert their absence by
 * name. Read off `plone.blicca.auroraeditor`'s
 * `wrapper/src/bootstrap/config.ts`.
 *
 * `substitutedWidgets` are keys upstream registers too; what must be absent
 * here is Blicca's version of them.
 */
export const BLICCA_ONLY_REGISTRATIONS = {
  styleFieldDefinitions: ['backgroundColor'],
  substitutedWidgets: ['object_browser', 'image', 'querystring', 'textarea'],
} as const;
