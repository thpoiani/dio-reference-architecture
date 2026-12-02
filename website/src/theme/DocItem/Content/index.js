import React from 'react';
import Content from '@theme-original/DocItem/Content';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useLocation } from '@docusaurus/router';
import DioCourseCta from '@site/src/components/DioCourseCta';
import { getCoursesForRoute } from '@site/src/data/dioCourses';

// Injeta o CTA no fim do conteúdo de qualquer página de documentação.
// O mapa central decide quais páginas têm cursos relacionados; as demais ficam
// exatamente como estavam.
export default function DocItemContentWrapper(props) {
  const { siteConfig } = useDocusaurusContext();
  const { pathname } = useLocation();
  const courses = getCoursesForRoute(pathname, siteConfig.baseUrl);

  return (
    <>
      <Content {...props} />
      <DioCourseCta courses={courses} />
    </>
  );
}
