'use strict';

// A key figure on a small card — what a rep or a floor worker wants to know
// before reading any list (credit left, visits done, overdue count). StatGrid
// lays them out in equal columns. Same card as MobileList, so they sit together.

const React = require('react');
const S = require('./styles');

const h = React.createElement;

/**
 * @param {{
 *   value: React.ReactNode,
 *   unit?: React.ReactNode,      // smaller and grey after the value: "jt", "/4", "d"
 *   label: React.ReactNode,
 *   family?: 'gray'|'amber'|'blue'|'green'|'red',  // tints the value (Chip's text colour)
 *   style?: object,
 * }} props
 */
function StatTile(props) {
    return h('div', {
        style: Object.assign({
            minWidth: 0,
            display: 'flex', flexDirection: 'column', gap: 2,
            padding: '10px 12px',
            background: S.cssVar('mobile-card-bg', '#ffffff'),
            border: '1px solid ' + S.cssVar('mobile-card-border', S.cssVar('form-section-border', '#d3dae8')),
            borderRadius: S.cssVar('radius', '8px'),
            fontFamily: S.cssVar('mobile-font', S.font),
        }, props.style),
    },
    h('b', {
        style: {
            fontSize: 20, fontWeight: 700, letterSpacing: '-0.3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            color: props.family ? S.cssVar('chip-' + props.family + '-text') : S.cssVar('mobile-text', S.cssVar('win-text', '#0f1c3f')),
        },
    }, props.value,
    props.unit ? h('small', { style: { fontSize: 13, fontWeight: 600, color: S.cssVar('mobile-text-3', '#6b7486') } }, props.unit) : null),
    h('span', { style: { fontSize: 12, color: S.cssVar('mobile-text-3', '#6b7486') } }, props.label));
}

/** @param {{ columns?: number, style?: object, children: React.ReactNode }} props — default 3 columns. */
function StatGrid(props) {
    return h('div', {
        style: Object.assign({
            display: 'grid',
            gridTemplateColumns: 'repeat(' + (props.columns || 3) + ', minmax(0, 1fr))',
            gap: 8,
        }, props.style),
    }, props.children);
}

module.exports = StatTile;
module.exports.StatTile = StatTile;
module.exports.StatGrid = StatGrid;
