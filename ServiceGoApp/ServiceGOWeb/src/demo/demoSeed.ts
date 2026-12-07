import type {
  Agendamento,
  ConfiguracaoUsuario,
  Customer,
  Expense,
  LoginResponse,
  Payment,
  RegisterResponse,
  Trip,
  UserRole,
  Veiculo,
} from "../types/api";

export const DEMO_STORAGE_VERSION = 1;

export interface DemoState {
  version: number;
  nextIds: {
    trip: number;
    customer: number;
    vehicle: number;
    payment: number;
    expense: number;
    agendamento: number;
    user: number;
  };
  users: RegisterResponse[];
  customers: Customer[];
  vehicles: Veiculo[];
  trips: Trip[];
  payments: Payment[];
  expenses: Expense[];
  agendamentos: Agendamento[];
  config: ConfiguracaoUsuario;
}

export const DEMO_DRIVER_ID = 101;
export const DEMO_ADMIN_ID = 102;

function formatLocalIso(date: Date): string {
  return date.toISOString();
}

/**
 * Gera datas determinísticas ancoradas no dia e mês correntes para que
 * o Painel ("Corridas hoje", "Receita do mês", "Despesas do mês") e o
 * Relatório Financeiro de 30 dias sempre exibam dados coerentes.
 */
function buildDeterministicDates() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();

  const atToday = (hour: number, minute: number) =>
    formatLocalIso(new Date(year, month, today, hour, minute, 0, 0));

  const atSameMonthDay = (preferredDaysBack: number, hour: number, minute: number) => {
    const day = today > preferredDaysBack ? today - preferredDaysBack : 1;
    return formatLocalIso(new Date(year, month, day, hour, minute, 0, 0));
  };

  const atDaysOffset = (daysOffset: number, hour: number, minute: number) =>
    formatLocalIso(new Date(year, month, today + daysOffset, hour, minute, 0, 0));

  return {
    todayMorningStart: atToday(7, 45),
    todayMorningEnd: atToday(8, 35),
    todayAfternoonStart: atToday(14, 15),
    trip3Start: atSameMonthDay(1, 9, 0),
    trip3End: atSameMonthDay(1, 9, 45),
    trip4Start: atSameMonthDay(2, 16, 20),
    trip4End: atSameMonthDay(2, 16, 55),
    trip5Start: atSameMonthDay(4, 10, 0),
    trip5End: atSameMonthDay(4, 11, 30),
    trip6Start: atDaysOffset(1, 10, 30),
    trip6End: atDaysOffset(1, 12, 10),
    payment5Due: atDaysOffset(5, 18, 0),
    fuel1Date: atSameMonthDay(1, 18, 10),
    fuel2Date: atSameMonthDay(3, 19, 5),
    maintDate: atSameMonthDay(5, 11, 20),
    foodDate: atToday(12, 30),
    waterDate: atSameMonthDay(2, 8, 15),
    trialEndsAt: atDaysOffset(22, 23, 59),
    subEndsAt: atDaysOffset(28, 23, 59),
    userCreatedBase: atDaysOffset(-25, 9, 0),
  };
}

export function buildDemoSession(role: UserRole = "MOTORISTA"): LoginResponse {
  const dates = buildDeterministicDates();
  const isAdmin = role === "ADMINISTRADOR";
  return {
    token: isAdmin ? "demo-token-admin" : "demo-token-motorista",
    tokenType: "Bearer",
    email: isAdmin ? "admin@demo.servicego.app" : "motorista@demo.servicego.app",
    role: isAdmin ? "ROLE_ADMINISTRADOR" : "ROLE_MOTORISTA",
    userId: DEMO_DRIVER_ID,
    plan: {
      type: "PRO",
      status: "ACTIVE",
      source: "MANUAL",
      trialEndsAt: dates.trialEndsAt,
      subscriptionEndsAt: dates.subEndsAt,
    },
  };
}

