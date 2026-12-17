/* eslint-disable */

// This component renders two unrelated token families as pills:
//   - plan tokens (developer, self_service, managed, managed_plus) signal which
//     dbt platform plan a feature requires.
//   - status tokens (new, beta, preview, ga, private_beta, private_preview, eol, deprecated, retired) signal
//     feature maturity/lifecycle stage.
//   - community_maintained marks a community-maintained v2 adapter. Those adapters
//     don't move through lifecycle stages, so this token takes the place of one.
// These are intentionally styled differently (see styles.module.css: .lifecycle vs
// .planPill) so a plan requirement is never visually confused with a lifecycle status.
// Don't reuse status colors/shapes for plan tokens or vice versa.

import React from 'react';
import styles from './styles.module.css';
import { STATUS_URLS, MANAGED_PLUS,MANAGED, SELF_SERVICE, DEVELOPER } from './lifecycle-urls.js';

// mapping of variable names to their values (both uppercase and lowercase)
const PLAN_VARIABLES = {
  // Uppercase
  'MANAGED_PLUS': MANAGED_PLUS,
  'MANAGED': MANAGED,
  'SELF_SERVICE': SELF_SERVICE,
  'DEVELOPER': DEVELOPER,
  // Lowercase
  'managed_plus': MANAGED_PLUS,
  'managed': MANAGED,
  'self_service': SELF_SERVICE,
  'developer': DEVELOPER,
};

// Resolved plan values (as opposed to lifecycle-status values) — used to pick the
// plan-pill style instead of the status-pill style.
const PLAN_TOKENS = new Set([MANAGED_PLUS, MANAGED, SELF_SERVICE, DEVELOPER]);

const statusColors = {
  [MANAGED_PLUS]: '#E5E7EB',
  [MANAGED]: '#E5E7EB',
  [SELF_SERVICE]: '#E5E7EB',
  [DEVELOPER]: '#E5E7EB',
  new: '#bab2ff',
  beta: '#bab2ff',
  private_beta: '#bab2ff',
  ga: '#ff9e5f',
  preview: '#FE6703',
  public_preview: '#FE6703',
  private_preview: '#FE6703',
  eol: '#99A1AF',
  deprecated: '#99A1AF',
  retired: '#99A1AF',
  community_maintained: '#A7F3D0',
  // new_constant: '#99A1AF', use this gray color if you want a new color.
};

const fontColors = {
  [MANAGED_PLUS]: "#030711",
  [MANAGED]: "#030711",
  [SELF_SERVICE]: "#030711",
  [DEVELOPER]: "#030711",
  preview: "#030711",
  public_preview: "#030711",
  ga: "#030711",
  new: "#030711",
  beta: "#030711",
  private: "#030711",
  private_beta: "#030711",
  private_preview: "#030711",
  eol: "#030711",
  deprecated: "#030711",
  retired: "#030711",
  community_maintained: "#030711",
};

// Display names for status values
const statusDisplayNames = {
  [MANAGED_PLUS]: MANAGED_PLUS,
  [MANAGED]: MANAGED,
  [SELF_SERVICE]: SELF_SERVICE,
  [DEVELOPER]: DEVELOPER,
  new: 'New',
  beta: 'Beta',
  private_beta: 'Private beta',
  ga: 'Generally available (GA)',
  preview: 'Public preview',
  public_preview: 'Public preview',
  private_preview: 'Private preview',
  eol: 'No longer sold',
  deprecated: 'Deprecated',
  retired: 'Retired',
  community_maintained: 'Community-maintained',
};

// URL mapping for predefined lifecycle statuses. urls defined in ../lifeCycle/lifecycle-urls.js file so we can update them in one place
const statusUrls = STATUS_URLS;

export default function Lifecycle(props) {
  if (!props.status || typeof props.status !== 'string') {
    return null;
  }

  const sizePercent = props.size !== undefined ? parseFloat(props.size) / 100 : 0.82;

  const statuses = props.status.split(',').map(s => {
    const trimmedStatus = s.trim();
    return PLAN_VARIABLES[trimmedStatus] || trimmedStatus;
  });

  return (
    <>
      {statuses.map((status, index) => {
        const isKnownStatus = Object.prototype.hasOwnProperty.call(statusColors, status);
        const url = isKnownStatus ? statusUrls[status] || props.customUrl || null : null;
        const isPlanToken = PLAN_TOKENS.has(status);
        const pillClass = isPlanToken ? styles.planPill : styles.lifecycle;
        const pillModifier = isPlanToken ? 'plan-pill' : 'lifecycle';

        const style = {
          backgroundColor: props.backgroundColor || statusColors[status] || '#d3d3d3', // Default gray for unknown status
          color: fontColors[status] || '#000', // Default black for unknown status
          cursor: url ? 'pointer' : 'default', // Non-clickable for unknown status
          transition: 'background-color 0.2s ease, transform 0.2s ease, text-decoration 0.2s ease',
          textDecoration: 'none', // No underline
          fontSize: `${sizePercent}rem`,
        };

        // Get display name or fallback to status
        const displayName = statusDisplayNames[status] || status;

        // Render a clickable pill for known statuses with a URL
        if (url) {
          return (
            <a
              key={index}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${pillClass} ${pillModifier}`}
              style={style}
              title={`Go to ${url}`} // optional tooltip for better UX
            >
              {displayName}
            </a>
          );
        }

        // Render a static pill for unknown or unlinked statuses
        return (
          <span
            key={index}
            className={`${pillClass} ${pillModifier}`}
            style={style}
          >
            {displayName}
          </span>
        );
      })}
    </>
  );
}

// Rendered inline, so VersionBlock never boxes it as block content.
Lifecycle.isInline = true
