package io.dio.pedidos.infra.http;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.dio.pedidos.api.usecases.PedidoNaoEncontrado;
import io.dio.pedidos.domain.EstadoPedido;
import io.dio.pedidos.domain.NotificadorEstadoPedido;
import io.dio.pedidos.domain.Pedido;
import io.dio.pedidos.domain.PedidoRepository;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/** Registro em memória dos streams abertos por pedido; nunca toca dado do comando. */
@Component
public class RegistroStreamsPedido implements NotificadorEstadoPedido {

  private final PedidoRepository repository;
  private final ObjectMapper objectMapper;
  private final ConcurrentMap<String, Set<SseEmitter>> streams = new ConcurrentHashMap<>();

  public RegistroStreamsPedido(PedidoRepository repository, ObjectMapper objectMapper) {
    this.repository = repository;
    this.objectMapper = objectMapper;
  }

  public SseEmitter abrir(String pedidoId) {
    Pedido atual =
        repository.findById(pedidoId).orElseThrow(() -> new PedidoNaoEncontrado(pedidoId));
    SseEmitter emitter = new SseEmitter(0L);
    Set<SseEmitter> conectados =
        streams.computeIfAbsent(pedidoId, ignorado -> ConcurrentHashMap.newKeySet());
    conectados.add(emitter);
    emitter.onCompletion(() -> remover(pedidoId, emitter));
    emitter.onTimeout(() -> {
      remover(pedidoId, emitter);
      emitter.complete();
    });
    emitter.onError(erro -> remover(pedidoId, emitter));

    enviar(emitter, EventoEstadoPedido.para(atual));
    if (terminal(atual)) {
      emitter.complete();
      remover(pedidoId, emitter);
    }
    return emitter;
  }

  @Override
  public void notificar(Pedido pedido) {
    Set<SseEmitter> conectados = streams.getOrDefault(pedido.id(), Set.of());
    for (SseEmitter emitter : conectados) {
      enviar(emitter, EventoEstadoPedido.para(pedido));
      if (terminal(pedido)) {
        emitter.complete();
      }
    }
    if (terminal(pedido)) {
      streams.remove(pedido.id());
    }
  }

  private void enviar(SseEmitter emitter, EventoEstadoPedido evento) {
    Map<String, String> dados = new LinkedHashMap<>();
    dados.put("pedidoId", evento.pedidoId());
    dados.put("estado", evento.estado());
    if (evento.pagamentoId() != null) {
      dados.put("pagamentoId", evento.pagamentoId());
    }
    try {
      emitter.send(SseEmitter.event().name("estado").data(objectMapper.writeValueAsString(dados)));
    } catch (IOException erro) {
      remover(evento.pedidoId(), emitter);
      emitter.completeWithError(erro);
    }
  }

  private void remover(String pedidoId, SseEmitter emitter) {
    Set<SseEmitter> conectados = streams.get(pedidoId);
    if (conectados != null) {
      conectados.remove(emitter);
      if (conectados.isEmpty()) {
        streams.remove(pedidoId, conectados);
      }
    }
  }

  private boolean terminal(Pedido pedido) {
    return pedido.estado() == EstadoPedido.COMPLETED
        || pedido.estado() == EstadoPedido.CANCELLED;
  }
}
