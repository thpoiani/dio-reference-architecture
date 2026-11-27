package io.dio.pedidos.api.usecases;

import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.PedidoRepository;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class FakePedidoRepository implements PedidoRepository {

  private final Map<String, Pedido> pedidos = new HashMap<>();
  private final List<Pedido> salvos = new ArrayList<>();

  @Override
  public void save(Pedido pedido) {
    pedidos.put(pedido.id(), pedido);
    salvos.add(pedido);
  }

  @Override
  public java.util.Optional<Pedido> findById(String id) {
    return java.util.Optional.ofNullable(pedidos.get(id));
  }

  List<Pedido> salvos() {
    return List.copyOf(salvos);
  }
}
