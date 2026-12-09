'use client';
'use strict';

// Excel-style "hide column" for a list table, moved in from erp: tag the table
// `data-cols="<id>"` and put <ColumnsButton table="<id>" …/> in its toolbar.
// Columns are read from the table's last header row and hidden by CSS, so the
// view's own cells stay untouched. Right-clicking a labelled header offers
// "Hide" too, and "Show" for hidden columns beside it.
//
// A column's key is its header cell's `data-col`, else its text. A header whose
// text is translated needs a `data-col`, or switching language changes its key
// and the column comes back. Unlabelled cells (chevron, checkbox, actions) have
// no key and can't be hidden.
//
// Controlled: `hidden` (keys) + `onHiddenChange`. Remembering the choice — per
// user, on the server, cached so a reload doesn't flash hidden columns — stays
// with the app, like every other piece of state this package leaves alone.
//
// ponytail: a row holding a colspan cell (detail panel, empty state, group band,
// totals) keeps all its cells.

const React = require('react');
const ReactDOM = require('react-dom');
const S = require('./styles');
const Button = require('./Button');
const scale = require('../scale');
const tokens = require('../tokens/tokens.json');

const h = React.createElement;

const labelOf = (th) => (th.textContent || '').replace(/[▲▼]/g, '').trim();

/** One header cell: what's saved (`key`) and what the menus show (`label`). */
function colOf(th) {
    const label = labelOf(th);
    return { key: label ? th.getAttribute('data-col') || label : '', label: label };
}

const isHidden = (keys, hidden) => keys.map((k) => !!k && hidden.indexOf(k) >= 0);

/**
 * The stylesheet hiding the `hidden` keys' columns (1-based nth-child) of the
 * table, plus Excel's marker: a bar on the header border where a run of hidden
 * columns sits — right edge of the column before it, or left edge of the first
 * shown column when the run leads the table. !important: cells carry inline styles.
 */
function hideCss(table, keys, hidden) {
    const scope = 'table[data-cols="' + table + '"]';
    const hid = isHidden(keys, hidden);
    const sel = [];
    hid.forEach((x, i) => {
        if (!x) return;
        sel.push(scope + ' > :is(thead,tbody,tfoot) > tr:not(:has(> [colspan])) > :nth-child(' + (i + 1) + ')');
        sel.push(scope + ' > colgroup > col:nth-child(' + (i + 1) + ')');
    });
    if (!sel.length) return '';
    const mark = S.cssVar('accent', '#1f4fd1');
    const marks = {};
    const add = (i, sh) => { (marks[i] = marks[i] || []).push(sh); };
    hid.forEach((x, i) => {
        if (!x || hid[i - 1]) return; // only the start of a hidden run
        if (i > 0) { add(i - 1, 'inset -3px 0 0 ' + mark); return; }
        const next = hid.indexOf(false);
        if (next >= 0) add(next, 'inset 3px 0 0 ' + mark);
    });
    return [sel.join(',\n') + ' { display: none !important; }'].concat(Object.keys(marks).map((i) =>
        scope + ' > thead > tr:last-child > :nth-child(' + (+i + 1) + ') { box-shadow: ' + marks[i].join(', ') + ' !important; }',
    )).join('\n');
}

/** Indexes of the hidden columns directly either side of column `i`. */
function hiddenBeside(keys, hidden, i) {
    const hid = isHidden(keys, hidden);
    const out = [];
    for (let j = i - 1; j >= 0 && hid[j]; j--) out.unshift(j);
    for (let j = i + 1; j < hid.length && hid[j]; j++) out.push(j);
    return out;
}

const sig = (cols) => cols.map((c) => c.key + '\u0002' + c.label).join('\u0001');

const menuItem = {
    display: 'block', width: '100%', padding: '3px 8px', textAlign: 'left',
    border: 'none', cursor: 'pointer', fontFamily: S.font, fontSize: S.fs.base, whiteSpace: 'nowrap',
    color: S.cssVar('menu-text', '#222222'),
};

