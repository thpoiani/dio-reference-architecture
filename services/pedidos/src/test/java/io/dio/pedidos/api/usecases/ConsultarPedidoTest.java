package io.dio.pedidos.api.usecases;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import io.dio.pedidos.api.dtos.inputs.ConsultarPedidoInput;
import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import io.dio.pedidos.domain.Pedido;
import org.junit.jupiter.api.Test;

class ConsultarPedidoTest {

  @Test
  void consultaEstadoAtualDoCicloDeVida() {
    var repositorio = new FakePedidoRepository();
    repositorio.save(
        Pedido.criar("ped-01", "prod-01")
            .transitionTo(io.dio.pedidos.domain.EstadoPedido.VALIDATED));
    var consultarPedido = new ConsultarPedido(repositorio);

    PedidoOutput output = consultarPedido.execute(new ConsultarPedidoInput("ped-01"));

    assertEquals("ped-01", output.id());
    assertEquals("prod-01", output.produtoId());
    assertEquals(io.dio.pedidos.domain.EstadoPedido.VALIDATED, output.estado());
  }

  @Test
  void pedidoInexistenteNaoPodeSerConsultado() {
    var consultarPedido = new ConsultarPedido(new FakePedidoRepository());

    assertThrows(
        PedidoNaoEncontrado.class,
        () -> consultarPedido.execute(new ConsultarPedidoInput("ped-ausente")));
  }
}
