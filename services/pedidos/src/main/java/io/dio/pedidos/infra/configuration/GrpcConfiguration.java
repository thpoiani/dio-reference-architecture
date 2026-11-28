package io.dio.pedidos.infra.configuration;

import catalogo.validacao.v1.ValidacaoCatalogoGrpc;
import io.dio.pedidos.domain.AutorizacaoPagamentos;
import io.dio.pedidos.domain.ReferenciaValidator;
import io.dio.pedidos.infra.grpc.GrpcAutorizacaoPagamentos;
import io.dio.pedidos.infra.grpc.GrpcReferenciaValidator;
import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import pagamentos.autorizacao.v1.AutorizacaoPagamentosGrpc;

@Configuration
public class GrpcConfiguration {

  @Bean(destroyMethod = "shutdown")
  ManagedChannel catalogoChannel(
      @Value("${catalogo.grpc.target:catalogo:50051}") String target) {
    ManagedChannel channel = ManagedChannelBuilder.forTarget(target).usePlaintext().build();
    channel.getState(true);
    return channel;
  }

  @Bean
  ValidacaoCatalogoGrpc.ValidacaoCatalogoBlockingStub validacaoCatalogoStub(
      @Qualifier("catalogoChannel") ManagedChannel catalogoChannel) {
    return ValidacaoCatalogoGrpc.newBlockingStub(catalogoChannel);
  }

  @Bean
  ReferenciaValidator referenciaValidator(
      ValidacaoCatalogoGrpc.ValidacaoCatalogoBlockingStub validacaoCatalogoStub) {
    return new GrpcReferenciaValidator(validacaoCatalogoStub);
  }

  @Bean(destroyMethod = "shutdown")
  ManagedChannel pagamentosChannel(
      @Value("${pagamentos.grpc.target:pagamentos:50052}") String target) {
    ManagedChannel channel = ManagedChannelBuilder.forTarget(target).usePlaintext().build();
    channel.getState(true);
    return channel;
  }

  @Bean
  AutorizacaoPagamentosGrpc.AutorizacaoPagamentosBlockingStub autorizacaoPagamentosStub(
      @Qualifier("pagamentosChannel") ManagedChannel pagamentosChannel) {
    return AutorizacaoPagamentosGrpc.newBlockingStub(pagamentosChannel);
  }

  @Bean
  AutorizacaoPagamentos autorizacaoPagamentos(
      AutorizacaoPagamentosGrpc.AutorizacaoPagamentosBlockingStub stub) {
    return new GrpcAutorizacaoPagamentos(stub);
  }
}
