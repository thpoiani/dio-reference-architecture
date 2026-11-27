export type FatoProduto =
  | 'produto-criado'
  | 'produto-atualizado'
  | 'relacionamento-alterado';

export type EventoProduto = {
  fato: FatoProduto;
  produtoId: string;
  categoriaId?: string;
  relacionadoId?: string;
  nome?: string;
  disponivel?: boolean;
  ocorridoEm: string;
};

export type DadosEventoProduto = Omit<EventoProduto, 'ocorridoEm'>;

export function eventoProduto(dados: DadosEventoProduto): EventoProduto {
  return { ...dados, ocorridoEm: new Date().toISOString() };
}

const PREFIXO_TIPO = 'io.dio.catalogo.produto.v1';
const SUFIXOS: Record<FatoProduto, string> = {
  'produto-criado': 'criado',
  'produto-atualizado': 'atualizado',
  'relacionamento-alterado': 'relacionamento-alterado',
};

export function tipoEventoProduto(fato: FatoProduto): string {
  return `${PREFIXO_TIPO}.${SUFIXOS[fato]}`;
}

export interface PublicadorEventos {
  publicar(evento: EventoProduto): Promise<void>;
}

export const PUBLICADOR_EVENTOS = Symbol('PUBLICADOR_EVENTOS');
