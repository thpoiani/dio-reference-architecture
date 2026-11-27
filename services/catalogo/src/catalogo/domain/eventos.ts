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

export interface PublicadorEventos {
  publicar(evento: EventoProduto): Promise<void>;
}

export const PUBLICADOR_EVENTOS = Symbol('PUBLICADOR_EVENTOS');
