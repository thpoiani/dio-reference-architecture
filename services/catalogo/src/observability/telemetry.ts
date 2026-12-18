import { Attributes, Span, SpanStatusCode, trace } from '@opentelemetry/api';

const tracer = trace.getTracer('dio.catalogo');

/**
 * Cria um span filho do span HTTP ativo (quando houver) e registra erro de
 * forma consistente. A auto-instrumentação cobre a borda HTTP/Express;
 * estes spans dão nomes de negócio às operações do catálogo.
 */
export async function withActiveSpan<T>(
  name: string,
  attributes: Attributes,
  fn: (span: Span) => Promise<T>,
): Promise<T> {
  return tracer.startActiveSpan(name, { attributes }, async (span) => {
    try {
      const result = await fn(span);
      span.setStatus({ code: SpanStatusCode.OK });
      return result;
    } catch (error) {
      const erro = error instanceof Error ? error : new Error(String(error));
      span.recordException(erro);
      span.setStatus({ code: SpanStatusCode.ERROR, message: erro.message });
      throw error;
    } finally {
      span.end();
    }
  });
}
