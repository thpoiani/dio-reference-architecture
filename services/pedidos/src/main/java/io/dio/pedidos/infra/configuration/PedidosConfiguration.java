package io.dio.pedidos.infra.configuration;

import io.dio.pedidos.api.usecases.AutorizarPedido;
import io.dio.pedidos.api.usecases.ConcluirPedido;
import io.dio.pedidos.api.usecases.ConsultarPedido;
import io.dio.pedidos.api.usecases.CriarPedido;
import io.dio.pedidos.api.usecases.ValidarPedido;
import io.dio.pedidos.domain.AutorizacaoPagamentos;
import io.dio.pedidos.domain.NotificadorEstadoPedido;
import io.dio.pedidos.domain.PedidoRepository;
import io.dio.pedidos.domain.ProdutoProjetadoRepository;
import io.dio.pedidos.domain.ProjecaoReferenciaValidator;
import io.dio.pedidos.domain.PublicadorEventos;
import io.dio.pedidos.domain.ReferenciaValidator;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class PedidosConfiguration {

  @Bean
  CriarPedido criarPedido(PedidoRepository repository, PublicadorEventos publicador) {
    return new CriarPedido(repository, () -> UUID.randomUUID().toString(), publicador);
  }

  @Bean
  ConsultarPedido consultarPedido(PedidoRepository repository) {
    return new ConsultarPedido(repository);
  }

  @Bean
  ReferenciaValidator referenciaValidator(ProdutoProjetadoRepository repository) {
    return new ProjecaoReferenciaValidator(repository);
  }

  @Bean
  ValidarPedido validarPedido(
      PedidoRepository repository,
      ReferenciaValidator validator,
      NotificadorEstadoPedido notificador) {
    return new ValidarPedido(repository, validator, notificador);
  }

  @Bean
  AutorizarPedido autorizarPedido(
      PedidoRepository repository,
      AutorizacaoPagamentos autorizacao,
      NotificadorEstadoPedido notificador,
      @Value("${pedidos.pagamentos.token}") String token) {
    return new AutorizarPedido(repository, autorizacao, notificador, () -> token);
  }

  @Bean
  ConcluirPedido concluirPedido(ValidarPedido validarPedido, AutorizarPedido autorizarPedido) {
    return new ConcluirPedido(validarPedido, autorizarPedido);
  }
}
