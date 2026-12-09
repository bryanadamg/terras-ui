'use client';
'use strict';

// Identifier typography — erp's CodeChip (xpTheme.tsx), the one way a document
// or item code is shown. Codes are UNBOXED: plain monospace text. A box around a
// code reads as a control, not as data, and makes a dense table look like a row
// of buttons. Weight, size and colour carry the tier instead:
//   tier 1 — the code that identifies THIS row (item code on the items table,
//            order no. on the orders table). Bold, full size.
//   tier 2 — a code pointing at ANOTHER record from inside the row (the item
//            code under an item name, the order a line belongs to). Regular,
//            muted, one step smaller.
// Status is never a code — use Chip. A code never gets a fill or a border: those
// are reserved for status families and controls.
// `link` is the one exception: a code that JUMPS somewhere else renders as a
// pale blue badge. The tint is the affordance — "this cell is a door", which an
// underline in a dense table does not say.
//
// A code is the one label a reader must have in full — "PR-2026-08-000…" is not
// a shorter code, it is no code. So a clipped one pops out whole on hover; an
// unclipped one floats a tooltip only if `title` says something the code doesn't.

const React = require('react');
const S = require('./styles');
const Tooltip = require('./Tooltip');

const h = React.createElement;
const FONT = S.cssVar('font-code', "'Courier New', Consolas, monospace");
const RADIUS = S.cssVar('radius-chip', '3px');

// erp xpTheme.tsx `saysSomethingNew`: a title earns a bubble only by adding
// something — compared loosely, and with a leading "Code: "-style qualifier
// taken off, since that names the kind of thing the chip already is.
const nodeText = (n) => {
    if (n == null || typeof n === 'boolean') return '';
    if (typeof n === 'string' || typeof n === 'number') return String(n);
    if (Array.isArray(n)) return n.map(nodeText).join('');
    if (React.isValidElement(n)) return nodeText(n.props && n.props.children);
    return '';
};
const QUALIFIER = /^[A-Za-z][A-Za-z ]{0,23}:\s*/;
const norm = (t) => String(t).replace(/\s+/g, ' ').trim().toLowerCase();
function saysSomethingNew(title, children) {
    if (!title) return false;
    const label = norm(nodeText(children));
    const t = norm(title);
    return t !== label && norm(t.replace(QUALIFIER, '')) !== label;
}

/**
 * @param {{
 *   code: React.ReactNode, tier?: 1|2, tone?: 'default'|'accent', link?: boolean,
 *   title?: string, style?: object, className?: string, onClick?: (e: any) => void,
 * }} props
 */
function CodeChip(props) {
    const code = props.code;
    const tier = props.tier || 1;
    const link = !!props.link;
    const title = props.title;
    const selfRef = React.useRef(null);
    const mode = React.useRef(null);
    const tip = title !== undefined ? title : (typeof code === 'string' ? code : undefined);

    const hover = Tooltip.useHoverAnchor({
        // Read after shouldOpen, so the popout keeps its quick dwell while a
        // title bubble waits as long as every other bubble.
        delay: function () { return mode.current === 'pop' ? Tooltip.POPOUT_DELAY : Tooltip.TIP_DELAY; },
        shouldOpen: function () {
            if (Tooltip.isClipped(selfRef.current)) { mode.current = 'pop'; return true; }
            // A title that only restates the code is not a tooltip.
            if (saysSomethingNew(title, code)) { mode.current = 'tip'; return true; }
            return false;
        },
    });

    const base = { fontFamily: FONT, whiteSpace: 'nowrap' };
    const box = Object.assign({}, base, link
        ? {
            fontSize: S.fs.sm,
            fontWeight: 'bold',
            color: S.cssVar('code-link-text', '#0058e6'),
            background: S.cssVar('code-link-bg', '#e8f0fe'),
            border: '1px solid ' + S.cssVar('code-link-border', '#b0c8f8'),
            borderRadius: RADIUS,
            padding: '0 5px',
            cursor: 'pointer',
            display: 'inline-block',
        }
        : tier === 2
            ? { fontSize: S.fs.xs, color: S.cssVar('code-ref-text', '#666666') }
            : {
                fontSize: S.fs.base,
                fontWeight: 'bold',
                color: props.tone === 'accent' ? S.cssVar('code-accent-text', '#000055') : S.cssVar('code-text', '#000000'),
            }, props.style);

    let layer = null;
    if (hover.rect) {
        layer = mode.current === 'pop'
            ? h(Tooltip.FloatingLayer, { rect: hover.rect, anchorEl: hover.anchorEl, placement: 'over', className: 'terras-chip-pop-anim' },
                h('span', {
                    style: Object.assign({}, box, {
                        margin: 0,
                        // Capped and wrapping: an exceptionally long code must not
                        // run the popout off the viewport edge.
                        maxWidth: 'min(480px, calc(var(--terras-app-vw, 100vw) * 90 / 100))',
                        whiteSpace: 'normal', wordBreak: 'break-word', overflow: 'visible', textOverflow: 'clip',
                    },
                    // A plain code has no fill of its own, so the popout supplies
                    // one or it reads as text printed over the row beneath.
                    link ? null : {
                        background: S.cssVar('code-pop-bg', '#ffffe1'),
                        border: '1px solid ' + S.cssVar('code-pop-border', '#000000'),
                        borderRadius: RADIUS,
                        padding: '0 5px',
                    },
                    { boxShadow: '0 2px 8px rgba(0,0,0,0.22)' }),
                }, code))
            : h(Tooltip.FloatingLayer, { rect: hover.rect, anchorEl: hover.anchorEl, className: 'terras-tip-anim' },
                h(Tooltip.TooltipSurface, null, tip));
    }

    return h(React.Fragment, null,
        h('span', Object.assign({
            ref: selfRef,
            className: props.className,
            // Its own popout/tooltip, so GlobalTooltip stays out of it.
            'data-no-tip': '',
            onClick: props.onClick,
            style: box,
        }, hover.handlers), code),
        layer,
    );
}

module.exports = CodeChip;
module.exports.CodeChip = CodeChip;
