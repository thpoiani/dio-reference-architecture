package io.dio.pedidos.api.usecases;

import io.dio.pedidos.domain.Autorizacao;
import io.dio.pedidos.domain.AutorizacaoPagamentos;
import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.NotificadorEstadoPedido;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.PedidoRepository;
import io.dio.pedidos.domain.ResultadoAutorizacao;
import io.dio.pedidos.domain.SolicitacaoAutorizacao;
import java.util.function.Supplier;

/** Encerra um Pedido já validado com o resultado do comando de autorização. */
public class AutorizarPedido {

  // Valor e moeda são fictícios no laboratório; nenhuma regra financeira entra aqui.
  private static final String VALOR = "10.00";
  private static final String MOEDA = "BRL";

  private final PedidoRepository repository;
  private final AutorizacaoPagamentos autorizacao;
  private final NotificadorEstadoPedido notificador;
  private final Supplier<String> tokens;

  public AutorizarPedido(
      PedidoRepository repository,
      AutorizacaoPagamentos autorizacao,
      NotificadorEstadoPedido notificador,
      Supplier<String> tokens) {
    this.repository = repository;
    this.autorizacao = autorizacao;
    this.notificador = notificador;
    this.tokens = tokens;
  }

  public Pedido execute(String id, String token) {
    Pedido pedido = repository.findById(id).orElseThrow(() -> new PedidoNaoEncontrado(id));
    if (pedido.estado() != EstadoPedido.VALIDATED) {
      return pedido;
    }

    Autorizacao resposta =
        autorizacao.autorizar(
            new SolicitacaoAutorizacao(
                pedido.id(),
                VALOR,
                MOEDA,
                token == null || token.isBlank() ? tokens.get() : token));

    if (resposta.resultado() == ResultadoAutorizacao.INDISPONIVEL) {
      throw new PagamentoIndisponivel(pedido.estado());
    }

    EstadoPedido destino =
        resposta.resultado() == ResultadoAutorizacao.APROVADO
            ? EstadoPedido.COMPLETED
            : EstadoPedido.CANCELLED;
    Pedido atualizado = pedido.transitionTo(destino, resposta.pagamentoId());
    repository.save(atualizado);
    notificador.notificar(atualizado);
    return atualizado;
  }
}
