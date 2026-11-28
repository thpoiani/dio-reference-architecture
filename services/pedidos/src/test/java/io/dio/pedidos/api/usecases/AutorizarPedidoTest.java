package io.dio.pedidos.api.usecases;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.ResultadoAutorizacao;
import io.dio.pedidos.domain.SolicitacaoAutorizacao;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class AutorizarPedidoTest {

  private static final String ID = "0b0c47f2-4d6e-4b28-9d17-5f0b7c2a3e11";

  private Pedido pedidoValidado() {
    return Pedido.criar(ID, "prod-01").transitionTo(EstadoPedido.VALIDATED);
  }

  @Test
  void aprovacaoConcluiPedidoENotificaUmaVez() {
    FakePedidoRepository repository = new FakePedidoRepository();
    repository.save(pedidoValidado());
    FakeAutorizacaoPagamentos autorizacao =
        new FakeAutorizacaoPagamentos(ResultadoAutorizacao.APROVADO);
    FakeNotificadorEstadoPedido notificador = new FakeNotificadorEstadoPedido();
    AutorizarPedido casoDeUso =
        new AutorizarPedido(repository, autorizacao, notificador, () -> "tok-jornada");

    Pedido resultado = casoDeUso.execute(ID, "tok-jornada");

    assertEquals(EstadoPedido.COMPLETED, resultado.estado());
    assertEquals("pag-1", resultado.pagamentoId());
    assertSame(resultado, repository.findById(ID).orElseThrow());
    assertEquals(1, autorizacao.chamadas());
    assertEquals("tok-jornada", autorizacao.ultimaSolicitacao().token());
    assertEquals(1, notificador.notificados().size());
    assertSame(resultado, notificador.notificados().get(0));
  }

  @Test
  void falhaCancelaPedidoENotificaUmaVez() {
    FakePedidoRepository repository = new FakePedidoRepository();
    repository.save(pedidoValidado());
    FakeAutorizacaoPagamentos autorizacao =
        new FakeAutorizacaoPagamentos(ResultadoAutorizacao.FALHADO);
    FakeNotificadorEstadoPedido notificador = new FakeNotificadorEstadoPedido();

    Pedido resultado =
        new AutorizarPedido(repository, autorizacao, notificador, () -> "recusar-jornada")
            .execute(ID, "recusar-jornada");

    assertEquals(EstadoPedido.CANCELLED, resultado.estado());
    assertEquals("pag-1", resultado.pagamentoId());
    assertEquals(1, notificador.notificados().size());
    assertEquals("recusar-jornada", autorizacao.ultimaSolicitacao().token());
  }

  @Test
  void indisponibilidadeMantemEstadoENaoNotifica() {
    FakePedidoRepository repository = new FakePedidoRepository();
    repository.save(pedidoValidado());
    FakeAutorizacaoPagamentos autorizacao =
        new FakeAutorizacaoPagamentos(ResultadoAutorizacao.INDISPONIVEL);
    FakeNotificadorEstadoPedido notificador = new FakeNotificadorEstadoPedido();

    assertThrows(
        PagamentoIndisponivel.class,
        () ->
            new AutorizarPedido(repository, autorizacao, notificador, () -> "tok-jornada")
                .execute(ID, "tok-jornada"));

    Pedido pedido = repository.findById(ID).orElseThrow();
    assertEquals(EstadoPedido.VALIDATED, pedido.estado());
    assertNull(pedido.pagamentoId());
    assertEquals(1, repository.salvos().size());
    assertTrue(notificador.notificados().isEmpty());
  }

  @Test
  void pedidoJaTerminalNaoGeraNovaAutorizacao() {
    FakePedidoRepository repository = new FakePedidoRepository();
    repository.save(pedidoValidado().transitionTo(EstadoPedido.COMPLETED, "pag-1"));
    FakeAutorizacaoPagamentos autorizacao =
        new FakeAutorizacaoPagamentos(ResultadoAutorizacao.APROVADO);
    FakeNotificadorEstadoPedido notificador = new FakeNotificadorEstadoPedido();

    Pedido resultado =
        new AutorizarPedido(repository, autorizacao, notificador, () -> "tok-jornada")
            .execute(ID, "tok-jornada");

    assertEquals(EstadoPedido.COMPLETED, resultado.estado());
    assertEquals(0, autorizacao.chamadas());
    assertTrue(notificador.notificados().isEmpty());
  }

  @Test
  void pedidoInexistenteFalhaSemChamarOPort() {
    FakeAutorizacaoPagamentos autorizacao =
        new FakeAutorizacaoPagamentos(ResultadoAutorizacao.APROVADO);

    assertThrows(
        PedidoNaoEncontrado.class,
        () ->
            new AutorizarPedido(
                    new FakePedidoRepository(),
                    autorizacao,
                    new FakeNotificadorEstadoPedido(),
                    () -> "tok-jornada")
                .execute(UUID.randomUUID().toString(), "tok-jornada"));

    assertEquals(0, autorizacao.chamadas());
  }

  @Test
  void solicitacaoNaoContemDadoDeCartao() {
    FakePedidoRepository repository = new FakePedidoRepository();
    repository.save(pedidoValidado());
    FakeAutorizacaoPagamentos autorizacao =
        new FakeAutorizacaoPagamentos(ResultadoAutorizacao.APROVADO);

    new AutorizarPedido(
            repository, autorizacao, new FakeNotificadorEstadoPedido(), () -> "tok-jornada")
        .execute(ID, "tok-jornada");

    SolicitacaoAutorizacao solicitacao = autorizacao.ultimaSolicitacao();
    assertEquals("10.00", solicitacao.valor());
    assertEquals("BRL", solicitacao.moeda());
    assertEquals(ID, solicitacao.pedidoId());
    assertEquals(
        java.util.List.of("pedidoId", "valor", "moeda", "token"),
        java.util.Arrays.stream(solicitacao.getClass().getRecordComponents())
            .map(componente -> componente.getName())
            .toList());
  }
}
