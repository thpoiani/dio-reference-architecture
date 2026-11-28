package io.dio.pedidos.api.usecases;

import static org.junit.jupiter.api.Assertions.assertEquals;

import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.ResultadoAutorizacao;
import io.dio.pedidos.domain.ResultadoValidacao;
import org.junit.jupiter.api.Test;

class ConcluirPedidoTest {

  private static final String ID = "0b0c47f2-4d6e-4b28-9d17-5f0b7c2a3e11";

  private FakePedidoRepository repositorioComPedidoCriado() {
    FakePedidoRepository repositorio = new FakePedidoRepository();
    repositorio.save(Pedido.criar(ID, "prod-01"));
    return repositorio;
  }

  @Test
  void referenciaAceitaConcluiPedidoComAutorizacao() {
    FakePedidoRepository repositorio = repositorioComPedidoCriado();
    FakeAutorizacaoPagamentos autorizacao =
        new FakeAutorizacaoPagamentos(ResultadoAutorizacao.APROVADO);

    var resultado =
        new ConcluirPedido(
                new ValidarPedido(
                    repositorio,
                    new FakeReferenciaValidator(ResultadoValidacao.ACCEPTED),
                    new FakeNotificadorEstadoPedido()),
                new AutorizarPedido(
                    repositorio, autorizacao, new FakeNotificadorEstadoPedido(), () -> "tok-jornada"))
            .execute(ID, "tok-jornada");

    assertEquals(EstadoPedido.COMPLETED, resultado.estado());
    assertEquals(1, autorizacao.chamadas());
    assertEquals("tok-jornada", autorizacao.ultimaSolicitacao().token());
  }

  @Test
  void referenciaRecusadaNaoAutoriza() {
    FakePedidoRepository repositorio = repositorioComPedidoCriado();
    FakeAutorizacaoPagamentos autorizacao =
        new FakeAutorizacaoPagamentos(ResultadoAutorizacao.APROVADO);

    var resultado =
        new ConcluirPedido(
                new ValidarPedido(
                    repositorio,
                    new FakeReferenciaValidator(ResultadoValidacao.REJECTED),
                    new FakeNotificadorEstadoPedido()),
                new AutorizarPedido(
                    repositorio, autorizacao, new FakeNotificadorEstadoPedido(), () -> "tok-jornada"))
            .execute(ID, "tok-jornada");

    assertEquals(EstadoPedido.CANCELLED, resultado.estado());
    assertEquals(0, autorizacao.chamadas());
  }
}
