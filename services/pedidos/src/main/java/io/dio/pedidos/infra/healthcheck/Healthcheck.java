package io.dio.pedidos.infra.healthcheck;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/** Healthcheck executado fora do Spring, sem shell, na imagem distroless. */
public final class Healthcheck {

  private static final Duration TIMEOUT = Duration.ofSeconds(2);

  private Healthcheck() {}

  public static void main(String[] args) {
    String url = System.getenv().getOrDefault("HEALTHCHECK_URL", "http://localhost:8080/health");
    if (!saudavel(url)) {
      System.exit(1);
    }
  }

  static boolean saudavel(String url) {
    try {
      HttpClient client = HttpClient.newBuilder().connectTimeout(TIMEOUT).build();
      HttpRequest request = HttpRequest.newBuilder(URI.create(url)).timeout(TIMEOUT).GET().build();
      HttpResponse<Void> response = client.send(request, HttpResponse.BodyHandlers.discarding());
      return response.statusCode() == 200;
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return false;
    } catch (IOException | RuntimeException e) {
      return false;
    }
  }
}
