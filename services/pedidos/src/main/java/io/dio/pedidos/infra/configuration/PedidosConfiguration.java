package io.dio.pedidos.infra.configuration;

import io.dio.pedidos.api.usecases.ConsultarPedido;
import io.dio.pedidos.api.usecases.CriarPedido;
import io.dio.pedidos.api.usecases.ValidarPedido;
import io.dio.pedidos.domain.PedidoRepository;
import io.dio.pedidos.domain.PublicadorEventos;
import io.dio.pedidos.domain.ReferenciaValidator;
import java.util.UUID;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class PedidosConfiguration {

  @Bean
  CriarPedido criarPedido(
      PedidoRepository repository, PublicadorEventos publicador) {
    return new CriarPedido(repository, () -> UUID.randomUUID().toString(), publicador);
  }

  @Bean
  ConsultarPedido consultarPedido(PedidoRepository repository) {
    return new ConsultarPedido(repository);
  }

  @Bean
  ValidarPedido validarPedido(PedidoRepository repository, ReferenciaValidator validator) {
    return new ValidarPedido(repository, validator);
  }
}
