'use strict';

// Phone lists: a white card on the cool ground (the Sapphire Frost page card's
// edge, radius and lift) holding 64px rows — the whole row is the tap target,
// with an optional leading avatar, a title and a meta line, a trailing slot and a
// chevron when it navigates. `MobileCaption` heads a card the way `DetailSection`
// captions a desktop detail pane, so a screen has one band (MobileHeader), not
// one per section. `Initials` is the round avatar a row usually leads with.
//
// Row rules and the press tint live in chrome.css (`.terras-mrow`): an inline
// style can't say "every row but the first" or `:active`.

const React = require('react');
const S = require('./styles');

const h = React.createElement;

const FONT = S.cssVar('mobile-font', S.font);
const TEXT = S.cssVar('mobile-text', S.cssVar('win-text', '#0f1c3f'));
const TEXT3 = S.cssVar('mobile-text-3', S.cssVar('win-text-3', '#6b7486'));

const CHEVRON = h('svg', {
    width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}, h('path', { d: 'M9 18l6-6-6-6' }));

/** @param {{ style?: object, children: React.ReactNode }} props */
function MobileList(props) {
    return h('div', {
        style: Object.assign({
            background: S.cssVar('mobile-card-bg', '#ffffff'),
            border: '1px solid ' + S.cssVar('mobile-card-border', S.cssVar('form-section-border', '#d3dae8')),
            borderRadius: S.cssVar('radius', '8px'),
            boxShadow: S.cssVar('mobile-card-shadow', '0 1px 3px rgba(15, 28, 63, 0.06)'),
            overflow: 'hidden',
            fontFamily: FONT,
            color: TEXT,
        }, props.style),
    }, props.children);
}

/**
 * @param {{
 *   title: React.ReactNode,
 *   meta?: React.ReactNode,       // the grey line under the title
 *   lead?: React.ReactNode,       // e.g. <Initials>
 *   trail?: React.ReactNode,      // e.g. a Chip, a price
 *   onClick?: () => void,         // renders a <button>
 *   href?: string,                // renders an <a> (wins over onClick for the element)
 *   chevron?: boolean,            // default: true when the row navigates
 *   style?: object,
 * }} props — other props (aria-*, data-*, onMouseEnter) go to the row element.
 */
function MobileRow(props) {
    const rest = Object.assign({}, props);
    ['title', 'meta', 'lead', 'trail', 'chevron', 'style', 'children'].forEach((k) => { delete rest[k]; });
    const acts = !!(props.href || props.onClick);
    const chevron = props.chevron === undefined ? acts : props.chevron;
    const tag = props.href ? 'a' : props.onClick ? 'button' : 'div';

    return h(tag, Object.assign(rest, {
        type: tag === 'button' ? 'button' : undefined,
        className: 'terras-mrow' + (acts ? ' terras-mrow-act' : ''),
        style: Object.assign({
            display: 'flex', alignItems: 'center', gap: 12,
            width: '100%', minHeight: 64, boxSizing: 'border-box',
            padding: '10px 12px 10px 14px',
            border: 'none', background: 'transparent', textAlign: 'left',
            color: 'inherit', textDecoration: 'none', font: 'inherit',
            cursor: acts ? 'pointer' : 'default',
        }, props.style),
    }),
    props.lead || null,
    h('span', { style: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 } },
        h('span', { style: { fontSize: 15.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, props.title),
        props.meta ? h('span', { style: { fontSize: 13, color: TEXT3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, props.meta) : null),
    props.trail ? h('span', { style: { flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 } }, props.trail) : null,
    chevron ? h('span', { style: { flexShrink: 0, display: 'flex', color: S.cssVar('mobile-card-border', '#b3bccc') } }, CHEVRON) : null);
}

/** Caps caption over a card. @param {{ children: React.ReactNode, right?: React.ReactNode, style?: object }} props */
function MobileCaption(props) {
    return h('div', {
        style: Object.assign({
            display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8,
            margin: '18px 4px 8px',
            fontFamily: FONT, fontSize: 12, fontWeight: 700,
            letterSpacing: '0.6px', textTransform: 'uppercase',
            color: S.cssVar('detail-caption', '#33475b'),
        }, props.style),
    },
    h('span', null, props.children),
    props.right ? h('span', { style: { textTransform: 'none', letterSpacing: 0, fontWeight: 600, fontSize: 13 } }, props.right) : null);
}

const initialsOf = (name) => String(name || '').trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0)).join('').toUpperCase();

/**
 * Round avatar. `family` tints it in a status family (Chip's colours); without
 * one it is the sidebar's quiet blue-grey.
 * @param {{ name?: string, children?: React.ReactNode,
 *           family?: 'gray'|'amber'|'blue'|'green'|'red', size?: number, style?: object }} props
 *   `children` wins over `name` — pass your own letters when a name has a prefix
 *   (an "UD"/"PT" company form) that shouldn't count.
 */
function Initials(props) {
    const f = props.family;
    const size = props.size || 38;
    return h('span', {
        'aria-hidden': true,
        style: Object.assign({
            width: size, height: size, borderRadius: '50%', flexShrink: 0,
            display: 'grid', placeItems: 'center',
            fontFamily: FONT, fontSize: Math.round(size * 0.34), fontWeight: 700,
            background: f ? S.cssVar('chip-' + f + '-bg') : S.cssVar('sidebar-sub-bg-deep', '#e4e9f3'),
            color: f ? S.cssVar('chip-' + f + '-text') : S.cssVar('sidebar-active-color', '#10276b'),
        }, props.style),
    }, props.children || initialsOf(props.name));
}

module.exports = MobileList;
module.exports.MobileList = MobileList;
module.exports.MobileRow = MobileRow;
module.exports.MobileCaption = MobileCaption;
module.exports.Initials = Initials;
