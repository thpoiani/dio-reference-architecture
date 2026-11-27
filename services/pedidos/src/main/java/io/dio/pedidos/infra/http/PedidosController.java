package io.dio.pedidos.infra.http;

import io.dio.pedidos.api.dtos.inputs.ConsultarPedidoInput;
import io.dio.pedidos.api.dtos.inputs.CriarPedidoInput;
import io.dio.pedidos.api.dtos.inputs.ValidarPedidoInput;
import io.dio.pedidos.api.usecases.ConsultarPedido;
import io.dio.pedidos.api.usecases.CriarPedido;
import io.dio.pedidos.api.usecases.PedidoNaoEncontrado;
import io.dio.pedidos.api.usecases.PublicacaoIndisponivel;
import io.dio.pedidos.api.usecases.ValidacaoIndisponivel;
import io.dio.pedidos.api.usecases.ValidarPedido;
import io.dio.pedidos.infra.http.dto.requests.CriarPedidoRequest;
import io.dio.pedidos.infra.http.mappers.PedidoHttpMapper;
import java.net.URI;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/pedidos")
public class PedidosController {

  private final CriarPedido criarPedido;
  private final ConsultarPedido consultarPedido;
  private final ValidarPedido validarPedido;

  public PedidosController(
      CriarPedido criarPedido, ConsultarPedido consultarPedido, ValidarPedido validarPedido) {
    this.criarPedido = criarPedido;
    this.consultarPedido = consultarPedido;
    this.validarPedido = validarPedido;
  }

  @PostMapping
  public ResponseEntity<?> criar(@RequestBody CriarPedidoRequest request) {
    try {
      var output = criarPedido.execute(new CriarPedidoInput(request.produtoId()));
      var response = PedidoHttpMapper.toResponse(output);
      return ResponseEntity.created(URI.create("/pedidos/" + response.id())).body(response);
    } catch (PublicacaoIndisponivel ex) {
      return ResponseEntity.status(503)
          .body(
              Map.of(
                  "erro",
                  "publicacao-indisponivel",
                  "estado",
                  PedidoHttpMapper.toEstado(ex.estado())));
    }
  }

  @GetMapping("/{id}")
  public ResponseEntity<?> consultar(@PathVariable String id) {
    try {
      var output = consultarPedido.execute(new ConsultarPedidoInput(id));
      return ResponseEntity.ok(PedidoHttpMapper.toResponse(output));
    } catch (PedidoNaoEncontrado ex) {
      return ResponseEntity.status(404).body(Map.of("erro", "pedido-nao-encontrado"));
    }
  }

  @PostMapping("/{id}/validacao")
  public ResponseEntity<?> validar(@PathVariable String id) {
    try {
      var output = validarPedido.execute(new ValidarPedidoInput(id));
      return ResponseEntity.ok(PedidoHttpMapper.toResponse(output));
    } catch (PedidoNaoEncontrado ex) {
      return ResponseEntity.status(404).body(Map.of("erro", "pedido-nao-encontrado"));
    } catch (ValidacaoIndisponivel ex) {
      return ResponseEntity.status(503)
          .body(
              Map.of(
                  "erro",
                  "validacao-indisponivel",
                  "estado",
                  PedidoHttpMapper.toEstado(ex.estado())));
    }
  }

  @ExceptionHandler(IllegalArgumentException.class)
  ResponseEntity<?> invalidRequest(IllegalArgumentException ex) {
    return ResponseEntity.badRequest().body(Map.of("erro", ex.getMessage()));
  }
}
