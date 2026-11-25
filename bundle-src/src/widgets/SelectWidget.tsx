/**
 * `metadata_select` — a `<select>` over a schema property's `choices`.
 *
 * cmsui registers a `choices` widget of its own since 1.0.0-alpha.15; before
 * that only the Blicca editor did, and a field with `choices` alone was a text
 * input in Aurora proper. Declaring `widget: 'metadata_select'` gives the field
 * this widget in every host, because `Field.tsx` looks at `widget` before
 * `choices`.
 *
 * With nothing stored, the control shows the schema's `default` rather than
 * the first choice; displaying it is **not** storing it. A stored value
 * outside `choices` keeps its own option instead of vanishing.
 */
import { FieldShell, controlClass, type FieldShellProps } from './field-shell';

export type MetadataSelectWidgetProps = FieldShellProps & {
  name?: string;
  choices?: Array<[string, string]>;
  defaultValue?: unknown;
  value?: unknown;
  default?: string;
  required?: boolean;
  onChange?: (value: string) => void;
};

export const asText = (value: unknown): string =>
  typeof value === 'string' ? value : value == null ? '' : String(value);

export function MetadataSelectWidget(props: MetadataSelectWidgetProps) {
  const { label, description, className, choices = [], onChange } = props;
  const stored = asText(props.value ?? props.defaultValue);
  const current = stored || asText(props.default);
  const known = choices.some(([value]) => value === current);

  return (
    <FieldShell
      blockClass="metadata-select-widget"
      label={label}
      description={description}
      className={className}
      render={(controlId) => (
        <select
          id={controlId}
          name={props.name}
          required={props.required}
          value={current}
          onChange={(event) => onChange?.(event.target.value)}
          className={controlClass}
        >
          {current === '' ? <option value="" /> : null}
          {current !== '' && !known ? <option value={current}>{current}</option> : null}
          {choices.map(([value, choiceLabel]) => (
            <option key={value} value={value}>
              {choiceLabel}
            </option>
          ))}
        </select>
      )}
    />
  );
}

export default MetadataSelectWidget;
