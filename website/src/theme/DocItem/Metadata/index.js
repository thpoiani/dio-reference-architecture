import React from 'react';
import Head from '@docusaurus/Head';
import { PageMetadata } from '@docusaurus/theme-common';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useLocation } from '@docusaurus/router';
import { getCoursesForRoute } from '@site/src/data/dioCourses';
import {
  buildArticle,
  buildBreadcrumb,
  buildCourse,
  buildCourseItemList,
  stripBaseUrl,
} from '@site/src/seo/structuredData';

const DEFAULT_IMAGE = '/img/og-default.png';

// Mantém o metadata padrão do Docusaurus e acrescenta o que o preset não cobre:
// imagem social padrão, Open Graph/Twitter completos e dados estruturados.
export default function DocItemMetadata() {
  const { metadata, frontMatter, assets } = useDoc();
  const { siteConfig } = useDocusaurusContext();
  const { pathname } = useLocation();
  const image = assets.image ?? frontMatter.image ?? DEFAULT_IMAGE;
  const description = metadata.description ?? siteConfig.tagline;
  const route = stripBaseUrl(metadata.permalink, siteConfig.baseUrl);
  const isHome = route === '/';
  const delimiter = siteConfig.titleDelimiter ?? '|';
  const socialTitle = isHome
    ? siteConfig.title
    : `${metadata.title} ${delimiter} ${siteConfig.title}`;

  const structuredData = isHome
    ? [
        buildCourse({
          title: siteConfig.title,
          description,
          permalink: metadata.permalink,
          siteConfig,
        }),
        buildCourseItemList(getCoursesForRoute(pathname, siteConfig.baseUrl)),
      ]
    : [
        buildArticle({
          title: metadata.title,
          description,
          permalink: metadata.permalink,
          siteConfig,
          image,
        }),
        buildBreadcrumb({
          title: metadata.title,
          permalink: metadata.permalink,
          siteConfig,
        }),
      ];

  return (
    <>
      <PageMetadata
        title={metadata.title}
        description={description}
        keywords={frontMatter.keywords}
        image={image}
      />
      <Head>
        <meta property="og:type" content={isHome ? 'website' : 'article'} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={socialTitle} />
        <meta name="twitter:description" content={description} />
        {structuredData.filter(Boolean).map((item, index) => (
          <script key={`${item['@type']}-${index}`} type="application/ld+json">
            {JSON.stringify(item)}
          </script>
        ))}
      </Head>
    </>
  );
}
