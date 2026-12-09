import type { CSSProperties, ReactElement, ReactNode } from 'react';
import type { SidebarProps } from './Sidebar';

export interface AppFrameProps {
  /** Passed to the Sidebar. `width`, `collapsedWidth` and its right border are
   *  the frame's; `approachDistance` defaults to 48. `onExpandedChange` and
   *  `onApproach` are still called. */
  sidebar: SidebarProps;
  /** The page card's contents — a flex column: AppHeader, the scrolling page,
   *  a status bar. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** erp's inset desktop shell: the Sidebar and the page as two cards on a darker
 *  desk (chrome.css `.terras-shell*`, `--terras-shell-*` tokens). Render
 *  MobileShell instead on a phone. */
declare function AppFrame(props: AppFrameProps): ReactElement;

export { AppFrame };
export default AppFrame;
