package io.dio.pedidos.infra.healthcheck;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

class HealthcheckTest {

  private HttpServer servidor;

  @AfterEach
  void encerrar() {
    if (servidor != null) {
      servidor.stop(0);
    }
  }

  @Test
  void resposta200IndicaServicoSaudavel() throws IOException {
    servidor = servidorComStatus(200);

    assertTrue(Healthcheck.saudavel(url()));
  }

  @Test
  void resposta503IndicaServicoIndisponivel() throws IOException {
    servidor = servidorComStatus(503);

    assertFalse(Healthcheck.saudavel(url()));
  }

  @Test
  void conexaoRecusadaIndicaServicoIndisponivel() throws IOException {
    int porta;
    try (ServerSocket socket = new ServerSocket(0)) {
      porta = socket.getLocalPort();
    }

    assertFalse(Healthcheck.saudavel("http://127.0.0.1:" + porta + "/health"));
  }

  private HttpServer servidorComStatus(int status) throws IOException {
    HttpServer httpServer = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    httpServer.createContext(
        "/health",
        troca -> {
          byte[] corpo = "{}".getBytes(StandardCharsets.UTF_8);
          troca.sendResponseHeaders(status, corpo.length);
          troca.getResponseBody().write(corpo);
          troca.close();
        });
    httpServer.start();
    return httpServer;
  }

  private String url() {
    return "http://127.0.0.1:" + servidor.getAddress().getPort() + "/health";
  }
}
