import React from 'react';
import clsx from 'clsx';
import styles from './DioCourseCta.module.css';

function ExternalLink({ course }) {
  return (
    <li className={styles.item}>
      <a
        className={styles.card}
        href={course.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${course.title} na DIO (abre em nova aba)`}
      >
        <span className={styles.kind}>{course.kind}</span>
        <span className={styles.title}>{course.title}</span>
        <span className={styles.description}>{course.description}</span>
        <span className={styles.action} aria-hidden="true">
          Abrir na DIO <span className={styles.arrow}>→</span>
        </span>
      </a>
    </li>
  );
}

export default function DioCourseCta({ courses, className }) {
  if (!courses || courses.length === 0) {
    return null;
  }

  return (
    <aside
      className={clsx(styles.cta, className)}
      aria-labelledby="dio-course-cta-title"
      data-dio-course-cta="true"
    >
      <p className={styles.kicker}>Continue na DIO</p>
      <h2 className={styles.heading} id="dio-course-cta-title">
        Cursos da DIO relacionados
      </h2>
      <p className={styles.intro}>
        Esta página faz parte de uma série gratuita. Se quiser continuar estudando,
        estes conteúdos da plataforma DIO aprofundam o mesmo tema.
      </p>
      <ul className={styles.list}>
        {courses.map((course) => (
          <ExternalLink key={course.href} course={course} />
        ))}
      </ul>
      <p className={styles.note}>
        Links externos para a plataforma DIO. O conteúdo dos cursos é de
        responsabilidade da DIO.
      </p>
    </aside>
  );
}
