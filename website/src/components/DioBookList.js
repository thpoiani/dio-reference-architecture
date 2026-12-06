import React from 'react';
import styles from './DioBookList.module.css';

function BookCard({ book }) {
  return (
    <div className={styles.card}>
      <a
        className={styles.coverLink}
        href={book.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${book.title} no O'Reilly (abre em nova aba)`}
      >
        <img
          className={styles.cover}
          src={book.cover}
          alt={`Capa de ${book.title}`}
          width="120"
          height="180"
          loading="lazy"
        />
      </a>
      <div className={styles.body}>
        <p className={styles.kicker}>Leitura recomendada</p>
        <h3 className={styles.title}>
          <a href={book.href} target="_blank" rel="noopener noreferrer">
            {book.title}
          </a>
        </h3>
        <p className={styles.meta}>
          {book.authors} · {book.publisher} · {book.year}
        </p>
        <p className={styles.description}>{book.description}</p>
        <a
          className={styles.action}
          href={book.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver no O&apos;Reilly <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  );
}

export default function DioBookList({ books }) {
  if (!books || books.length === 0) {
    return null;
  }

  return (
    <div className={styles.grid}>
      {books.map((book) => (
        <BookCard key={book.href} book={book} />
      ))}
    </div>
  );
}
