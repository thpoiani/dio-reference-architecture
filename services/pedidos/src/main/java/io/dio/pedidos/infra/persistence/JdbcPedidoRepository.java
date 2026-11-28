package io.dio.pedidos.infra.persistence;

import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.PedidoRepository;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class JdbcPedidoRepository implements PedidoRepository {

  private static final String COLUNAS = "id, referencia, estado, criado_em, pagamento_id";

  private final JdbcTemplate jdbcTemplate;

  public JdbcPedidoRepository(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  @Override
  public void save(Pedido pedido) {
    jdbcTemplate.update(
        """
        INSERT INTO pedido (id, referencia, estado, criado_em, pagamento_id)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE estado = VALUES(estado), pagamento_id = VALUES(pagamento_id)
        """,
        pedido.id(),
        pedido.referencia(),
        pedido.estado().name(),
        java.sql.Timestamp.from(pedido.criadoEm()),
        pedido.pagamentoId());
  }

  @Override
  public Optional<Pedido> findById(String id) {
    try {
      Pedido pedido =
          jdbcTemplate.queryForObject(
              "SELECT " + COLUNAS + " FROM pedido WHERE id = ?",
              (rs, row) ->
                  new Pedido(
                      rs.getString("id"),
                      rs.getString("referencia"),
                      EstadoPedido.valueOf(rs.getString("estado")),
                      rs.getTimestamp("criado_em").toInstant(),
                      rs.getString("pagamento_id")),
              id);
      return Optional.ofNullable(pedido);
    } catch (org.springframework.dao.EmptyResultDataAccessException ex) {
      return Optional.empty();
    }
  }
}
