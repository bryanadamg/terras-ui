import type { ReactElement, ReactNode } from 'react';

export interface ColumnsButtonLabels {
  /** Button text and title. Default "Columns". */
  columns?: string;
  /** After the count on the button: "Columns (2 hidden)". Default "hidden". */
  hidden?: string;
  /** Right-click item: Hide “Qty”. Default "Hide". */
  hide?: string;
  /** Right-click item for a hidden neighbour: Show “Qty”. Default "Show". */
  show?: string;
  /** Default "Show all columns". */
  showAll?: string;
}

export interface ColumnsButtonProps {
  /** Matches the table's `data-cols` attribute. */
  table: string;
  /** Keys of the hidden columns — a header cell's `data-col`, else its text. */
  hidden: string[];
  /** Persisting the choice (per user, server, local cache) is the app's job. */
  onHiddenChange: (next: string[]) => void;
  /** Slots — this package carries no icon set. */
  icon?: ReactNode;
  hideIcon?: ReactNode;
  showIcon?: ReactNode;
  labels?: ColumnsButtonLabels;
}

/** Excel-style hide/show columns for a `<table data-cols="…">`: a toolbar
 *  dropdown plus a right-click menu on the header row. Controlled. */
declare function ColumnsButton(props: ColumnsButtonProps): ReactElement;

/** The stylesheet ColumnsButton injects (exported for tests / a custom trigger). */
declare function hideCss(table: string, keys: string[], hidden: string[]): string;
/** Indexes of the hidden columns directly either side of column `i`. */
declare function hiddenBeside(keys: string[], hidden: string[], i: number): number[];

export { ColumnsButton, hideCss, hiddenBeside };
export default ColumnsButton;
