package io.dio.pedidos.infra.configuration;

import io.dio.pedidos.domain.AutorizacaoPagamentos;
import io.dio.pedidos.infra.grpc.GrpcAutorizacaoPagamentos;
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
