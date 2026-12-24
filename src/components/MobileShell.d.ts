import type { ReactElement, ReactNode, CSSProperties, HTMLAttributes } from 'react';

export interface MobileNavItem {
  key: string;
  label: ReactNode;
  /** Any ReactNode — this package has no icon-set opinion. */
  icon?: ReactNode;
  active?: boolean;
  onClick: () => void;
}

export interface MobileNavSection {
  key: string;
  label: ReactNode;
  items: MobileNavItem[];
}

export interface MobileShellProps extends HTMLAttributes<HTMLDivElement> {
  /** The app's header, rendered as-is above the page. */
  header?: ReactNode;
  /** The routed page. Stays mounted while the menu sheet is open. */
  children?: ReactNode;
  /** The screen's main action(s), e.g. `<Button size="touch">`s, pinned in a
   *  bar above the tabs so they never scroll away. Hidden while the menu is open. */
  actions?: ReactNode;
  /** Bottom tabs. While the menu is open none shows active. */
  tabs: MobileNavItem[];
  /** Full-menu sections. Given → a trailing menu tab is added, lit while the
   *  sheet is open or when no tab is active. */
  menu?: MobileNavSection[];
  /** Controlled. Picking a tab or a row asks to close it. */
  menuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  /** The menu tab's label. Default 'Menu'. */
  menuLabel?: ReactNode;
  menuIcon?: ReactNode;
  /** The scrolling page area. */
  bodyStyle?: CSSProperties;
  /** The current screen (route, record id). When it changes the page starts at the top and eases in. */
  pageKey?: string | number;
  /** How the page arrives when `pageKey` changes: `push` (opened a record, in from the right),
   *  `pop` (went back, in from the left), or `rise` (default; a tab switch: its sections build in). */
  pageTransition?: 'rise' | 'push' | 'pop';
  /** Pull to refresh: called when the page is pulled down past the threshold; the spinner runs until the promise settles. */
  onRefresh?: () => Promise<unknown> | void;
}

/** Phone shell: header slot, scrolling page, sidebar-palette tab bar, optional menu sheet. */
declare function MobileShell(props: MobileShellProps): ReactElement;

/** True at phone width, `(max-width: 767px)`. False on the server. */
declare function useIsMobile(): boolean;

/** `pageTransition` for a route path: deeper is `push`, shallower `pop`, same depth `rise`.
 *  Pass the same value as `pageKey`; holds until the path changes. */
declare function usePageTransition(path: string): 'rise' | 'push' | 'pop';

export { MobileShell, useIsMobile, usePageTransition };
export default MobileShell;
