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
const SINGLE_TENANT_2025_DOC_ID = 'docs/dbt-versions/2025-single-tenant-release-notes';

// Both single-tenant pages are unlisted. Docusaurus hides an unlisted child
// unless that child is the current page, which also hides the nest. When the
// weekly page is open, show the 2025 child so the nest is visible to someone
// who already has the weekly link.
function showSingleTenantArchiveOnWeeklyPage(item, activePath) {
  if (item.type !== 'category' || !activePath) {
    return item;
  }
  const path = activePath.split('?')[0].replace(/\/$/, '');
  if (path !== WEEKLY_SINGLE_TENANT_PATH) {
    return item;
  }
  return {
    ...item,
    items: item.items.map((child) =>
      child.type === 'link' && child.docId === SINGLE_TENANT_2025_DOC_ID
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
