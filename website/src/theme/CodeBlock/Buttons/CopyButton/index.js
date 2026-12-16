import React from 'react';
import OriginalCopyButton from '@theme-original/CodeBlock/Buttons/CopyButton';
import {
  CodeBlockContextProvider,
  useCodeBlockContext,
} from '@docusaurus/theme-common/internal';

// dbt customization: copy code without markdown link syntax
export default function CopyButton(props) {
  const context = useCodeBlockContext();
  const code = context.metadata.code.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  return (
    <CodeBlockContextProvider
      metadata={{...context.metadata, code}}
      wordWrap={context.wordWrap}>
      <OriginalCopyButton {...props} />
    </CodeBlockContextProvider>
  );
}
