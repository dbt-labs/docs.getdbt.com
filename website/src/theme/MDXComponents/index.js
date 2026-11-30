import React, { useContext } from 'react';
import Head from "@docusaurus/Head";
import MDXCode from '@theme/MDXComponents/Code';
import MDXPre from '@theme/MDXComponents/Pre';
import MDXDetails from '@theme/MDXComponents/Details';
import MDXHeading from '@theme/MDXComponents/Heading';
import MDXUl from '@theme/MDXComponents/Ul';
import MDXImg from '@theme/MDXComponents/Img';
import MDXA from '@theme/MDXComponents/A';
import Admonition from '@theme/Admonition';
import Mermaid from '@theme/Mermaid';

/* dbt Customizations:
 * Imports the following components below for export
 */
import SortableTable from '@site/src/components/sortableTable';
import FilterableTable from '@site/src/components/filterableTable';
import SimpleTable from '@site/src/components/simpleTable';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem'
import Changelog from '@site/src/components/changelog';
import CloudCore from '@site/src/components/cloudcore';
import WHCode from '@site/src/components/whcode';
import Collapsible from '@site/src/components/collapsible';
import FAQ from '@site/src/components/faqs';
import File from '@site/src/components/file';
import Lightbox from '@site/src/components/lightbox';
import LoomVideo from '@site/src/components/loom';
import Snippet from '@site/src/components/snippet';
import YoutubeVideo from '@site/src/components/youtube';
import WistiaVideo from '@site/src/components/wistia';
import VersionBlock from '@site/src/components/versionBlock';
import Term from '@site/src/components/term';
import Hero from '@site/src/components/hero'
import Card from '@site/src/components/card'
import Callout from '@site/src/components/callout'
import AgentPrompt from '@site/src/components/agentPrompt';
import PlatformCta from '@site/src/components/platformCta';
import LineageGraph from '@site/src/components/lineageGraph';
import BuildReplay from '@site/src/components/buildReplay';
import DataPreview from '@site/src/components/dataPreview';
import CatalogPreview from '@site/src/components/catalogPreview';
import BlogPostCard from '@site/src/components/blogPostCard';
import DocCarousel from '@site/src/components/docCarousel';
import PostCarousel from '@site/src/components/postCarousel';
import Icon from '@site/src/components/icon';
import Lifecycle from '@site/src/components/lifeCycle';
import ProductCard from '@site/src/components/productCard';
import DetailsToggle from '@site/src/components/detailsToggle';
import Expandable from '@site/src/components/expandable';
import Steps, { Step } from '@site/src/components/steps';
import ConfettiTrigger from '@site/src/components/confetti/';
import WizardPopcorn from '@site/src/components/wizardPopcorn/';
import DownloadCard from '@site/src/components/downloadCard';
import VersionCallout from '@site/src/components/versionCallout';
import IntroText from '@site/src/components/IntroText';
import Constant from '@site/src/components/constant';
import Availability from '@site/src/components/availability';
import AvailabilityContext from '@site/src/components/availabilityContext';
import AvailabilityMatrix from '@site/src/components/availabilityMatrix';
import ReleaseNotesFilter from '@site/src/components/releaseNotesFilter';

function H1WithAvailability(props) {
  const { availability, renderAfterH1 } = useContext(AvailabilityContext);

  return (
    <>
      <MDXHeading as="h1" {...props} />
      {renderAfterH1 && availability && (
        <Availability
          availability={availability}
        />
      )}
    </>
  );
}

const MDXComponents = {
  Head,
  code: MDXCode,
  a: MDXA,
  pre: MDXPre,
  details: MDXDetails, // For MD mode support, see https://github.com/facebook/docusaurus/issues/9092#issuecomment-1602902274
  Details: MDXDetails,
  ul: MDXUl,
  img: MDXImg,
  table: FilterableTable, // All tables automatically get filtering functionality
  h1: H1WithAvailability,
  h2: (props) => <MDXHeading as="h2" {...props} />,
  h3: (props) => <MDXHeading as="h3" {...props} />,
  h4: (props) => <MDXHeading as="h4" {...props} />,
  h5: (props) => <MDXHeading as="h5" {...props} />,
  h6: (props) => <MDXHeading as="h6" {...props} />,
  admonition: Admonition,
  mermaid: Mermaid,

  BlogPostCard: BlogPostCard,
  Callout: Callout,
  Card: Card,
  Changelog: Changelog,
  CloudCore: CloudCore,
  Collapsible: Collapsible,
  DocCarousel: DocCarousel,
  FAQ: FAQ,
  File: File,
  Hero: Hero,
  Lightbox: Lightbox,
  LoomVideo: LoomVideo,
  PostCarousel: PostCarousel,
  Tabs: Tabs,
  TabItem: TabItem,
  Snippet: Snippet,
  WistiaVideo: WistiaVideo,
  WHCode: WHCode,
  YoutubeVideo: YoutubeVideo,
  VersionBlock: VersionBlock,
  Term: Term,
  Icon: Icon,
  Lifecycle: Lifecycle,
  ProductCard: ProductCard,
  DetailsToggle: DetailsToggle,
  Expandable: Expandable,
  Steps: Steps,
  Step: Step,
  ConfettiTrigger: ConfettiTrigger,
  WizardPopcorn: WizardPopcorn,
  DownloadCard: DownloadCard,
  SortableTable: SortableTable,
  FilterableTable: FilterableTable,
  SimpleTable: SimpleTable,
  VersionCallout: VersionCallout,
  IntroText: IntroText,
  Constant: Constant,
  AvailabilityMatrix: AvailabilityMatrix,
  ReleaseNotesFilter: ReleaseNotesFilter,
  AgentPrompt: AgentPrompt,
  PlatformCta: PlatformCta,
  LineageGraph: LineageGraph,
  BuildReplay: BuildReplay,
  DataPreview: DataPreview,
  CatalogPreview: CatalogPreview,
};
export default MDXComponents;
