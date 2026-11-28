package io.dio.pedidos.api.usecases;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import io.dio.pedidos.api.dtos.inputs.ValidarPedidoInput;
import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.ResultadoValidacao;
import org.junit.jupiter.api.Test;

class ValidarPedidoTest {

  @Test
  void referenciaAceitaLevaPedidoParaValidado() {
    var repositorio = new FakePedidoRepository();
    repositorio.save(Pedido.criar("ped-01", "prod-01"));
    var notificador = new FakeNotificadorEstadoPedido();
    var validar =
        new ValidarPedido(
            repositorio,
            new FakeReferenciaValidator(ResultadoValidacao.ACCEPTED),
            notificador);

    var output = validar.execute(new ValidarPedidoInput("ped-01"));

    assertEquals(EstadoPedido.VALIDATED, output.estado());
    assertEquals(EstadoPedido.VALIDATED, repositorio.findById("ped-01").orElseThrow().estado());
    assertEquals(1, notificador.notificados().size());
  }

  @Test
  void referenciaRecusadaCancelaPedido() {
    var repositorio = new FakePedidoRepository();
    repositorio.save(Pedido.criar("ped-01", "prod-03"));
    var validar =
        new ValidarPedido(
            repositorio,
            new FakeReferenciaValidator(ResultadoValidacao.REJECTED),
            new FakeNotificadorEstadoPedido());

    var output = validar.execute(new ValidarPedidoInput("ped-01"));

    assertEquals(EstadoPedido.CANCELLED, output.estado());
  }

  @Test
  void referenciaAusenteCancelaPedido() {
    var repositorio = new FakePedidoRepository();
    repositorio.save(Pedido.criar("ped-01", "prod-inexistente"));
    var validar =
        new ValidarPedido(
            repositorio,
            new FakeReferenciaValidator(ResultadoValidacao.MISSING_REFERENCE),
            new FakeNotificadorEstadoPedido());

    var output = validar.execute(new ValidarPedidoInput("ped-01"));

    assertEquals(EstadoPedido.CANCELLED, output.estado());
  }

  @Test
  void dependenciaIndisponivelNaoAlteraEstado() {
    var repositorio = new FakePedidoRepository();
    repositorio.save(Pedido.criar("ped-01", "prod-01"));
    var notificador = new FakeNotificadorEstadoPedido();
    var validar =
        new ValidarPedido(
            repositorio,
            new FakeReferenciaValidator(ResultadoValidacao.DEPENDENCY_UNAVAILABLE),
            notificador);

    assertThrows(
        ValidacaoIndisponivel.class, () -> validar.execute(new ValidarPedidoInput("ped-01")));
    assertEquals(EstadoPedido.CREATED, repositorio.findById("ped-01").orElseThrow().estado());
    assertEquals(0, notificador.notificados().size());
  }

  @Test
  void pedidoInexistenteNaoPodeSerValidado() {
    var validar =
        new ValidarPedido(
            new FakePedidoRepository(),
            new FakeReferenciaValidator(ResultadoValidacao.ACCEPTED),
            new FakeNotificadorEstadoPedido());

    assertThrows(
        PedidoNaoEncontrado.class, () -> validar.execute(new ValidarPedidoInput("ped-ausente")));
  }

  @Test
  void validacaoRepetidaDevolveEstadoAtualSemNovaChamada() {
    var repositorio = new FakePedidoRepository();
    repositorio.save(Pedido.criar("ped-01", "prod-01").transitionTo(EstadoPedido.VALIDATED));
    var validator = new FakeReferenciaValidator(ResultadoValidacao.ACCEPTED);
    var notificador = new FakeNotificadorEstadoPedido();
    var validar = new ValidarPedido(repositorio, validator, notificador);

    var output = validar.execute(new ValidarPedidoInput("ped-01"));

    assertEquals(EstadoPedido.VALIDATED, output.estado());
    assertEquals(0, validator.chamadas());
    assertEquals(0, notificador.notificados().size());
  }
}
