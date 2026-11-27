package io.dio.pedidos.infra.persistence;

import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.PedidoRepository;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class JdbcPedidoRepository implements PedidoRepository {

  private final JdbcTemplate jdbcTemplate;

  public JdbcPedidoRepository(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  @Override
  public void save(Pedido pedido) {
    jdbcTemplate.update(
        """
        INSERT INTO pedido (id, referencia, estado, criado_em) VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE estado = VALUES(estado)
        """,
        pedido.id(),
        pedido.referencia(),
        pedido.estado().name(),
        java.sql.Timestamp.from(pedido.criadoEm()));
  }

  @Override
  public Optional<Pedido> findById(String id) {
    try {
      Pedido pedido =
          jdbcTemplate.queryForObject(
              "SELECT id, referencia, estado, criado_em FROM pedido WHERE id = ?",
              (rs, row) ->
                  new Pedido(
                      rs.getString("id"),
                      rs.getString("referencia"),
                      EstadoPedido.valueOf(rs.getString("estado")),
                      rs.getTimestamp("criado_em").toInstant()),
              id);
      return Optional.ofNullable(pedido);
    } catch (org.springframework.dao.EmptyResultDataAccessException ex) {
      return Optional.empty();
    }
  }
}
