import type { ReactElement } from 'react';

export interface ScrollEndProps {
  /** More rows exist past what is loaded. False renders nothing. */
  hasMore: boolean;
  /** A page is in flight — not observed meanwhile, so none is asked for twice. */
  loading: boolean;
  /** Fetch the next page. Called when the end comes within ~600px of view. */
  onMore: () => void;
}

/** Infinite-scroll sentinel — place inside `Window.Body` (a `.terras-scroll`),
 *  after the table. */
declare function ScrollEnd(props: ScrollEndProps): ReactElement | null;

export interface ScrollStatusProps {
  loaded?: number;
  /** Undefined while there is no count yet: the bar stays mounted, blank. */
  total?: number;
}

/** `Window.StatusBar` reading "N of M loaded — scroll for more" / "All M shown". */
declare function ScrollStatus(props: ScrollStatusProps): ReactElement;

export { ScrollEnd, ScrollStatus };
export default ScrollEnd;
