import type {
  ForwardRefExoticComponent,
  RefAttributes,
  TextareaHTMLAttributes,
  ReactElement,
  CSSProperties,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from 'react';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;
export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;
export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;
export type LabelProps = LabelHTMLAttributes<HTMLLabelElement> & { style?: CSSProperties };

/** Any other input attribute (id, name, aria-label, onKeyDown, data-*) goes to the <input>. */
export interface SearchFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'width' | 'style' | 'type' | 'children'> {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Any ReactNode; omit for no icon. */
  icon?: ReactNode;
  /** Fixed width, or the MAX width when `grow` is set. */
  width?: number;
  grow?: boolean;
  title?: string;
  autoFocus?: boolean;
  /** The wrapper's box. */
  style?: CSSProperties;
}

/** The ref reaches the native control (react-hook-form's `register`, focus). */
export declare const Input: ForwardRefExoticComponent<InputProps & RefAttributes<HTMLInputElement>>;
export declare const Select: ForwardRefExoticComponent<SelectProps & RefAttributes<HTMLSelectElement>>;
/** Multi-line field: the same face, `height: auto`, resizable vertically. */
export declare const Textarea: ForwardRefExoticComponent<TextareaProps & RefAttributes<HTMLTextAreaElement>>;
export declare function Label(props: LabelProps): ReactElement;
/** The ref is the <input>. */
export declare const SearchField: ForwardRefExoticComponent<SearchFieldProps & RefAttributes<HTMLInputElement>>;

export interface DateRangeProps {
  /** 'YYYY-MM-DD', or '' for an open end. */
  from: string;
  to: string;
  /** Both ends, whichever one changed. */
  onChange: (from: string, to: string) => void;
  /** Default "From". */
  fromLabel?: ReactNode;
  /** Default "To". */
  toLabel?: ReactNode;
  /** Names the pair, for a screen with more than one range. */
  ariaLabel?: string;
  style?: CSSProperties;
}

/** A toolbar's From/To day boxes. */
export declare function DateRange(props: DateRangeProps): ReactElement;

export interface FieldLabelProps {
  children: ReactNode;
  htmlFor?: string;
  /** Muted italic caption under the label — only when it's needed every time. */
  hint?: ReactNode;
  /** id for the hint line, to point an input's aria-describedby at it. */
  hintId?: string;
  /** Hover explanation — for the why, read once. */
  title?: string;
  /** Right-aligned adornment on the label row (a count, a link). */
  right?: ReactNode;
}

export interface FormErrorProps {
  /** Nothing renders when empty. */
  children?: ReactNode;
  style?: CSSProperties;
}

export declare function FieldLabel(props: FieldLabelProps): ReactElement;
export declare function FormError(props: FormErrorProps): ReactElement | null;
