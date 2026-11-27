import React from 'react';
import Link from '@docusaurus/Link';
import DioLogo from '@site/src/components/DioLogo';

// Substitui o logo padrão para usar o wordmark oficial em currentColor,
// que herda a cor do tema sem depender de <img> nem de filtro CSS.
export default function NavbarLogo() {
  return (
    <Link to="/" className="navbar__brand" aria-label="DIO — abertura">
      <DioLogo />
      <strong className="navbar__title text--truncate">
        Plataforma de Referência
      </strong>
    </Link>
  );
}
