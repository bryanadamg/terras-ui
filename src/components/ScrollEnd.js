'use client';
'use strict';

// The bottom edge of a list that loads as it scrolls: no Next button, the rows
// are simply there. Lifted from crm and sku, which carried the same copy.
// Paging itself (cursor, page size, the fetch) stays in the app; this only says
// "the end is near" and reports how much is loaded.

const React = require('react');
const S = require('./styles');
const Window = require('./Window');

/**
 * Asks for the next page once it comes within ~600px of view, so rows usually
 * land before the user reaches them. Renders nothing once the list is complete.
 *
 * Place it inside `Window.Body` (or any `.terras-scroll`), after the table: it
 * observes against that scroller, not the viewport — a rootMargin only stretches
 * the root it is measured against, and the viewport would see this clipped by
 * the scroller until it was actually on screen.
 *
 * `onMore` is usually a fresh function per render and the effect re-observes on
 * each: a new observer reports its first intersection straight away, which is
 * what keeps fetching page after page while a tall window still shows the end.
 * While `loading` it does not observe at all, so a page is never asked for twice.
 *
 * @param {{ hasMore: boolean, loading: boolean, onMore: () => void }} props
 */
function ScrollEnd(props) {
    const ref = React.useRef(null);
    const armed = props.hasMore && !props.loading;
    const onMore = props.onMore;

    React.useEffect(() => {
        const el = ref.current;
        if (!el || !armed) return undefined;
        const observer = new IntersectionObserver(
            (entries) => { if (entries[0] && entries[0].isIntersecting) onMore(); },
            { root: el.closest('.terras-scroll'), rootMargin: '0px 0px 600px 0px' },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [armed, onMore]);

    if (!props.hasMore) return null;
    return React.createElement(
        'div',
        { ref: ref, style: { padding: '6px 8px', color: S.cssVar('win-text-3', '#666666') } },
        props.loading ? 'Loading more...' : ' ',
    );
}

/**
 * The status bar under a scrolling list: how much of it is loaded so far.
 * Stays mounted, blank, while there is no count yet (a new filter's first page
 * in flight, or a failed load) — unmounting it makes the window blink.
 *
 * @param {{ loaded?: number, total?: number }} props
 */
function ScrollStatus(props) {
    const loaded = props.loaded || 0;
    const total = props.total;
    return React.createElement(
        Window.StatusBar,
        null,
        total === undefined || total === null
            ? ' '
            : loaded < total
                ? loaded.toLocaleString() + ' of ' + total.toLocaleString() + ' loaded — scroll for more'
                : 'All ' + total.toLocaleString() + ' shown',
    );
}

module.exports = ScrollEnd;
module.exports.ScrollEnd = ScrollEnd;
module.exports.ScrollStatus = ScrollStatus;
