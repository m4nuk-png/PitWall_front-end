// Tipos das respostas da PitWall API (ver /docs no back-end).

export type Perfil = "ADMIN" | "ENGENHEIRO";

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
  criadoEm?: string;
}

export interface LoginResposta {
  token: string;
  tipo: "Bearer";
  expiraEm: string;
  usuario: Usuario;
}

export interface Pagina<T> {
  conteudo: T[];
  pagina: number;
  tamanho: number;
  totalElementos: number;
  totalPaginas: number;
}

export interface Equipe {
  id: number;
  nome: string;
  paisSede: string;
  chefeEquipe: string;
  unidadePotencia: string;
}

export interface Piloto {
  id: number;
  equipeId: number;
  nome: string;
  sigla: string;
  numero: number;
  nacionalidade: string;
  dataNascimento: string;
}

export interface Circuito {
  id: number;
  nome: string;
  pais: string;
  cidade: string;
  extensaoM: number;
  numeroCurvas: number;
}

export type StatusCorrida = "AGENDADA" | "EM_ANDAMENTO" | "FINALIZADA";

export interface Corrida {
  id: number;
  circuitoId: number;
  nome: string;
  temporada: number;
  rodada: number;
  dataCorrida: string;
  totalVoltas: number;
  status: StatusCorrida;
}

export interface Composto {
  id: number;
  nome: NomeComposto;
  cor: string;
  tipo: "SLICK" | "CHUVA";
}

export type NomeComposto = "SOFT" | "MEDIUM" | "HARD" | "INTERMEDIATE" | "WET";

export interface Participacao {
  pilotoId: number;
  sigla: string;
  nome: string;
  equipe: string;
  posicaoLargada: number;
  posicaoFinal: number | null;
  statusFinal: string | null;
}

export interface Volta {
  id: number;
  pilotoId: number;
  sigla: string;
  numero: number;
  setor1Ms: number;
  setor2Ms: number;
  setor3Ms: number;
  tempoVoltaMs: number;
  composto: NomeComposto;
  idadePneu: number;
  pitStop: boolean;
}

export interface EstoquePneu {
  pilotoId: number;
  sigla: string;
  compostoId: number;
  composto: NomeComposto;
  cor: string;
  jogosDisponiveis: number;
}

export interface PitStopResposta {
  corridaId: number;
  pilotoId: number;
  volta: number;
  compostoMontado: NomeComposto;
  jogosRestantes: number;
}

export interface RitmoComposto {
  composto: NomeComposto;
  voltas: number;
  ritmoMedioMs: number;
  degradacaoMsPorVolta: number | string | null;
}

export interface AnalisePiloto {
  pilotoId: number;
  sigla: string;
  nome: string;
  equipe: string;
  voltasRepresentativas: number;
  melhorVoltaMs: number;
  melhorVoltaNumero: number;
  ritmoMedioMs: number;
  consistenciaDesvioMs: number | null;
  melhorSetor1Ms: number;
  melhorSetor2Ms: number;
  melhorSetor3Ms: number;
  voltaIdealMs: number;
  gapParaMelhorMs: number;
  tempoPerdidoVsIdealMs: number;
  ritmoPorComposto: RitmoComposto[];
}

export interface Analise {
  corridaId: number;
  criterio: string;
  voltaMaisRapida: { pilotoId: number; sigla: string; tempoMs: number; volta: number } | null;
  voltaIdealDaCorridaMs: number | null;
  pilotos: AnalisePiloto[];
}

export interface ErroApi {
  status: number;
  erro: string;
  mensagem: string;
  caminho: string;
  timestamp: string;
  detalhes?: unknown;
}
