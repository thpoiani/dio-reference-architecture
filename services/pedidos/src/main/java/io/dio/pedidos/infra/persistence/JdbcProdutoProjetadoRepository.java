package io.dio.pedidos.infra.persistence;

import io.dio.pedidos.domain.ProdutoProjetado;
import io.dio.pedidos.domain.ProdutoProjetadoRepository;
import java.util.Optional;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class JdbcProdutoProjetadoRepository implements ProdutoProjetadoRepository {

  private static final String COLUNAS = "produto_id, nome, disponivel, categoria_id, ocorrido_em";

  private final JdbcTemplate jdbcTemplate;

  public JdbcProdutoProjetadoRepository(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  @Override
  public Optional<ProdutoProjetado> buscar(String produtoId) {
    try {
      ProdutoProjetado produto =
          jdbcTemplate.queryForObject(
              "SELECT " + COLUNAS + " FROM produto_projetado WHERE produto_id = ?",
              (rs, row) ->
                  new ProdutoProjetado(
                      rs.getString("produto_id"),
                      rs.getString("nome"),
                      rs.getBoolean("disponivel"),
                      rs.getString("categoria_id"),
                      rs.getString("ocorrido_em")),
              produtoId);
      return Optional.ofNullable(produto);
    } catch (EmptyResultDataAccessException ex) {
      return Optional.empty();
    }
  }

  @Override
  public void salvar(ProdutoProjetado produto) {
    jdbcTemplate.update(
        """
        INSERT INTO produto_projetado (produto_id, nome, disponivel, categoria_id, ocorrido_em)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE nome = VALUES(nome), disponivel = VALUES(disponivel),
        categoria_id = VALUES(categoria_id), ocorrido_em = VALUES(ocorrido_em)
        """,
        produto.produtoId(),
        produto.nome(),
        produto.disponivel(),
        produto.categoriaId(),
        produto.ocorridoEm());
  }
}
