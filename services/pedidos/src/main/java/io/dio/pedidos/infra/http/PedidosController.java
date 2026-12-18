package io.dio.pedidos.infra.http;

import io.dio.pedidos.api.dtos.inputs.ConsultarPedidoInput;
import io.dio.pedidos.api.dtos.inputs.CriarPedidoInput;
import io.dio.pedidos.api.usecases.ConsultarPedido;
import io.dio.pedidos.api.usecases.CriarPedido;
import io.dio.pedidos.api.usecases.PagamentoIndisponivel;
import io.dio.pedidos.api.usecases.PedidoNaoEncontrado;
import io.dio.pedidos.api.usecases.PublicacaoIndisponivel;
import io.dio.pedidos.api.usecases.ValidacaoIndisponivel;
import io.dio.pedidos.infra.http.dto.requests.CriarPedidoRequest;
import io.dio.pedidos.infra.http.dto.requests.ValidarPedidoRequest;
import io.dio.pedidos.infra.http.mappers.PedidoHttpMapper;
import io.dio.pedidos.infra.mappers.EstadoPedidoMapper;
import java.net.URI;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/pedidos")
public class PedidosController {

  private static final Logger LOG = LoggerFactory.getLogger(PedidosController.class);

  private final CriarPedido criarPedido;
  private final ConsultarPedido consultarPedido;
  private final io.dio.pedidos.api.usecases.ConcluirPedido concluirPedido;
  private final RegistroStreamsPedido streams;

  public PedidosController(
      CriarPedido criarPedido,
      ConsultarPedido consultarPedido,
      io.dio.pedidos.api.usecases.ConcluirPedido concluirPedido,
      RegistroStreamsPedido streams) {
    this.criarPedido = criarPedido;
    this.consultarPedido = consultarPedido;
    this.concluirPedido = concluirPedido;
    this.streams = streams;
  }

  @PostMapping
  public ResponseEntity<?> criar(@RequestBody CriarPedidoRequest request) {
    try {
      var output = criarPedido.execute(new CriarPedidoInput(request.produtoId()));
      var response = PedidoHttpMapper.toResponse(output);
      LOG.info(
          "pedido.criado pedidoId={} produtoId={} estado={}",
          response.id(),
          response.produtoId(),
          response.estado());
      return ResponseEntity.accepted()
          .location(URI.create("/pedidos/" + response.id()))
          .body(response);
    } catch (PublicacaoIndisponivel ex) {
      LOG.error(
          "pedido.publicacao_indisponivel produtoId={} estado={}",
          request.produtoId(),
          ex.estado(),
          ex);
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
      LOG.info("pedido.consultado pedidoId={} estado={}", output.id(), output.estado());
      return ResponseEntity.ok(PedidoHttpMapper.toResponse(output));
    } catch (PedidoNaoEncontrado ex) {
      LOG.warn("pedido.nao_encontrado pedidoId={}", id);
      return ResponseEntity.status(404).body(Map.of("erro", "pedido-nao-encontrado"));
    }
  }

  @PostMapping("/{id}/validacao")
  public ResponseEntity<?> validar(
      @PathVariable String id, @RequestBody(required = false) ValidarPedidoRequest request) {
    try {
      String token = request == null ? null : request.token();
      var output = concluirPedido.execute(id, token);
      LOG.info("pedido.validacao pedidoId={} estado={}", output.id(), output.estado());
      return ResponseEntity.ok(PedidoHttpMapper.toResponse(output));
    } catch (PedidoNaoEncontrado ex) {
      LOG.warn("pedido.validacao_nao_encontrado pedidoId={}", id);
      return ResponseEntity.status(404).body(Map.of("erro", "pedido-nao-encontrado"));
    } catch (ValidacaoIndisponivel ex) {
      LOG.error("pedido.validacao_indisponivel pedidoId={} estado={}", id, ex.estado(), ex);
      return ResponseEntity.status(503)
          .body(
              Map.of(
                  "erro",
                  "validacao-indisponivel",
                  "estado",
                  PedidoHttpMapper.toEstado(ex.estado())));
    } catch (PagamentoIndisponivel ex) {
      LOG.error("pedido.pagamento_indisponivel pedidoId={} estado={}", id, ex.estado(), ex);
      return ResponseEntity.status(503)
          .body(
              Map.of(
                  "erro",
                  "pagamento-indisponivel",
                  "estado",
                  EstadoPedidoMapper.toLabel(ex.estado())));
    }
  }

  @GetMapping(path = "/{id}/eventos", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  public ResponseEntity<?> eventos(@PathVariable String id) {
    try {
      SseEmitter emitter = streams.abrir(id);
      LOG.info("pedido.stream_aberto pedidoId={}", id);
      return ResponseEntity.ok().contentType(MediaType.TEXT_EVENT_STREAM).body(emitter);
    } catch (PedidoNaoEncontrado ex) {
      LOG.warn("pedido.stream_nao_encontrado pedidoId={}", id);
      return ResponseEntity.status(404).body(Map.of("erro", "pedido-nao-encontrado"));
    }
  }

  @ExceptionHandler(IllegalArgumentException.class)
  ResponseEntity<?> invalidRequest(IllegalArgumentException ex) {
    LOG.warn("pedido.requisicao_invalida erro={}", ex.getMessage());
    return ResponseEntity.badRequest().body(Map.of("erro", ex.getMessage()));
  }
}
