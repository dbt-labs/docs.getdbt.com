import React from 'react';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import Lightbox from '@site/src/components/lightbox';
import gated from './gate';
import EnvSwitchBase from './EnvSwitch';
import LineageExplorerBase from './LineageExplorer';
import WizardBuildBase from './WizardBuild';

export const EnvSwitch = gated(EnvSwitchBase);
export const LineageExplorer = gated(LineageExplorerBase);
export const WizardBuild = gated(WizardBuildBase);

// Platform quickstarts get the interactive lineage graph. Other guides that
// share the snippet keep the static DAG image.
export function RefLineage() {
  let enabled = false;
  try {
    enabled = Boolean(useDoc().frontMatter.quickstart_interactive);
  } catch (e) {
    enabled = false;
  }
  return enabled ? <LineageExplorerBase graph="starter" /> : <Lightbox src="/img/dbt-dag.png" title="The DAG we want for our dbt project" />;
}
