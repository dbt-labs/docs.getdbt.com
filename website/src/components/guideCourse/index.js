import React from 'react';
import Card from '@site/src/components/card';
import styles from './styles.module.css';

// Body of the closing "Learn more" step on guide pages.
// Pair it with a "## Learn more {#learn-more-courses}" heading, which names the
// step in the guide sidebar and is visually hidden on the page.
function GuideCourse({ title, path, body, type = 'Course' }) {
  return (
    <div className={styles.guideCourse}>
      <p className={styles.lead}>Get hands on with learn.getdbt.com</p>
      <div className={styles.card}>
        <Card
          headingLevel={3}
          externalIcon
          tag={type}
          title={title}
          body={body}
          link={`https://learn.getdbt.com/${path}`}
          icon="pencil-paper"
        />
      </div>
    </div>
  );
}

export default GuideCourse;
