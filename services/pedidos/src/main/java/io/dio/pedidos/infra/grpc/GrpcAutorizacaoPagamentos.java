package io.dio.pedidos.infra.grpc;

import io.dio.pedidos.domain.Autorizacao;
import io.dio.pedidos.domain.AutorizacaoPagamentos;
import io.dio.pedidos.domain.SolicitacaoAutorizacao;
import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import java.util.concurrent.TimeUnit;
import pagamentos.autorizacao.v1.AutorizacaoPagamentosGrpc;

/** Adaptador real do comando; nenhum detalhe de transporte vaza para o domínio. */
public class GrpcAutorizacaoPagamentos implements AutorizacaoPagamentos {

  private static final long PRAZO_SEGUNDOS = 3;

  private final AutorizacaoPagamentosGrpc.AutorizacaoPagamentosBlockingStub stub;

  public GrpcAutorizacaoPagamentos(
      AutorizacaoPagamentosGrpc.AutorizacaoPagamentosBlockingStub stub) {
    this.stub = stub;
  }

  @Override
  public Autorizacao autorizar(SolicitacaoAutorizacao solicitacao) {
    pagamentos.autorizacao.v1.Autorizacao.AutorizarRequest requisicao =
        pagamentos.autorizacao.v1.Autorizacao.AutorizarRequest.newBuilder()
            .setPedidoId(solicitacao.pedidoId())
            .setValor(solicitacao.valor())
            .setMoeda(solicitacao.moeda())
            .setToken(solicitacao.token())
            .build();
    try {
      var resposta = stub.withDeadlineAfter(PRAZO_SEGUNDOS, TimeUnit.SECONDS).autorizar(requisicao);
      return new Autorizacao(
          ResultadoAutorizacaoMapper.from(resposta.getResultado()), resposta.getPagamentoId());
    } catch (StatusRuntimeException erro) {
      if (erro.getStatus().getCode() == Status.Code.UNAVAILABLE
          || erro.getStatus().getCode() == Status.Code.DEADLINE_EXCEEDED) {
        return Autorizacao.indisponivel();
      }
      throw erro;
    }
  }
}
