import type { ReactElement, CSSProperties, ReactNode } from 'react';
import type { ChipFamily } from './types';

export interface FormSectionProps {
  title: ReactNode;
  /** Leading adornment in the header bar. Any ReactNode — this package has no
   *  icon-set opinion. */
  icon?: ReactNode;
  /** Trailing adornment in the header bar, e.g. an "Add" button. */
  right?: ReactNode;
  /** Flat box with a header tinted in this status family, for a section nested in
   *  a list row, dialog or dashboard. Omit for the solid accent header. */
  tone?: ChipFamily;
  style?: CSSProperties;
  bodyStyle?: CSSProperties;
  children: ReactNode;
}

declare function FormSection(props: FormSectionProps): ReactElement;

export { FormSection };
export default FormSection;
