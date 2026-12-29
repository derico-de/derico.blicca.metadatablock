# Changelog

## 1.0.0a12 (unreleased)


- Nothing changed yet.


## 1.0.0a11 (2026-12-29)


- Show screenshots in the README.


## 1.0.0a10 (2026-12-03)


- Rename the block background style field to `theme`: the schema field and
  the stored block value. Requires a `plone.blicca.auroraeditor` with
  upgrade step 1014, which moves stored `backgroundColor` values on every
  page; this add-on needs no migration.
- Background choices, with None first, now come from the editor and its
  `block_style_fields` record, not from this block's schema. Requires a
  `plone.blicca.auroraeditor` with that record.
- Require `plone.blicca.auroraeditor>=2.0.0a1`, which stores the page body
  in the `main` region with `"@type": "plate"` and keeps it out of
  `blocks_layout`, and plone.restapi 10.3.0.


## 1.0.0a9 (2026-11-30)


- Develop and test against the `@plone/*` packages the editor ships
  (`@plone/cmsui` 1.0.0-alpha.19).
- A test fails when a component uses an editor utility class that is in none
  of those packages, since the editor's sheet then lacks it.
- Test the blocks in a browser on a site the suite starts itself
  (`invoke e2e`); the editor's own test suite no longer covers this add-on.
- Require Python 3.11, as `plone.blicca.auroraeditor` does.


## 1.0.0a8 (2026-11-13)


- Keep compiled CSS and JavaScript out of Git diffs; the generated files
  remain tracked and ship with the package.


## 1.0.0a7 (2026-10-16)


- Ship the block's stylesheet minified. The blocks view links it outside
  Plone's resource registry, so nothing minified it on the way to the page.
  The build strips comments and whitespace; every value ships as written.


## 1.0.0a6 (2026-10-16)


- The npm package is `@derico/aurora-metadata-block` again (was
  `@derico/plone-metadata-block` in 1.0.0a5). Its name says which frontend
  it is for, as `volto-<name>-block` does. The descriptions call the blocks
  Plone blocks, not Aurora blocks. Their `@type`s stay `derico.metadata`
  and `derico.metadataSection`.


## 1.0.0a5 (2026-10-14)


- The Aurora npm package is `@derico/plone-metadata-block` now (was
  `@derico/aurora-metadata-block`): Aurora calls these Plone blocks, not
  Aurora blocks.

- The blocks' `@type`s are `derico.metadata` and `derico.metadataSection`
  now (were `metadata` and `metadataSection`), namespaced after the npm
  package (ADR 0025 in plone.blicca.auroraeditor). Upgrade step 1004
  renames every stored block and the records' `types`. Content imported
  later from `@eeacms/volto-metadata-block` keeps the old ids and is not
  rendered.


## 1.0.0a4 (2026-10-12)

- **Show in view** and **Show label** are plain `boolean` fields, drawn by
  the host's checkbox widget; the block's own `metadata_boolean` widget is
  gone. Stored values are unchanged.

- pre-commit leaves build output and scaffold metadata alone, and the code
  is ruff-formatted.


## 1.0.0a3 (2026-10-10)

- Drop the retired `block_api` from the Metadata block records; needs
  plone.blicca.auroraeditor 1.0.0a4 (upgrade step 1003 deletes left-over
  records).


## 1.0.0a2 (2026-10-10)

- Declare block-api 2.0 for the Plate 53 editor (upgrade step 1002). A 2.0
  host skips every 1.x declaration. The bundle needs no rebuild: it imports
  none of the `platejs` names 2.0 removed.


## 1.0.0a1 (2026-10-04)

- The uninstall and upgrade profiles are out of the Add-ons control panel
  again. `HiddenProfiles` named them all along, but the `INonInstallable`
  utility was never registered in `configure.zcml` — and the panel (and
  `GET /@addons`) only ever sees the class through that registration, so the
  list was inert and `derico.blicca.metadatablock.upgrades` was offered as an installable
  add-on of its own. Installing an upgrade profile by hand imports its XML
  without moving the recorded profile version, leaving the site behind what it
  actually has. The test reads the list out of the utility registry now,
  where the control panel reads it, instead of instantiating the class — which
  is why it stayed green through all of this.