export function createInitialDemoState(): DemoState {
  const d = buildDeterministicDates();

  const users: RegisterResponse[] = [
    {
      id: DEMO_DRIVER_ID,
      name: "Carlos Eduardo Mendes",
      email: "motorista@demo.servicego.app",
      role: "MOTORISTA",
      active: true,
      createdAt: d.userCreatedBase,
      plan: {
        type: "PRO",
        status: "ACTIVE",
        source: "MANUAL",
        trialEndsAt: d.trialEndsAt,
        subscriptionEndsAt: d.subEndsAt,
      },
    },
    {
      id: DEMO_ADMIN_ID,
      name: "Marina Albuquerque",
      email: "admin@demo.servicego.app",
      role: "ADMINISTRADOR",
      active: true,
      createdAt: d.userCreatedBase,
      plan: {
        type: "PRO",
        status: "ACTIVE",
        source: "MANUAL",
        trialEndsAt: null,
        subscriptionEndsAt: d.subEndsAt,
      },
    },
    {
      id: 103,
      name: "Rafael Costa",
      email: "rafael.costa@demo.servicego.app",
      role: "MOTORISTA",
      active: true,
      createdAt: d.trip5Start,
      plan: {
        type: "PRO",
        status: "TRIAL",
        source: "GOOGLE",
        trialEndsAt: d.trialEndsAt,
        subscriptionEndsAt: null,
      },
    },
    {
      id: 104,
      name: "Juliana Ferreira",
      email: "juliana.f@demo.servicego.app",
      role: "MOTORISTA",
      active: true,
      createdAt: d.trip4Start,
      plan: {
        type: "FREE",
        status: "EXPIRED",
        source: "MANUAL",
        trialEndsAt: d.userCreatedBase,
        subscriptionEndsAt: null,
      },
    },
    {
      id: 105,
      name: "Bruno Oliveira",
      email: "bruno.oliveira@demo.servicego.app",
      role: "MOTORISTA",
      active: false,
      createdAt: d.trip3Start,
      plan: {
        type: "FREE",
        status: "CANCELED",
        source: "APPLE",
        trialEndsAt: null,
        subscriptionEndsAt: null,
      },
    },
  ];

  const vehicles: Veiculo[] = [
    {
      id: 1,
      modelo: "Toyota Corolla XEi 2.0",
      placa: "BRA4E21",
      ano: 2023,
      cor: "Prata",
      ativo: true,
      kmAtual: 48250,
      donoUsuarioId: DEMO_DRIVER_ID,
      donoNome: "Carlos Eduardo Mendes",
    },
    {
      id: 2,
      modelo: "Chevrolet Spin Premier 1.8",
      placa: "SGO7A19",
      ano: 2022,
      cor: "Branco",
      ativo: true,
      kmAtual: 63900,
      donoUsuarioId: DEMO_DRIVER_ID,
      donoNome: "Carlos Eduardo Mendes",
    },
  ];

  const customers: Customer[] = [
    {
      id: 1,
      name: "Fernanda Lima",
      phone: "(11) 98412-3310",
      email: "fernanda.lima@exemplo.com",
      notes: "Executiva - traslados recorrentes para Guarulhos e Viracopos",
      createdAt: d.userCreatedBase,
    },
    {
      id: 2,
      name: "Roberto Vasconcelos",
      phone: "(11) 97220-8845",
      email: "roberto.v@exemplo.com",
      notes: "Prefere pagamento via Pix com envio de comprovante",
      createdAt: d.userCreatedBase,
    },
    {
      id: 3,
      name: "Agência Horizonte Eventos",
      phone: "(11) 99104-5520",
      email: "operacoes@horizonte.exemplo.com",
      notes: "Faturamento corporativo para traslados de palestrantes",
      createdAt: d.userCreatedBase,
    },
    {
      id: 4,
      name: "Patrícia Souza",
      phone: "(11) 96331-1904",
      email: "patricia.souza@exemplo.com",
      notes: "Viagens intermunicipais programadas para o litoral",
      createdAt: d.userCreatedBase,
    },
  ];

  const trips: Trip[] = [
    {
      id: 1,
      customerId: 1,
      customerName: "Fernanda Lima",
      veiculoId: 1,
      veiculoPlaca: "BRA4E21",
      veiculoModelo: "Toyota Corolla XEi 2.0",
      tripType: "TRASLADO_AEROPORTO",
      status: "CONCLUIDA",
      origin: "Av. Paulista, 1578 - São Paulo",
      destination: "Aeroporto de Guarulhos (GRU)",
      appPlatform: null,
      startAt: d.todayMorningStart,
      endAt: d.todayMorningEnd,
      distanceKm: 32.5,
      estimatedAmount: 165,
      actualAmount: 175,
      tollAmount: 14.8,
      fuelType: "FLEX",
      fuelPrice: 5.89,
      fuelEfficiencyKmLiter: 11.4,
      notes: "Aeroporto: Terminal 2 - Embarque prioritário",
      createdAt: d.todayMorningStart,
    },
    {
      id: 2,
      customerId: 2,
      customerName: "Roberto Vasconcelos",
      veiculoId: 1,
      veiculoPlaca: "BRA4E21",
      veiculoModelo: "Toyota Corolla XEi 2.0",
      tripType: "INTERMUNICIPAL",
      status: "EM_ANDAMENTO",
      origin: "Pinheiros - São Paulo",
      destination: "Centro - Campinas",
      appPlatform: null,
      startAt: d.todayAfternoonStart,
      endAt: null,
      distanceKm: 96,
      estimatedAmount: 340,
      actualAmount: null,
      tollAmount: 36.4,
      fuelType: "FLEX",
      fuelPrice: 5.89,
      fuelEfficiencyKmLiter: 11.4,
      notes: "Cidade de destino: Campinas | Retorno previsto para o fim da tarde",
      createdAt: d.todayAfternoonStart,
    },
    {
      id: 3,
      customerId: 3,
      customerName: "Agência Horizonte Eventos",
      veiculoId: 2,
      veiculoPlaca: "SGO7A19",
      veiculoModelo: "Chevrolet Spin Premier 1.8",
      tripType: "LOCAL_ESPECIFICO",
      status: "CONCLUIDA",
      origin: "Hotel Grand Hyatt - Brooklin",
      destination: "São Paulo Expo",
      appPlatform: null,
      startAt: d.trip3Start,
      endAt: d.trip3End,
      distanceKm: 18,
      estimatedAmount: 120,
      actualAmount: 130,
      tollAmount: 0,
      fuelType: "FLEX",
      fuelPrice: 5.79,
      fuelEfficiencyKmLiter: 9.8,
      notes: "Nome do local: Pavilhão Principal",
      createdAt: d.trip3Start,
    },
    {
      id: 4,
      customerId: null,
      customerName: null,
      veiculoId: 1,
      veiculoPlaca: "BRA4E21",
      veiculoModelo: "Toyota Corolla XEi 2.0",
      tripType: "CORRIDA_APP",
      status: "CONCLUIDA",
      origin: "Aeroporto de Congonhas (CGH)",
      destination: "Av. Brigadeiro Faria Lima, 3477",
      appPlatform: "Uber Black",
      startAt: d.trip4Start,
      endAt: d.trip4End,
      distanceKm: 12.4,
      estimatedAmount: 68,
      actualAmount: 74.5,
      tollAmount: 0,
      fuelType: "FLEX",
      fuelPrice: 5.89,
      fuelEfficiencyKmLiter: 11.4,
      notes: "Dinâmico 1.2x no horário de pico",
      createdAt: d.trip4Start,
    },
    {
      id: 5,
      customerId: 4,
      customerName: "Patrícia Souza",
      veiculoId: 2,
      veiculoPlaca: "SGO7A19",
      veiculoModelo: "Chevrolet Spin Premier 1.8",
      tripType: "INTERMUNICIPAL",
      status: "CONCLUIDA",
      origin: "Santana - São Paulo",
      destination: "Gonzaga - Santos",
      appPlatform: null,
      startAt: d.trip5Start,
      endAt: d.trip5End,
      distanceKm: 78,
      estimatedAmount: 320,
      actualAmount: 320,
      tollAmount: 38.2,
      fuelType: "FLEX",
      fuelPrice: 5.79,
      fuelEfficiencyKmLiter: 9.8,
      notes: "Cidade de destino: Santos | Pagamento combinado em 2 parcelas",
      createdAt: d.trip5Start,
    },
    {
      id: 6,
      customerId: 1,
      customerName: "Fernanda Lima",
      veiculoId: 1,
      veiculoPlaca: "BRA4E21",
      veiculoModelo: "Toyota Corolla XEi 2.0",
      tripType: "TRASLADO_AEROPORTO",
      status: "AGENDADA",
      origin: "Jardins - São Paulo",
      destination: "Aeroporto de Viracopos (VCP)",
      appPlatform: null,
      startAt: d.trip6Start,
      endAt: d.trip6End,
      distanceKm: 98,
      estimatedAmount: 360,
      actualAmount: null,
      tollAmount: 32,
      fuelType: "FLEX",
      fuelPrice: 5.89,
      fuelEfficiencyKmLiter: 11.4,
      notes: "Aeroporto: Viracopos | Chegar com 15 min de antecedência",
      createdAt: d.todayMorningStart,
    },
  ];

  const payments: Payment[] = [
    {
      id: 1,
      tripId: 1,
      customerId: 1,
      method: "PIX",
      status: "PAGO",
      amount: 175,
      pagamentoParcial: false,
      numeroParcela: null,
      paidAt: d.todayMorningEnd,
      dueAt: null,
      referenceCode: "PIX-2026-001",
      notes: "Pagamento imediato após desembarque em GRU",
    },
    {
      id: 2,
      tripId: 3,
      customerId: 3,
      method: "TRANSFERENCIA",
      status: "PAGO",
      amount: 130,
      pagamentoParcial: false,
      numeroParcela: null,
      paidAt: d.trip3End,
      dueAt: null,
      referenceCode: "TED-HOR-042",
      notes: "Repasse corporativo Horizonte Eventos",
    },
    {
      id: 3,
      tripId: 4,
      customerId: null,
      method: "CARTAO_CREDITO",
      status: "PAGO",
      amount: 74.5,
      pagamentoParcial: false,
      numeroParcela: null,
      paidAt: d.trip4End,
      dueAt: null,
      referenceCode: "APP-UB-8821",
      notes: "Repasse plataforma Uber Black",
    },
    {
      id: 4,
      tripId: 5,
      customerId: 4,
      method: "PIX",
      status: "PAGO_PARCIAL",
      amount: 160,
      pagamentoParcial: true,
      numeroParcela: 1,
      paidAt: d.trip5End,
      dueAt: null,
      referenceCode: "PIX-SAN-01",
      notes: "Entrada de 50% da viagem a Santos",
    },
    {
      id: 5,
      tripId: 5,
      customerId: 4,
      method: "PIX",
      status: "PENDENTE",
      amount: 160,
      pagamentoParcial: true,
      numeroParcela: 2,
      paidAt: null,
      dueAt: d.payment5Due,
      referenceCode: "PIX-SAN-02",
      notes: "Segunda parcela agendada",
    },
  ];

  const expenses: Expense[] = [
    {
      id: 1,
      tripId: 1,
      veiculoId: 1,
      veiculoPlaca: "BRA4E21",
      category: "PEDAGIO",
      amount: 14.8,
      description: "Pedágio gerado automaticamente ao concluir corrida",
      occurredAt: d.todayMorningEnd,
    },
    {
      id: 2,
      tripId: null,
      veiculoId: 1,
      veiculoPlaca: "BRA4E21",
      category: "ALIMENTACAO",
      amount: 38.9,
      description: "Almoço entre corridas",
      occurredAt: d.foodDate,
    },
    {
      id: 3,
      tripId: null,
      veiculoId: 1,
      veiculoPlaca: "BRA4E21",
      category: "COMBUSTIVEL",
      amount: 210,
      description: "Abastecimento completo - Posto Ipiranga",
      occurredAt: d.fuel1Date,
    },
    {
      id: 4,
      tripId: 3,
      veiculoId: 2,
      veiculoPlaca: "SGO7A19",
      category: "ESTACIONAMENTO",
      amount: 28,
      description: "Estacionamento evento São Paulo Expo",
      occurredAt: d.trip3End,
    },
    {
      id: 5,
      tripId: null,
      veiculoId: 1,
      veiculoPlaca: "BRA4E21",
      category: "AGUA",
      amount: 22,
      description: "Fardo de água mineral para passageiros",
      occurredAt: d.waterDate,
    },
    {
      id: 6,
      tripId: null,
      veiculoId: 2,
      veiculoPlaca: "SGO7A19",
      category: "COMBUSTIVEL",
      amount: 185.5,
      description: "Abastecimento - Posto Shell",
      occurredAt: d.fuel2Date,
    },
    {
      id: 7,
      tripId: 5,
      veiculoId: 2,
      veiculoPlaca: "SGO7A19",
      category: "PEDAGIO",
      amount: 38.2,
      description: "Pedágio gerado automaticamente ao concluir corrida",
      occurredAt: d.trip5End,
    },
    {
      id: 8,
      tripId: null,
      veiculoId: 1,
      veiculoPlaca: "BRA4E21",
      category: "MANUTENCAO",
      amount: 145,
      description: "Alinhamento e balanceamento preventivo",
      occurredAt: d.maintDate,
    },
  ];

  const agendamentos: Agendamento[] = [
    {
      id: 1,
      tripId: 6,
      usuarioId: DEMO_DRIVER_ID,
      usuarioNome: "Carlos Eduardo Mendes",
      titulo: "Viagem: Jardins - São Paulo -> Aeroporto de Viracopos (VCP)",
      descricao: "Tipo: TRASLADO_AEROPORTO",
      localEvento: "Aeroporto de Viracopos (VCP)",
      inicioEm: d.trip6Start,
      fimEm: d.trip6End,
      fusoHorario: "America/Sao_Paulo",
      lembreteMinutos: 30,
      idEventoExterno: null,
      status: "AGENDADO",
      criadoEm: d.todayMorningStart,
      atualizadoEm: d.todayMorningStart,
    },
    {
      id: 2,
      tripId: 2,
      usuarioId: DEMO_DRIVER_ID,
      usuarioNome: "Carlos Eduardo Mendes",
      titulo: "Viagem: Pinheiros - São Paulo -> Centro - Campinas",
      descricao: "Tipo: INTERMUNICIPAL",
      localEvento: "Centro - Campinas",
      inicioEm: d.todayAfternoonStart,
      fimEm: null,
      fusoHorario: "America/Sao_Paulo",
      lembreteMinutos: 30,
      idEventoExterno: null,
      status: "AGENDADO",
      criadoEm: d.todayAfternoonStart,
      atualizadoEm: d.todayAfternoonStart,
    },
    {
      id: 3,
      tripId: 1,
      usuarioId: DEMO_DRIVER_ID,
      usuarioNome: "Carlos Eduardo Mendes",
      titulo: "Viagem: Av. Paulista, 1578 - São Paulo -> Aeroporto de Guarulhos (GRU)",
      descricao: "Tipo: TRASLADO_AEROPORTO",
      localEvento: "Aeroporto de Guarulhos (GRU)",
      inicioEm: d.todayMorningStart,
      fimEm: d.todayMorningEnd,
      fusoHorario: "America/Sao_Paulo",
      lembreteMinutos: 30,
      idEventoExterno: null,
      status: "CONCLUIDO",
      criadoEm: d.todayMorningStart,
      atualizadoEm: d.todayMorningEnd,
    },
  ];

  const config: ConfiguracaoUsuario = {
    id: 1,
    usuarioId: DEMO_DRIVER_ID,
    sincronizarCalendario: true,
    lembreteAtivo: true,
    minutosAntecedenciaLembrete: 30,
    fusoHorario: "America/Sao_Paulo",
    depreciacaoModo: "MANUAL",
    depreciacaoAlocacao: "POR_KM",
    valorAtualVeiculo: null,
    valorEstimadoVeiculo: null,
    kmBaseDepreciacao: null,
    mesesBaseDepreciacao: null,
    anosBaseDepreciacao: null,
    valorManualPorKm: 0.22,
    valorManualMensal: null,
    valorManualAnual: null,
    fuelType: "FLEX",
    fuelPrice: 5.89,
    fuelEfficiencyKmLiter: 11.4,
  };

  return {
    version: DEMO_STORAGE_VERSION,
    nextIds: {
      trip: 7,
      customer: 5,
      vehicle: 3,
      payment: 6,
      expense: 9,
      agendamento: 4,
      user: 106,
    },
    users,
    customers,
    vehicles,
    trips,
    payments,
    expenses,
    agendamentos,
    config,
  };
}
