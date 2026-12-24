'use strict';

// A phone screen's one band: the flat accent title band carried over from the
// desktop window and Modal (Sapphire Frost), with erp's header dot matrix masked
// in from the right, a large title, an optional back button and a trailing slot.
// Sections below it are captions on cards (MobileCaption), not more title bars —
// a phone stacking three blue bands is what made the first mobile screens heavy.
//
// Pass it as MobileShell's `header`. `children` render under the title row, e.g.
// a SearchField that belongs to the screen rather than to one card.

const React = require('react');
const S = require('./styles');

const h = React.createElement;

const FONT = S.cssVar('mobile-font', S.font);
// Dots fade in over the right half, so the title never sits on them. Masked,
// not colour-faded, so it works on any band colour (same idea as Modal's).
const DOTS_MASK = 'linear-gradient(to right, transparent 40%, #000 80%)';

const CHEVRON = h('svg', {
    width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}, h('path', { d: 'M15 18l-6-6 6-6' }));

/**
 * @param {{
 *   title: React.ReactNode,
 *   subtitle?: React.ReactNode,   // small line above the title: a date, a code, a count
 *   onBack?: () => void,          // shows the back button
 *   backLabel?: string,           // its accessible name, default 'Back'
 *   backIcon?: React.ReactNode,   // default: a plain chevron
 *   right?: React.ReactNode,      // avatar, a HeaderButton, an icon button
 *   children?: React.ReactNode,   // under the title row, e.g. a SearchField
 *   style?: object,
 * }} props
 */
function MobileHeader(props) {
    return h('header', {
        style: Object.assign({
            // Sticky for iOS 26, not for scrolling: it tints the strip behind the
            // status bar from a fixed/sticky element at the top edge, else from
            // the light body, which fades a white bar over this band.
            position: 'sticky',
            top: 0,
            isolation: 'isolate',
            flexShrink: 0,
            background: S.cssVar('title-blue', S.cssVar('accent', '#1f4fd1')),
            color: S.cssVar('on-solid', '#ffffff'),
            fontFamily: FONT,
            // An installed app draws under the status bar (apple
            // black-translucent), so the band reaches up behind it.
            padding: 'calc(12px + env(safe-area-inset-top, 0px)) 16px 14px',
        }, props.style),
    },
    h('span', {
        'aria-hidden': true,
        style: {
            position: 'absolute', inset: 0, zIndex: -1, pointerEvents: 'none',
            background: S.cssVar('mobile-header-dots', 'none'),
            WebkitMaskImage: DOTS_MASK, maskImage: DOTS_MASK,
        },
    }),
    h('div', { style: { display: 'flex', alignItems: 'center', gap: 10, minHeight: 44 } },
        props.onBack ? h('button', {
            type: 'button',
            onClick: props.onBack,
            'aria-label': props.backLabel || 'Back',
            style: {
                width: 36, height: 44, marginLeft: -8, flexShrink: 0, padding: 0,
                display: 'grid', placeItems: 'center',
                border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer',
            },
        }, props.backIcon || CHEVRON) : null,
        h('div', { style: { flex: 1, minWidth: 0 } },
            props.subtitle ? h('div', { style: { fontSize: 12.5, opacity: 0.82, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, props.subtitle) : null,
            h('h1', {
                style: {
                    margin: 0, fontSize: 22, fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.2px',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                },
            }, props.title)),
        props.right ? h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 } }, props.right) : null),
    props.children ? h('div', { style: { marginTop: 12 } }, props.children) : null);
}

module.exports = MobileHeader;
module.exports.MobileHeader = MobileHeader;
