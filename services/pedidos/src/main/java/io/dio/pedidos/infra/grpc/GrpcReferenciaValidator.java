package io.dio.pedidos.infra.grpc;

import catalogo.validacao.v1.Validacao;
import catalogo.validacao.v1.ValidacaoCatalogoGrpc;
import io.dio.pedidos.domain.ReferenciaValidator;
import io.dio.pedidos.domain.ResultadoValidacao;
import io.grpc.StatusRuntimeException;
import java.util.concurrent.TimeUnit;

public class GrpcReferenciaValidator implements ReferenciaValidator {

  private static final long PRAZO_SEGUNDOS = 2;

  private final ValidacaoCatalogoGrpc.ValidacaoCatalogoBlockingStub stub;

  public GrpcReferenciaValidator(ValidacaoCatalogoGrpc.ValidacaoCatalogoBlockingStub stub) {
    this.stub = stub;
  }

  @Override
  public ResultadoValidacao validar(String referencia) {
    var request = Validacao.ValidarProdutoRequest.newBuilder().setProdutoId(referencia).build();
    try {
      var response = stub.withDeadlineAfter(PRAZO_SEGUNDOS, TimeUnit.SECONDS).validarProduto(request);
      return ResultadoValidacaoMapper.from(response);
    } catch (StatusRuntimeException ex) {
      return ResultadoValidacaoMapper.from(ex);
    }
  }
}