/**
 * @param {{
 *   table: string, hidden: string[], onHiddenChange: (next: string[]) => void,
 *   icon?: React.ReactNode, hideIcon?: React.ReactNode, showIcon?: React.ReactNode,
 *   labels?: { columns?: string, hidden?: string, hide?: string, show?: string, showAll?: string },
 * }} props
 */
function ColumnsButton(props) {
    const table = props.table;
    const hidden = props.hidden || [];
    const L = Object.assign({
        columns: 'Columns', hidden: 'hidden', hide: 'Hide', show: 'Show', showAll: 'Show all columns',
    }, props.labels);

    const colsState = React.useState([]);
    const cols = colsState[0];
    const keys = cols.map((c) => c.key);
    const openState = React.useState(false);
    const open = openState[0];
    const setOpen = openState[1];
    /** The header right-click menu: which column, at which point. */
    const ctxState = React.useState(null);
    const ctx = ctxState[0];
    const setCtx = ctxState[1];
    const wrap = React.useRef(null);
    const ctxMenu = React.useRef(null);

    // Re-read the header on every render — this re-renders with its view, so a
    // permission-gated or late-mounted column is picked up. One row of reads;
    // the equality guard stops the loop.
    React.useLayoutEffect(() => {
        const row = document.querySelector('table[data-cols="' + table + '"] > thead > tr:last-child');
        const next = row ? Array.prototype.map.call(row.children, colOf) : [];
        if (sig(next) !== sig(cols)) colsState[1](next);
    });

    // Dragged widths were measured for the old set of columns (a hidden one froze
    // at 0): ResizableTable / useColumnWidths reset them on this event.
    const hiddenKey = hidden.join('\u0001');
    React.useEffect(() => {
        const el = document.querySelector('table[data-cols="' + table + '"]');
        if (el) el.dispatchEvent(new Event('terras-columns-change', { bubbles: true }));
    }, [table, hiddenKey]);

    React.useEffect(() => {
        if (!open) return undefined;
        const close = (e) => { if (!wrap.current || !wrap.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', close);
        return () => document.removeEventListener('mousedown', close);
    }, [open]);

    // Right-click > Hide on a header cell. Delegated from the document so a table
    // that remounts (tab switch, reload) needs no re-binding. Unlabelled cells
    // keep the browser's own menu unless a hidden column sits beside them.
    React.useEffect(() => {
        const onMenu = (e) => {
            const th = e.target && e.target.closest ? e.target.closest('th') : null;
            const row = th && th.parentElement;
            const head = row && row.parentElement;
            if (!th || !head || head.tagName !== 'THEAD' || row !== head.lastElementChild) return;
            if (!head.parentElement || !head.parentElement.matches('table[data-cols="' + table + '"]')) return;
            const col = colOf(th);
            const index = Array.prototype.indexOf.call(row.children, th);
            if (!col.key && !hiddenBeside(keys, hidden, index).length) return;
            e.preventDefault();
            setCtx({ col: col, index: index, x: scale.toLayoutPx(e.clientX), y: scale.toLayoutPx(e.clientY) });
        };
        document.addEventListener('contextmenu', onMenu);
        return () => document.removeEventListener('contextmenu', onMenu);
    }, [table, sig(cols), hiddenKey]); // eslint-disable-line react-hooks/exhaustive-deps

    React.useEffect(() => {
        if (!ctx) return undefined;
        const close = (e) => {
            if (e.type === 'keydown' && e.key !== 'Escape') return;
            if (e.type === 'mousedown' && ctxMenu.current && ctxMenu.current.contains(e.target)) return;
            setCtx(null);
        };
        document.addEventListener('mousedown', close);
        document.addEventListener('keydown', close);
        window.addEventListener('scroll', close, true);
        window.addEventListener('resize', close);
        return () => {
            document.removeEventListener('mousedown', close);
            document.removeEventListener('keydown', close);
            window.removeEventListener('scroll', close, true);
            window.removeEventListener('resize', close);
        };
    }, [ctx]);

    const save = props.onHiddenChange;
    const toggle = (k) => save(hidden.indexOf(k) >= 0 ? hidden.filter((x) => x !== k) : hidden.concat(k));
    const named = cols.filter((c) => c.key);
    const hiddenCount = named.filter((c) => hidden.indexOf(c.key) >= 0).length;
    const ctxItem = (key, icon, text, onClick) => h('button', {
        key: key, type: 'button', role: 'menuitem', className: 'terras-menu-item', style: menuItem,
        onClick: () => { onClick(); setCtx(null); },
    }, icon ? h('span', { style: { marginRight: 6 } }, icon) : null, text);
    const quoted = (verb, label) => verb + ' “' + label + '”';

    return h('span', { ref: wrap, style: { position: 'relative', display: 'inline-block' } },
        h('style', null, hideCss(table, keys, hidden)),
        h(Button, {
            icon: props.icon,
            title: L.columns,
            'aria-haspopup': 'menu',
            'aria-expanded': open,
            onClick: () => setOpen((o) => !o),
        }, L.columns + (hiddenCount ? ' (' + hiddenCount + ' ' + L.hidden + ')' : '')),
        open ? h('div', {
            role: 'menu',
            style: S.panel({
                position: 'absolute', top: '100%', right: 0, marginTop: 2, zIndex: tokens.zIndex.overlay,
                minWidth: 180, maxHeight: 360, overflowY: 'auto', padding: 4,
                fontFamily: S.font, fontSize: S.fs.base, boxShadow: '2px 2px 4px rgba(0,0,0,0.25)',
            }),
        },
            named.map((c) => h('label', {
                key: c.key,
                style: { display: 'flex', alignItems: 'center', gap: 6, padding: '2px 4px', cursor: 'pointer', whiteSpace: 'nowrap' },
            },
                h('input', { type: 'checkbox', checked: hidden.indexOf(c.key) < 0, onChange: () => toggle(c.key) }),
                c.label,
            )),
            hiddenCount > 0 ? h('button', {
                type: 'button',
                onClick: () => save([]),
                style: {
                    display: 'block', width: '100%', marginTop: 4, padding: '2px 4px', textAlign: 'left',
                    background: 'none', border: 'none', borderTop: '1px solid ' + S.cssVar('menu-rule', '#c0c0c0'),
                    color: S.cssVar('menu-link', '#0645ad'), cursor: 'pointer', fontFamily: S.font, fontSize: S.fs.base,
                },
            }, L.showAll) : null,
        ) : null,
        ctx ? ReactDOM.createPortal(h('div', {
            ref: ctxMenu,
            role: 'menu',
            style: S.panel({
                position: 'fixed', left: ctx.x, top: ctx.y, zIndex: tokens.zIndex.overlay, padding: 2,
                minWidth: 160, boxShadow: '2px 2px 4px rgba(0,0,0,0.25)',
            }),
        },
            ctx.col.key
                ? ctxItem('hide', props.hideIcon, quoted(L.hide, ctx.col.label),
                    () => save(hidden.filter((x) => x !== ctx.col.key).concat(ctx.col.key)))
                : null,
            hiddenBeside(keys, hidden, ctx.index).map((j) => cols[j]).map((c) =>
                ctxItem('show:' + c.key, props.showIcon, quoted(L.show, c.label),
                    () => save(hidden.filter((x) => x !== c.key)))),
            hiddenCount > 0 ? ctxItem('all', props.showIcon, L.showAll, () => save([])) : null,
        ), document.body) : null,
    );
}

module.exports = ColumnsButton;
module.exports.ColumnsButton = ColumnsButton;
module.exports.hideCss = hideCss;
module.exports.hiddenBeside = hiddenBeside;
