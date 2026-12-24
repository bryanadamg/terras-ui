'use strict';

// Groups related fields in a form under a labelled bar. Mirrors terras-erp's
// FormSection: a soft-bordered box with an inset highlight and a SOLID blue
// header (not a gradient — erp moved off the left-to-right fade because a long
// title washed out to near-white by its right edge, so each box read as a
// different colour depending on how wide it was). Under classic the header is
// the accent and the edge a cool grey-blue (Sapphire Frost), the same flat
// sapphire as the sidebar's section bands.
//
// The middle tier of the radius scale: window 8 > section 6 > control 3. Never
// let an inner radius exceed the frame that clips it — a box nested in a rounder
// frame pinches the gap between the curves and reads as bulging out of it.

const React = require('react');
const S = require('./styles');
const FAMILIES = require('./Chip').FAMILIES;

// Classic declares its own cool edge; other themes keep the warm win-border-soft.
const EDGE = S.cssVar('form-section-border', S.cssVar('win-border-soft', '#c0bdb5'));

/**
 * @param {{ title: React.ReactNode, icon?: React.ReactNode, right?: React.ReactNode,
 *           tone?: 'gray'|'amber'|'blue'|'green'|'red',
 *           style?: object, bodyStyle?: object, children: React.ReactNode }} props
 *
 * `icon` is a node, not an icon-font class name — the package carries no icon
 * set, so the app passes whatever it already uses (`<i className="bi bi-gear"/>`,
 * an inline SVG, an emoji). It exists so the header's flex row is declared once
 * here instead of every call site rebuilding it inside `title` (erp needed a
 * separate `SectionTitle` component for exactly that, because its FormSection
 * took only a bare title).
 *
 * `tone` is erp's TintCard: a flat box with a tinted header in a status family's
 * colours, for sections nested in a list row, a dialog or a dashboard, where
 * solid bars stacked under the page's own chrome read too heavy. The colours are
 * painted here rather than by re-pointing `--terras-form-section-*` on the box
 * (what erp and sku did), because those would also reach a plain FormSection
 * nested inside and leave its white title on a pale header.
 */
function FormSection(props) {
    const tone = FAMILIES.indexOf(props.tone) === -1 ? null : props.tone;
    // The family's own border is a full-strength line; at 40% it edges a card.
    const edge = tone
        ? 'color-mix(in srgb, ' + S.cssVar('chip-' + tone + '-border') + ' 40%, ' + S.cssVar('win-well', '#ffffff') + ')'
        : EDGE;
    return React.createElement(
        'div',
        {
            style: Object.assign({
                border: '1px solid ' + edge,
                // The inset highlight shows as a white frame inside a tinted
                // header's corners, so a toned box is flat.
                boxShadow: tone ? 'none' : 'inset 1px 1px 0 ' + S.cssVar('win-border-light', '#ffffff') + ', 1px 1px 0 ' + edge,
                borderRadius: S.cssVar('radius-section', '6px'),
                // Must clip, or the square header bar pokes out of the corners.
                overflow: 'hidden',
                marginBottom: 10,
            }, props.style),
        },
        React.createElement(
            'div',
            {
                // A plain block, as in erp: a bare `title` (text, or erp's own
                // icon-plus-text fragments) lays out inline exactly as it does there.
                style: {
                    background: tone ? S.cssVar('chip-' + tone + '-bg') : S.cssVar('form-section-blue', '#3a6fc4'),
                    color: tone ? S.cssVar('chip-' + tone + '-text') : S.cssVar('on-solid', '#ffffff'),
                    fontFamily: S.font,
                    fontSize: S.fs.sm,
                    fontWeight: 'bold',
                    padding: '3px 8px',
                    letterSpacing: S.trackingCaps,
                    textTransform: 'uppercase',
                },
            },
            // With an icon or a `right`, the row inside is erp's SectionTitle.
            props.icon || props.right
                ? React.createElement(
                    'span',
                    { style: { display: 'flex', alignItems: 'center', width: '100%', gap: 6 } },
                    props.icon || null,
                    props.title,
                    // Normal weight / no letter-spacing: the header's uppercase
                    // tracking is for the label, and a button or count inheriting it
                    // reads as a second title competing with the first.
                    props.right
                        ? React.createElement(
                            'span',
                            { style: { marginLeft: 'auto', fontWeight: 'normal', textTransform: 'none', letterSpacing: 0 } },
                            props.right,
                        )
                        : null,
                )
                : props.title,
        ),
        React.createElement(
            'div',
            { style: Object.assign({ background: S.cssVar('win-well', '#ffffff'), padding: 10 }, props.bodyStyle) },
            props.children,
        ),
    );
}

module.exports = FormSection;
module.exports.FormSection = FormSection;
