/**
 * The workspace stands up, the loader convention is honoured, and the
 * upstream fixture is genuinely Blicca-free.
 */
import { describe, expect, it } from 'vitest';
import config from '@plone/registry';

import install, { MetadataBlockInfo, MetadataSectionBlockInfo } from '../src/index';
import { METADATA_WIDGETS } from '../src/widgets';
import { BLICCA_ONLY_REGISTRATIONS, choicesWidgetOf, installUpstreamRegistry } from './upstream-registry';

const upstream = installUpstreamRegistry(config as any);

describe('install()', () => {
  it('returns the config — the loader convention requires it', () => {
    expect(install(upstream)).toBe(upstream);
  });

  it('registers both blocks under their Volto ids', () => {
    install(upstream);
    expect(upstream.blocks.blocksConfig['derico.metadata']).toBe(MetadataBlockInfo);
    expect(upstream.blocks.blocksConfig['derico.metadataSection']).toBe(MetadataSectionBlockInfo);
  });

  it('registers the five namespaced widgets, and only those', () => {
    install(upstream);
    expect(Object.keys(METADATA_WIDGETS).sort()).toEqual(
      [
        'metadata_field',
        'metadata_fields',
        'metadata_notice',
        'metadata_section_notice',
        'metadata_select',
      ].sort(),
    );
    for (const [key, widget] of Object.entries(METADATA_WIDGETS)) {
      expect(upstream.getWidget(key)).toBe(widget);
    }
    // Upstream cmsui registers its own `object_list` since alpha.18, so the
    // check is that ours does not claim the key, not that the key is free.
    const ours = new Set<unknown>(Object.values(METADATA_WIDGETS));
    for (const key of ['object_list', 'metadata_boolean']) {
      expect(ours.has(upstream.getWidget(key))).toBe(false);
    }
  });

  it('leaves the host’s generic widgets alone', () => {
    // Claiming one would change every other block's fields in the host.
    const ours = new Set<unknown>(Object.values(METADATA_WIDGETS));
    for (const key of ['select', 'textarea']) {
      expect(upstream.getWidget(key)).toBeDefined();
      expect(ours.has(upstream.getWidget(key))).toBe(false);
    }
  });
});

describe.each([MetadataBlockInfo, MetadataSectionBlockInfo])('the blocksConfig entry %o', (info) => {
  it('has the fields whose absence silently drops it from the slash menu', () => {
    expect(typeof info.id).toBe('string');
    expect(typeof info.title).toBe('string');
    expect(typeof info.icon).toBe('function');
  });

  it('implements both halves and declares no defaultBlockWidth', () => {
    expect(typeof info.edit).toBe('function');
    expect(typeof info.view).toBe('function');
    expect(typeof info.blockSchema).toBe('function');
    expect(info).not.toHaveProperty('defaultBlockWidth');
  });
});

describe('the upstream registry fixture', () => {
  it('registers a `choices` widget, which `getWidget` cannot see', () => {
    expect(choicesWidgetOf(upstream)).toBeDefined();
    expect(upstream.getWidget('choices')).toBeUndefined();
  });

  it('registers no `backgroundColor` style field', () => {
    for (const name of BLICCA_ONLY_REGISTRATIONS.styleFieldDefinitions) {
      expect(upstream.getUtility({ type: 'styleFieldDefinition', name }).method).toBeUndefined();
    }
  });
});
