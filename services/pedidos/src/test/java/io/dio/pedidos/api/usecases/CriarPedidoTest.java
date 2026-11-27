package io.dio.pedidos.api.usecases;

import static org.junit.jupiter.api.Assertions.assertEquals;

import io.dio.pedidos.api.dtos.inputs.CriarPedidoInput;
import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import java.util.List;
import org.junit.jupiter.api.Test;

class CriarPedidoTest {

  @Test
  void criaPedidoComEstadoInicialCriado() {
    var repositorio = new FakePedidoRepository();
    var criarPedido = new CriarPedido(repositorio, () -> "ped-01");

    PedidoOutput output = criarPedido.execute(new CriarPedidoInput("prod-01"));

    assertEquals("ped-01", output.id());
    assertEquals("prod-01", output.produtoId());
    assertEquals(io.dio.pedidos.domain.EstadoPedido.CREATED, output.estado());
    assertEquals(1, repositorio.salvos().size());
    assertEquals(List.of("prod-01"), repositorio.salvos().stream().map(p -> p.referencia()).toList());
  }
}
