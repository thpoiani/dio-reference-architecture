import { ConsoleLogger, ConsoleLoggerOptions } from '@nestjs/common';
import { trace } from '@opentelemetry/api';

/**
 * Logger nativo do Nest em JSON, com correlação OTel.
 *
 * O NestJS 12 ainda não é coberto pelo instrumentation-nestjs-core; por isso
 * não usamos @nestjs/observe (produto) e adicionamos apenas o trace_id/span_id
 * que o OTel SDK já mantém no contexto ativo.
 */
export class TraceConsoleLogger extends ConsoleLogger {
  constructor(options?: ConsoleLoggerOptions) {
    super(options ?? {});
  }

  private withTrace(params: unknown[]): unknown[] {
    const span = trace.getActiveSpan();
    if (!span) return params;
    const { traceId, spanId } = span.spanContext();
    const traceFields = { trace_id: traceId, span_id: spanId };
    // O Logger do Nest acrescenta o contexto como último parâmetro string.
    // Mantemos o contexto no fim para o ConsoleLogger não tratá-lo como
    // mensagem separada e duplicar o log em JSON.
    if (typeof params[params.length - 1] === 'string') {
      return [...params.slice(0, -1), traceFields, params[params.length - 1]];
    }
    return [...params, traceFields];
  }

  log(message: any, ...optionalParams: any[]): void {
    super.log(message, ...this.withTrace(optionalParams));
  }

  error(message: any, ...optionalParams: any[]): void {
    super.error(message, ...this.withTrace(optionalParams));
  }

  warn(message: any, ...optionalParams: any[]): void {
    super.warn(message, ...this.withTrace(optionalParams));
  }

  debug(message: any, ...optionalParams: any[]): void {
    super.debug(message, ...this.withTrace(optionalParams));
  }

  verbose(message: any, ...optionalParams: any[]): void {
    super.verbose(message, ...this.withTrace(optionalParams));
  }

  fatal(message: any, ...optionalParams: any[]): void {
    super.fatal(message, ...this.withTrace(optionalParams));
  }
}
