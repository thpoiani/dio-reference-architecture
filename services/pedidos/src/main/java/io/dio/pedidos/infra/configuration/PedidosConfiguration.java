package io.dio.pedidos.infra.configuration;

import io.dio.pedidos.api.usecases.ConsultarPedido;
import io.dio.pedidos.api.usecases.CriarPedido;
import io.dio.pedidos.domain.PedidoRepository;
import java.util.UUID;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class PedidosConfiguration {

  @Bean
  CriarPedido criarPedido(PedidoRepository repository) {
    return new CriarPedido(repository, () -> UUID.randomUUID().toString());
  }

  @Bean
  ConsultarPedido consultarPedido(PedidoRepository repository) {
    return new ConsultarPedido(repository);
  }
}
