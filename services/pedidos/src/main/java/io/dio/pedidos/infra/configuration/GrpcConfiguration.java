package io.dio.pedidos.infra.configuration;

import catalogo.validacao.v1.ValidacaoCatalogoGrpc;
import io.dio.pedidos.domain.ReferenciaValidator;
import io.dio.pedidos.infra.grpc.GrpcReferenciaValidator;
import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GrpcConfiguration {

  @Bean(destroyMethod = "shutdown")
  ManagedChannel catalogoChannel(@Value("${catalogo.grpc.target:catalogo:50051}") String target) {
    return ManagedChannelBuilder.forTarget(target).usePlaintext().build();
  }

  @Bean
  ValidacaoCatalogoGrpc.ValidacaoCatalogoBlockingStub validacaoCatalogoStub(
      ManagedChannel catalogoChannel) {
    return ValidacaoCatalogoGrpc.newBlockingStub(catalogoChannel);
  }

  @Bean
  ReferenciaValidator referenciaValidator(
      ValidacaoCatalogoGrpc.ValidacaoCatalogoBlockingStub validacaoCatalogoStub) {
    return new GrpcReferenciaValidator(validacaoCatalogoStub);
  }
}