- **Show in view** is a setting of BOTH blocks, on by default. The Metadata
  Section block now takes it too: off, the section publishes nothing at all
  — not the root, so the wrapper drops its band with it, in either layout —
  while the editor draws it as always, with every inline control it had, so
  a group of fields the theme already renders elsewhere can be edited in the
  blocks area without appearing there twice. It hides the whole block, never
  one of its fields: which fields a section shows is what its field list is
  for. The sidebar says when a section is hidden.
- The Metadata block takes **Show in view**, on by default. Off, the block
  publishes nothing at all — not the root, so the wrapper drops its band
  with it — while the editor draws it as always, so a field the theme
  already renders elsewhere (the lead image above the content) can be
  edited in the blocks area without appearing there twice. Stored
  `showInView`, and the one boolean either block reads as "not false", so
  every node authored before the setting existed still renders. The
  sidebar says when a block is hidden.
- An image or file field is edited with the widget the Content tab shows,
  not a bare file input: a thumbnail of the current image at its smallest
  offered scale, its filename with type and size (`zope.size.byteDisplay`'s
  own wording), a *Remove existing image* control and a picker to replace
  it, with the accepted types under it. A picked file is previewed at once
  from the data URL the upload already produced. The three
  `nochange`/`remove`/`replace` radios are deliberately not reproduced:
  they exist because z3c.form POSTs a form, and here not touching the
  picker IS no change.

- Tags are a display kind of their own. A field whose values are keywords
  the site's catalog indexes (`subjects`, in `Subject`) now derives as
  `tags` rather than as a plain `list`: the server reduces it to one
  `{href, title}` row per keyword, each the search link Plone's own keywords
  viewlet builds, and both renderers draw them as `<a class="metadata-tag"
  rel="nofollow">` pills inside the usual list. Six new seam properties
  dress them (`--metadata-tag-padding`, `-border`, `-radius`, `-size`,
  `-color`, `-decoration`); every other list field renders as before.
- The editor's notices moved off the canvas into the block's settings
  sidebar, where they lead both forms (`metadata_notice`,
  `metadata_section_notice`). The canvas now draws the page and nothing
  else — the preview, and the inline control for a field that has one — so
  what the author edits looks like what the visitor gets. Everything the
  editor has to say about a block (a catalog still loading or lost, no field
  chosen, a field this page does not have, a field empty here and what the
  page shows meanwhile, which of a section's fields will be skipped, where
  each value is edited) is said in the panel instead, from the same live
  preview, and follows the author's typing exactly as before.
- Fields are edited in the canvas (ADR 0002), as in the Volto block. A
  catalog row now carries `input` — `line`, `text`, `number`, `boolean`,
  `select`, `tokens`, `datetime`, `date`, `relations`, `file`, or empty —
  decided on the server from the field type and the user's write
  permission, plus `raw` (the field's restapi value) and `schema` (its
  `@types` property, vocabulary terms inlined). For such a field the editor
  draws a control of its kind in place of the value, in the single block and
  in a section's rows and table cells: a bare textarea, a number or date
  input, a checkbox, a select, tag chips with suggestions, the host's date
  picker and content browser, a file upload. Each is bound to the host's
  form atom the way Aurora's title node is; editing edits the page's field,
  every Metadata block on the canvas follows at once, and Save persists it
  with the blocks (needs `plone.blicca.auroraeditor` with block add-on
  contract §1.7). Rich text, and any field the user may not write, is still
  shown as the visitor gets it and edited on the Content tab. The public
  renderers are unchanged.
- Initial release: the Metadata block (`@type: metadata`) and the Metadata
  Section block (`@type: metadataSection`) — a page's own fields shown inside
  its blocks area, one field with an optional label and placeholder, or
  several as a list or a table. Heavily inspired by
  `@eeacms/volto-metadata-block` (European Environment Agency), thank you.
  Renders under Blicca (`@@aurora-block-metadata`,
  `@@aurora-block-metadataSection`) and in Aurora proper (the React `view`s)
  from one anatomy per block and one scope-wrapped stylesheet; the catalog of
  every field, reduced to six display kinds, is derived on load by the
  server's serialization transformers, served to the canvas by
  `@metadata-catalog`, and never persisted.
