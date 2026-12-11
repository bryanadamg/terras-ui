'use strict';

// The phone shell: the app's header on top, the routed page in the middle, an
// optional action bar, and a tab bar at the bottom in the SIDEBAR palette — the
// tab bar is the phone's sidebar, so it wears the rail's near-white and marks
// the current tab the way the rail marks its row: accent text and a 3px accent
// bar on the edge facing the page. The page sits on the phone's cool ground
// (`--terras-mobile-ground`), the Sapphire Frost page card's colour. erp
// (components/mobile/MobileShell.tsx) and sku (layout/MobileShell.tsx, "after
// erp's") each hand-kept a copy; this is the one they share.
//
// Header, icons and navigation are slots and callbacks: erp routes with Next
// and bootstrap-icons, sku with react-router and lucide. Menu-open is
// controlled, not owned, because sku retitles its header while the sheet is up.

const React = require('react');
const S = require('./styles');

const h = React.createElement;

const BG = S.cssVar('sidebar-bg', '#f6f8fc');
const NAV = S.cssVar('sidebar-active-color', '#10276b');
const RULE = S.cssVar('sidebar-item-border', '#e3e8f1');
const ACCENT = S.cssVar('accent', '#1f4fd1');
const EDGE = S.cssVar('mobile-card-border', S.cssVar('form-section-border', '#d3dae8'));
const IDLE = S.cssVar('mobile-text-3', '#6b7486');

const iconSlot = (icon, className) => (icon ? h('span', { className: className, style: { lineHeight: 0, display: 'inline-flex' } }, icon) : null);

function Tab(props) {
    const t = props.tab;
    return h('button', {
        type: 'button',
        onClick: t.onClick,
        'aria-current': t.active ? 'page' : undefined,
        className: t.active ? 'terras-mtab terras-mtab-on' : 'terras-mtab',
        style: {
            position: 'relative',
            flex: 1,
            minWidth: 0,
            minHeight: 56,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 3,
            padding: '8px 2px 6px',
            border: 'none',
            background: 'transparent',
            color: t.active ? ACCENT : IDLE,
            fontFamily: 'inherit',
            fontSize: '11.5px',
            fontWeight: t.active ? 'bold' : 600,
            cursor: 'pointer',
        },
    },
    // The sidebar's active marker turned on its side, on the edge facing the page.
    t.active ? h('span', {
        'aria-hidden': true,
        className: 'terras-mtab-mark',
        style: { position: 'absolute', top: -1, left: '28%', right: '28%', height: 3, borderRadius: '0 0 3px 3px', background: ACCENT },
    }) : null,
    iconSlot(t.icon, 'terras-mtab-icon'), t.label);
}

function MenuRow(props) {
    const it = props.item;
    return h('button', {
        type: 'button',
        onClick: props.onClick,
        'aria-current': it.active ? 'page' : undefined,
        style: {
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            width: '100%',
            minHeight: 44,
            padding: '0 14px',
            border: 'none',
            borderBottom: '1px solid ' + RULE,
            background: it.active ? S.cssVar('sidebar-active-bg', '#ffffff') : 'transparent',
            color: NAV,
            fontFamily: 'inherit',
            fontSize: S.fs.title,
            fontWeight: it.active ? 'bold' : 'normal',
            textAlign: 'left',
            cursor: 'pointer',
        },
    }, iconSlot(it.icon), it.label);
}

