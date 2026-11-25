/**
 * The content form as the Blicca editor offers it to a block (contract §1.7):
 * a writable atom behind the `formAtom` utility. Aurora's own packages
 * register none since `@plone/cmsui` 1.0.0-alpha.15.
 */
import { atom, createStore } from 'jotai';
import config from '@plone/registry';

import { installUpstreamRegistry } from './upstream-registry';

const formAtom = atom<Record<string, unknown>>({});

/** A host editing `content`: Aurora's registry plus the editor's form atom. */
export function host(content: Record<string, unknown>) {
  const aurora = installUpstreamRegistry(config as any);
  aurora.registerUtility({ name: 'formAtom', type: 'atom', method: () => formAtom });
  const store = createStore();
  store.set(formAtom, content);
  return { store, formAtom, aurora };
}
