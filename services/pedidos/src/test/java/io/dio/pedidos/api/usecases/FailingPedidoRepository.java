package io.dio.pedidos.api.usecases;

import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.PedidoRepository;
import java.util.Optional;

class FailingPedidoRepository implements PedidoRepository {

  @Override
  public void save(Pedido pedido) {
    throw new IllegalStateException("MySQL indisponível");
  }

  @Override
  public Optional<Pedido> findById(String id) {
    return Optional.empty();
  }
}