function MobileShell(props) {
    const rest = Object.assign({}, props);
    ['header', 'children', 'actions', 'tabs', 'menu', 'menuOpen', 'onMenuOpenChange', 'menuLabel', 'menuIcon', 'bodyStyle', 'pageKey', 'style']
        .forEach((k) => { delete rest[k]; });

    const tabs = props.tabs || [];
    const menu = props.menu;
    const open = !!(menu && props.menuOpen);
    const setOpen = (v) => { if (props.onMenuOpenChange) props.onMenuOpenChange(v); };
    const close = () => { if (open) setOpen(false); };

    let all = tabs.map((t) => Object.assign({}, t, {
        active: !open && !!t.active,
        onClick: () => { close(); t.onClick(); },
    }));
    if (menu) {
        all = all.concat({
            key: '__menu',
            label: props.menuLabel || 'Menu',
            icon: props.menuIcon,
            // Lit for any page the tabs don't name, so the bar always says where you are.
            active: open || !tabs.some((t) => t.active),
            onClick: () => setOpen(!open),
        });
    }

    // Toasts live outside the shell (ToastProvider wraps the app), so the shell
    // publishes how much of the screen's bottom its action bar and tab bar take,
    // and chrome.css lifts a phone's toasts above them. Re-measured every
    // render: the action bar comes and goes with the screen and the menu.
    const actionsRef = React.useRef(null);
    const navRef = React.useRef(null);
    React.useEffect(() => {
        const px = (actionsRef.current ? actionsRef.current.offsetHeight : 0) + (navRef.current ? navRef.current.offsetHeight : 0);
        document.documentElement.style.setProperty('--terras-toast-bottom', px + 'px');
    });
    React.useEffect(() => () => document.documentElement.style.removeProperty('--terras-toast-bottom'), []);

    const sheet = open && h('nav', {
        'aria-label': 'Menu',
        // Above the page's sticky table headers, which stack their own.
        style: { position: 'absolute', inset: 0, overflowY: 'auto', background: BG, zIndex: 50 },
    }, menu.map((section) => h('div', { key: section.key },
        h('div', { style: S.titleBar({ padding: '6px 10px', fontSize: S.fs.base }) },
            h('span', { style: { textTransform: 'uppercase', letterSpacing: S.trackingCaps } }, section.label)),
        section.items.map((it) => h(MenuRow, {
            key: it.key,
            item: it,
            onClick: () => { setOpen(false); it.onClick(); },
        })))));

    return h('div', Object.assign(rest, {
        style: Object.assign({
            display: 'flex',
            flexDirection: 'column',
            // The DYNAMIC viewport, so the tab bar clears a phone's browser
            // toolbar. `--terras-app-vh` would be wrong here: scale.css points
            // it at the large-viewport `--app-vh`. `--app-dvh` is scale.css's
            // own zoom-corrected var; an app without scale.css gets 100dvh.
            height: 'var(--app-dvh, 100dvh)',
            overflow: 'hidden',
            fontFamily: S.font,
        }, props.style),
    }),
    props.header || null,
    // The sheet covers the page without unmounting it — a half-typed pick
    // survives a look at the menu. It is the scroller's SIBLING in a
    // non-scrolling frame: inside the scroller it would scroll away with the
    // page and open above the visible area on a scrolled-down page.
    //
    // `pageKey` (the route, a customer id) remounts the scroller when it
    // changes: the new screen starts at the top instead of at the old one's
    // scroll offset, and eases in. The frame wears the scroller's ground so
    // the fade reads as content arriving, not the page flashing.
    h('div', { style: { position: 'relative', flex: 1, minHeight: 0, background: S.cssVar('mobile-ground', 'transparent') } },
        h('div', {
            key: props.pageKey,
            className: props.pageKey === undefined ? undefined : 'terras-page-in',
            style: Object.assign({
                height: '100%', overflowY: 'auto', overflowX: 'hidden', boxSizing: 'border-box',
                background: S.cssVar('mobile-ground', 'transparent'),
            }, props.bodyStyle),
        }, props.children),
        sheet || null),
    // The screen's main action(s), pinned above the tabs so they never scroll
    // away. Hidden under the menu, which is not the page they act on.
    props.actions && !open ? h('div', {
        ref: actionsRef,
        style: {
            display: 'flex', gap: 10, flexShrink: 0, padding: '10px 14px',
            background: S.cssVar('mobile-card-bg', '#ffffff'), borderTop: '1px solid ' + EDGE,
        },
    }, props.actions) : null,
    h('nav', {
        ref: navRef,
        'aria-label': 'Primary',
        style: {
            display: 'flex', flexShrink: 0, background: BG, borderTop: '1px solid ' + EDGE,
            // Clear the home indicator on a notched phone (0 elsewhere).
            paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        },
    }, all.map((t) => h(Tab, { key: t.key, tab: t }))));
}

// Phone width: the same 767px line scale.css drops the root zoom at, so
// "mobile" means one thing to the stylesheet and the shell. False on the
// server (erp renders through Next), the real answer on a client's first render.
const QUERY = '(max-width: 767px)';
const hasMM = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function';
function subscribe(onChange) {
    if (!hasMM()) return () => {};
    const mq = window.matchMedia(QUERY);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
}
const snapshot = () => hasMM() && window.matchMedia(QUERY).matches;
const serverSnapshot = () => false;

function useIsMobile() {
    return React.useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

module.exports = MobileShell;
module.exports.MobileShell = MobileShell;
module.exports.useIsMobile = useIsMobile;
