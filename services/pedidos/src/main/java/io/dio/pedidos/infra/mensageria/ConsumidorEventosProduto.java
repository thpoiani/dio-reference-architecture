package io.dio.pedidos.infra.mensageria;

import io.dio.pedidos.domain.AplicadorProjecaoProduto;
import io.dio.pedidos.domain.ProdutoProjetadoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/** Atualiza a projeção local a partir dos fatos publicados pelo catálogo. */
@Component
@Profile("projecao")
public class ConsumidorEventosProduto {

  private static final Logger LOG = LoggerFactory.getLogger(ConsumidorEventosProduto.class);

  private final ProdutoProjetadoRepository repositorio;
  private final EventoProdutoCloudEventsMapper mapper = new EventoProdutoCloudEventsMapper();
  private final AplicadorProjecaoProduto aplicador = new AplicadorProjecaoProduto();

  public ConsumidorEventosProduto(ProdutoProjetadoRepository repositorio) {
    this.repositorio = repositorio;
  }

  @KafkaListener(topics = "${pedidos.produtos.topico:dio.catalogo.produto.v1}")
  public void consumir(String mensagem) {
    try {
      mapper.mapear(mensagem)
          .flatMap(
              (atualizacao) ->
                  aplicador.aplicar(repositorio.buscar(atualizacao.produtoId()), atualizacao))
          .ifPresent(
              produto -> {
                repositorio.salvar(produto);
                LOG.info(
                    "produto.projetado produtoId={} disponivel={}",
                    produto.produtoId(),
                    produto.disponivel());
              });
    } catch (RuntimeException ex) {
      LOG.warn("Falha ao aplicar fato de produto na projeção", ex);
    }
  }
}
