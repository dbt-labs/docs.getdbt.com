import React from 'react';
import OriginalLine from '@theme-original/CodeBlock/Line';
import squashLinks from '../Content/inline-link';

// dbt customization: render markdown links inside code blocks
export default function Line(props) {
  return <OriginalLine {...props} line={squashLinks(props.line)} />;
}
