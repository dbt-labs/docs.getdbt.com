import React from 'react';
import clsx from 'clsx';
import BrowserOnly from '@docusaurus/BrowserOnly';
import {useCodeBlockContext} from '@docusaurus/theme-common/internal';
import CopyButton from '@theme/CodeBlock/Buttons/CopyButton';
import WordWrapButton from '@theme/CodeBlock/Buttons/WordWrapButton';
import ReportCodeButton from '../Content/ReportCodeButton';
import styles from './styles.module.css';

// dbt customization: adds the report incorrect code button
function ReportButton() {
  const {metadata} = useCodeBlockContext();
  const code = metadata.code.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  return <ReportCodeButton code={code} language={metadata.language} />;
}

export default function CodeBlockButtons({className}) {
  return (
    <BrowserOnly>
      {() => (
        <div className={clsx(className, styles.buttonGroup)}>
          <WordWrapButton />
          <CopyButton />
          <ReportButton />
        </div>
      )}
    </BrowserOnly>
  );
}
