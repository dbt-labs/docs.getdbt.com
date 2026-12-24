import React, { useContext } from 'react';
import DocSidebarItemCategory from '@theme/DocSidebarItem/Category';
import DocSidebarItemLink from '@theme/DocSidebarItem/Link';
import DocSidebarItemHtml from '@theme/DocSidebarItem/Html';

/* dbt Customizations:
 * Import version context and utils
 * Get versionedPages from website/dbt-versions.js
 * Get version from context
 * Hide sidebar item if not available for current version
*/
import {usePluginData} from '@docusaurus/useGlobalData';
import VersionContext from '../../stores/VersionContext'
import pageVersionCheck from '../../utils/page-version-check';
import categoryVersionCheck from '../../utils/category-version-check';

const WEEKLY_SINGLE_TENANT_PATH = '/docs/dbt-versions/dbt-platform-release-notes-gen';
const WEEKLY_SINGLE_TENANT_DOC_ID = 'docs/dbt-versions/dbt-platform-release-notes-gen';
const SINGLE_TENANT_YEAR_PATH_RE =
  /^\/docs\/dbt-versions\/\d{4}-single-tenant-release-notes$/;
const SINGLE_TENANT_YEAR_DOC_ID_RE =
  /^docs\/dbt-versions\/\d{4}-single-tenant-release-notes$/;

function isSingleTenantNotesPath(path) {
  return (
    path === WEEKLY_SINGLE_TENANT_PATH || SINGLE_TENANT_YEAR_PATH_RE.test(path)
  );
}

function isSingleTenantNotesDocId(docId) {
  return (
    docId === WEEKLY_SINGLE_TENANT_DOC_ID ||
    SINGLE_TENANT_YEAR_DOC_ID_RE.test(docId)
  );
}

function isWeeklySingleTenantCategory(item) {
  return (
    item.type === 'category' &&
    Array.isArray(item.items) &&
    item.items.some(
      (child) => child.type === 'link' && isSingleTenantNotesDocId(child.docId),
    )
  );
}

// The live weekly page and the year pages are unlisted. Docusaurus hides an
// unlisted child unless that child is the current page, and it also drops the
// weekly category href so the folder label is not clickable. When any
// single-tenant notes page is open, keep the nest items visible and restore
// the weekly link so the folder label opens the current weekly notes.
function showSingleTenantArchiveOnWeeklyPage(item, activePath) {
  if (!isWeeklySingleTenantCategory(item) || !activePath) {
    return item;
  }
  const path = activePath.split('?')[0].replace(/\/$/, '');
  if (!isSingleTenantNotesPath(path)) {
    return item;
  }
  return {
    ...item,
    href: item.href || WEEKLY_SINGLE_TENANT_PATH,
    linkUnlisted: false,
    items: item.items.map((child) =>
      child.type === 'link' && isSingleTenantNotesDocId(child.docId)
        ? {...child, unlisted: false}
        : child,
    ),
  };
}

export default function DocSidebarItem({item, ...props}) {

  // dbt Custom
  const { versionedPages, versionedCategories } = usePluginData('docusaurus-build-global-data-plugin');
  const { version, product } = useContext(VersionContext)

  // Hide versionedPages if they do not match the current version or product
  if(versionedPages) {
    const { pageAvailable } = pageVersionCheck(version, versionedPages, item.docId, product)
    if(!pageAvailable)
      return null
  }

  // Hide versionedCategories if they do not match the current version or product
  if(versionedCategories && item.type === 'category') {
    const { categoryAvailable } = categoryVersionCheck(version, versionedCategories, item.label, product)
    if(!categoryAvailable)
      return null
  }

  const sidebarItem = showSingleTenantArchiveOnWeeklyPage(item, props.activePath);

  switch (sidebarItem.type) {
    case 'category':
      return <DocSidebarItemCategory item={sidebarItem} {...props} />;
    case 'html':
      return <DocSidebarItemHtml item={sidebarItem} {...props} />;
    case 'link':
    default:
      return <DocSidebarItemLink item={sidebarItem} {...props} />;
  }
}
