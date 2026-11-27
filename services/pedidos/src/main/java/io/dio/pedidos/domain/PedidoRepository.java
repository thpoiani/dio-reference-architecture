package io.dio.pedidos.domain;

import java.util.Optional;

public interface PedidoRepository {
  void save(Pedido pedido);

  Optional<Pedido> findById(String id);
}
