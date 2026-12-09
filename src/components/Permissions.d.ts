import type { ReactElement, CSSProperties, ReactNode } from 'react';

/** What an action does — drives the chip tint. */
export type PermissionIntent = 'create' | 'edit' | 'delete' | 'print' | 'view';

export type PermissionChipState =
  /** granted, clickable off (picker) */
  | 'on'
  /** not granted, clickable on (picker) */
  | 'off'
  /** granted, not removable here — inherited, or required by another grant */
  | 'locked'
  /** granted, not interactive (read-only breakdown) */
  | 'static';

export interface PermissionChipProps {
  label: ReactNode;
  /** Permission code (`item.delete`) or bare action (`delete`) — tint via `actionIntent`. */
  code?: string;
  /** Overrides the tint `code` would pick. */
  intent?: PermissionIntent;
  state: PermissionChipState;
  /** Outlined navy: granted directly to a user rather than through the role. */
  direct?: boolean;
  title?: string;
  onClick?: () => void;
}

export interface PermissionSectionRow {
  key: string;
  label: ReactNode;
  /** Second line under the label, e.g. a scope note ("by category"). */
  hint?: ReactNode;
  chips: ReactNode;
}

export interface PermissionSectionTableProps {
  title: ReactNode;
  right?: ReactNode;
  rows: PermissionSectionRow[];
  /** Default '38%'. */
  labelWidth?: number | string;
  /** Default 12. */
  rowPaddingLeft?: number;
  /** Makes the header a click target (collapse toggle); Enter/Space too. */
  onHeaderClick?: () => void;
  /** `aria-expanded` on a clickable header. */
  expanded?: boolean;
  /** Dims the header when false (nothing granted). Default true. */
  headerActive?: boolean;
  style?: CSSProperties;
}

export interface PermissionCountPillProps {
  granted: number;
  total: number;
}

export interface PermissionAction {
  /** What `value` / `onChange` carry for this grant — a permission id or code. */
  value: string;
  label: ReactNode;
  /** Permission code (`item.view`) or bare action — tint, the default `requires`
   *  rule, and the chip's title. */
  code?: string;
  intent?: PermissionIntent;
  /** Chip title; defaults to `code`, else `value`. */
  title?: string;
}

export interface PermissionRow {
  key: string;
  label: ReactNode;
  hint?: ReactNode;
  actions: PermissionAction[];
}

export interface PermissionSection {
  key: string;
  title: ReactNode;
  rows: PermissionRow[];
}

export interface PermissionPickerProps {
  sections: PermissionSection[];
  /** Granted values. */
  value: string[];
  onChange: (value: string[]) => void;
  /** Granted elsewhere (the user's role): shown locked, never toggled. */
  locked?: string[];
  /** Values an action can't work without — granted with it, and locked on
   *  while it is granted. Default `viewRequires`. */
  requires?: (action: PermissionAction, row: PermissionRow) => string[];
  /** Default 160. */
  labelWidth?: number | string;
  /** Shown when no section has any action. Default 'No permissions defined'. */
  emptyText?: ReactNode;
  style?: CSSProperties;
}

declare function PermissionPicker(props: PermissionPickerProps): ReactElement;
declare function PermissionChip(props: PermissionChipProps): ReactElement;
declare function PermissionSectionTable(props: PermissionSectionTableProps): ReactElement;
declare function PermissionCountPill(props: PermissionCountPillProps): ReactElement;
/** Intent of a bare action or full code; unknown → 'edit'. */
declare function actionIntent(code?: string): PermissionIntent;
/** erp's rule: every non-view action on a row requires that row's `view` action. */
declare function viewRequires(action: PermissionAction, row: PermissionRow): string[];

export { PermissionPicker, PermissionChip, PermissionSectionTable, PermissionCountPill, actionIntent, viewRequires };
export default PermissionPicker;
