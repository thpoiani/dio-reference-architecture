package io.dio.pedidos.api.usecases;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import io.dio.pedidos.api.dtos.inputs.CriarPedidoInput;
import io.dio.pedidos.api.dtos.outputs.PedidoOutput;
import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.FatoPedido;
import java.util.List;
import org.junit.jupiter.api.Test;

class CriarPedidoTest {

  @Test
  void criaPedidoComEstadoInicialCriado() {
    var repositorio = new FakePedidoRepository();
    var publicador = new FakePublicadorEventos();
    var criarPedido = new CriarPedido(repositorio, () -> "ped-01", publicador);

    PedidoOutput output = criarPedido.execute(new CriarPedidoInput("prod-01"));

    assertEquals("ped-01", output.id());
    assertEquals("prod-01", output.produtoId());
    assertEquals(EstadoPedido.CREATED, output.estado());
    assertEquals(1, repositorio.salvos().size());
    assertEquals(List.of("prod-01"), repositorio.salvos().stream().map(p -> p.referencia()).toList());
    assertEquals(0, repositorio.consultas());
  }

  @Test
  void publicaPedidoCriadoDepoisDePersistir() {
    var repositorio = new FakePedidoRepository();
    var publicador = new FakePublicadorEventos();
    var criarPedido = new CriarPedido(repositorio, () -> "ped-01", publicador);

    criarPedido.execute(new CriarPedidoInput("prod-01"));

    assertEquals(1, publicador.eventos().size());
    var evento = publicador.eventos().get(0);
    assertEquals(FatoPedido.PEDIDO_CRIADO, evento.fato());
    assertEquals("ped-01", evento.pedidoId());
    assertEquals("prod-01", evento.produtoId());
    assertEquals(EstadoPedido.CREATED, evento.estado());
    assertEquals(0, repositorio.consultas());
  }

  @Test
  void falhaNaPersistenciaNaoPublicaEvento() {
    var publicador = new FakePublicadorEventos();
    var criarPedido = new CriarPedido(new FailingPedidoRepository(), () -> "ped-01", publicador);

    assertThrows(
        IllegalStateException.class, () -> criarPedido.execute(new CriarPedidoInput("prod-01")));
    assertEquals(0, publicador.eventos().size());
  }

  @Test
  void falhaNaPublicacaoMantemPedidoPersistidoESinalizaIndisponibilidade() {
    var repositorio = new FakePedidoRepository();
    var publicador = new FakePublicadorEventos();
    publicador.falhar();
    var criarPedido = new CriarPedido(repositorio, () -> "ped-01", publicador);

    var ex =
        assertThrows(
            PublicacaoIndisponivel.class,
            () -> criarPedido.execute(new CriarPedidoInput("prod-01")));
    assertNotNull(ex.getCause());
    assertEquals(EstadoPedido.CREATED, ex.estado());
    assertEquals(1, repositorio.salvos().size());
    assertEquals(EstadoPedido.CREATED, repositorio.salvos().get(0).estado());
  }
}
