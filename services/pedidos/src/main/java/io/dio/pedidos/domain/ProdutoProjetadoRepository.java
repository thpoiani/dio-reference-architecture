package io.dio.pedidos.domain;

import java.util.Optional;

public interface ProdutoProjetadoRepository {

  Optional<ProdutoProjetado> buscar(String produtoId);

  void salvar(ProdutoProjetado produto);
}
