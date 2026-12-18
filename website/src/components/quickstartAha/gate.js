import React from 'react';
import { useDoc } from '@docusaurus/plugin-content-docs/client';

// Quickstart widgets only render in guides that opt in with
// `quickstart_interactive: true` in their frontmatter (dbt platform guides).
// Guides for dbt Core or a local setup skip them, even though they share snippets.
export default function gated(Component) {
  function Gated(props) {
    let enabled = false;
    try {
      enabled = Boolean(useDoc().frontMatter.quickstart_interactive);
    } catch (e) {
      enabled = false;
    }
    return enabled ? <Component {...props} /> : null;
  }
  Gated.displayName = `Gated(${Component.displayName || Component.name})`;
  return Gated;
}
