import type {
  Agendamento, AgendamentoRequest, ConfiguracaoUsuario, ConfiguracaoUsuarioRequest,
  Customer, CustomerRequest, Expense, ExpenseRequest, LoginRequest, LoginResponse,
  Payment, PaymentRequest, RegisterRequest, RegisterResponse, RelatorioFinanceiro,
  Trip, TripRequest, UserRole, UserStatusUpdateRequest, Veiculo, VeiculoRequest,
} from "../types/api";
import { notifyDataRefresh } from "../utils/dataRefresh";
import { calculateDepreciationForTrip } from "../utils/profitEstimator";
import { buildDemoSession, DEMO_DRIVER_ID, type DemoState } from "./demoSeed";
import { getDemoProfileRole, getDemoState, setDemoProfileRole, updateDemoState } from "./demoStorage";

const now = () => new Date().toISOString();
const copy = <T,>(value: T): T => structuredClone(value);
const save = <T,>(fn: (state: DemoState) => T): T => {
  let result!: T;
  updateDemoState((state) => { result = fn(state); return state; });
  notifyDataRefresh();
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("servicego:demo-saved"));
  return result;
};
const withId = <T extends { id: number }>(items: T[], id: number, payload: Partial<T>) => {
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new Error("Registro não encontrado.");
  Object.assign(item, payload);
  return item;
};
const requireToken = (_token: string) => { /* Demo calls stay local; token exists only to preserve UI contracts. */ };

export const demoAuthApi = {
  async login(_payload: LoginRequest): Promise<LoginResponse> { return buildDemoSession(getDemoProfileRole()); },
  async register(_payload: RegisterRequest): Promise<RegisterResponse> { throw new Error("O cadastro de contas está desativado no ambiente de demonstração."); },
  async listUsers(token: string) { requireToken(token); return copy(getDemoState().users); },
  async updateUserStatus(token: string, id: number, payload: UserStatusUpdateRequest) {
    requireToken(token);
    return save<RegisterResponse>((state) => withId(state.users, id, payload));
  },
  async mePlan(_token: string) { return buildDemoSession(getDemoProfileRole()).plan; },
  async changePassword(_token: string, _current: string, _next: string) {
    throw new Error("A alteração de senha exige uma conta real e não está disponível na demonstração.");
  },
};

export const demoTripsApi = {
  async list(token: string) { requireToken(token); return copy(getDemoState().trips); },
  async create(token: string, payload: TripRequest) {
    requireToken(token);
    return save<Trip>((state) => {
      const id = state.nextIds.trip++;
      const customer = state.customers.find((entry) => entry.id === payload.customerId);
      const vehicle = state.vehicles.find((entry) => entry.id === payload.veiculoId);
      const trip: Trip = { ...payload, id, customerName: customer?.name ?? null, veiculoPlaca: vehicle?.placa ?? null, veiculoModelo: vehicle?.modelo ?? null, createdAt: now() };
      state.trips.unshift(trip); return trip;
    });
  },
  async update(token: string, id: number, payload: TripRequest) {
    requireToken(token);
    return save<Trip>((state) => {
      const previous = state.trips.find((entry) => entry.id === id);
      if (!previous) throw new Error("Viagem não encontrada.");
      const previousStatus = previous.status;
      const customer = state.customers.find((entry) => entry.id === payload.customerId);
      const vehicle = state.vehicles.find((entry) => entry.id === payload.veiculoId);
      const updated = withId(state.trips, id, { ...payload, customerName: customer?.name ?? null, veiculoPlaca: vehicle?.placa ?? null, veiculoModelo: vehicle?.modelo ?? null });
      if (payload.status === "CONCLUIDA" && previousStatus !== "CONCLUIDA" && Number(payload.tollAmount ?? 0) > 0) {
        const alreadyAdded = state.expenses.some((item) => item.tripId === id && item.category === "PEDAGIO");
        if (!alreadyAdded) state.expenses.unshift({ id: state.nextIds.expense++, tripId: id, veiculoId: payload.veiculoId, veiculoPlaca: vehicle?.placa ?? null, category: "PEDAGIO", amount: Number(payload.tollAmount), description: "Pedágio da viagem", occurredAt: payload.endAt ?? now() });
      }
      return updated;
    });
  },
  async remove(token: string, id: number) {
    requireToken(token);
    save<void>((state) => { state.trips = state.trips.filter((entry) => entry.id !== id); state.agendamentos = state.agendamentos.filter((entry) => entry.tripId !== id); state.payments = state.payments.filter((entry) => entry.tripId !== id); state.expenses = state.expenses.filter((entry) => entry.tripId !== id); return undefined; });
  },
};

export const demoCustomersApi = {
  async list(token: string) { requireToken(token); return copy(getDemoState().customers); },
  async create(token: string, payload: CustomerRequest) { requireToken(token); return save<Customer>((s) => { const item = { ...payload, id: s.nextIds.customer++, createdAt: now() }; s.customers.unshift(item); return item; }); },
  async update(token: string, id: number, payload: CustomerRequest) {
    requireToken(token);
    return save<Customer>((s) => {
      const customer = withId(s.customers, id, payload);
      s.trips.filter((trip) => trip.customerId === id).forEach((trip) => { trip.customerName = customer.name; });
      return customer;
    });
  },
  async remove(token: string, id: number) {
    requireToken(token);
    save<void>((s) => {
      s.customers = s.customers.filter((item) => item.id !== id);
      s.trips.filter((trip) => trip.customerId === id).forEach((trip) => { trip.customerId = null; trip.customerName = null; });
      s.payments.filter((payment) => payment.customerId === id).forEach((payment) => { payment.customerId = null; });
      return undefined;
    });
  },
};

export const demoVehiclesApi = {
  async list(token: string) { requireToken(token); return copy(getDemoState().vehicles); },
  async create(token: string, payload: VeiculoRequest) { requireToken(token); return save<Veiculo>((s) => { const item = { ...payload, id: s.nextIds.vehicle++, donoNome: s.users.find((u) => u.id === payload.donoUsuarioId)?.name ?? null }; s.vehicles.unshift(item); return item; }); },
  async update(token: string, id: number, payload: VeiculoRequest) { requireToken(token); return save<Veiculo>((s) => withId(s.vehicles, id, payload)); },
  async remove(token: string, id: number) { requireToken(token); save<void>((s) => { s.vehicles = s.vehicles.filter((item) => item.id !== id); return undefined; }); },
};

export const demoPaymentsApi = {
  async list(token: string) { requireToken(token); return copy(getDemoState().payments); },
  async create(token: string, payload: PaymentRequest) { requireToken(token); return save<Payment>((s) => { const item = { ...payload, id: s.nextIds.payment++ }; s.payments.unshift(item); return item; }); },
  async update(token: string, id: number, payload: PaymentRequest) { requireToken(token); return save<Payment>((s) => withId(s.payments, id, payload)); },
  async remove(token: string, id: number) { requireToken(token); save<void>((s) => { s.payments = s.payments.filter((item) => item.id !== id); return undefined; }); },
};

export const demoExpensesApi = {
  async list(token: string) { requireToken(token); return copy(getDemoState().expenses); },
  async create(token: string, payload: ExpenseRequest) { requireToken(token); return save<Expense>((s) => { const vehicle = s.vehicles.find((v) => v.id === payload.veiculoId); const item = { ...payload, id: s.nextIds.expense++, veiculoPlaca: vehicle?.placa ?? null }; s.expenses.unshift(item); return item; }); },
  async update(token: string, id: number, payload: ExpenseRequest) { requireToken(token); return save<Expense>((s) => { const vehicle = s.vehicles.find((v) => v.id === payload.veiculoId); return withId(s.expenses, id, { ...payload, veiculoPlaca: vehicle?.placa ?? null }); }); },
  async remove(token: string, id: number) { requireToken(token); save<void>((s) => { s.expenses = s.expenses.filter((item) => item.id !== id); return undefined; }); },
};

export const demoAgendamentosApi = {
  async list(token: string) { requireToken(token); return copy(getDemoState().agendamentos); },
  async create(token: string, payload: AgendamentoRequest) { requireToken(token); return save<Agendamento>((s) => { const item = { ...payload, id: s.nextIds.agendamento++, usuarioNome: s.users.find((u) => u.id === payload.usuarioId)?.name ?? null, criadoEm: now(), atualizadoEm: now() }; s.agendamentos.unshift(item); return item; }); },
  async update(token: string, id: number, payload: AgendamentoRequest) {
    requireToken(token);
    return save<Agendamento>((s) => {
      const previous = s.agendamentos.find((entry) => entry.id === id);
      const previousStatus = previous?.status;
      const updated = withId(s.agendamentos, id, { ...payload, atualizadoEm: now() });
      if (payload.status === "CONCLUIDO" && previousStatus !== "CONCLUIDO") {
        const trip = s.trips.find((entry) => entry.id === payload.tripId);
        if (trip) {
          trip.status = "CONCLUIDA";
          trip.endAt ??= payload.fimEm ?? now();
          if (Number(trip.tollAmount ?? 0) > 0 && !s.expenses.some((expense) => expense.tripId === trip.id && expense.category === "PEDAGIO")) {
            s.expenses.unshift({ id: s.nextIds.expense++, tripId: trip.id, veiculoId: trip.veiculoId, veiculoPlaca: trip.veiculoPlaca ?? null, category: "PEDAGIO", amount: Number(trip.tollAmount), description: "Pedágio da viagem", occurredAt: trip.endAt });
          }
        }
      }
      return updated;
    });
  },
  async remove(token: string, id: number) { requireToken(token); save<void>((s) => { s.agendamentos = s.agendamentos.filter((item) => item.id !== id); return undefined; }); },
};

export const demoConfigApi = {
  async get(_token: string, _id: number) { return copy(getDemoState().config); },
  async update(_token: string, id: number, payload: ConfiguracaoUsuarioRequest): Promise<ConfiguracaoUsuario> {
    return save<ConfiguracaoUsuario>((s) => { s.config = { ...s.config, ...payload, id: s.config.id, usuarioId: id }; return s.config; });
  },
};

export async function calculateDemoReport(params: { usuarioId: number; veiculoId?: number; inicio?: string; fim?: string }): Promise<RelatorioFinanceiro> {
  const state = getDemoState();
  const from = params.inicio ? new Date(params.inicio).getTime() : -Infinity;
  const to = params.fim ? new Date(params.fim).getTime() : Infinity;
  const trips = state.trips.filter((trip) => trip.status === "CONCLUIDA" && (!params.veiculoId || trip.veiculoId === params.veiculoId) && new Date(trip.startAt).getTime() >= from && new Date(trip.startAt).getTime() <= to);
  const tripIds = new Set(trips.map((trip) => trip.id));
  const expenses = state.expenses.filter((expense) => (!params.veiculoId || expense.veiculoId === params.veiculoId) && new Date(expense.occurredAt).getTime() >= from && new Date(expense.occurredAt).getTime() <= to);
  const revenue = state.payments.filter((payment) => payment.status === "PAGO" || payment.status === "PAGO_PARCIAL").filter((payment) => (!payment.tripId || tripIds.has(payment.tripId)) && (payment.paidAt ? new Date(payment.paidAt).getTime() >= from && new Date(payment.paidAt).getTime() <= to : tripIds.has(payment.tripId ?? -1))).reduce((sum, payment) => sum + payment.amount, 0);
  const distance = trips.reduce((sum, trip) => sum + Number(trip.distanceKm ?? 0) * 2, 0);
  const depreciation = trips.reduce((sum, trip) => {
    const minutes = trip.endAt ? Math.max(1, (new Date(trip.endAt).getTime() - new Date(trip.startAt).getTime()) / 60000) : 60;
    return sum + calculateDepreciationForTrip(state.config, Number(trip.distanceKm ?? 0) * 2, minutes);
  }, 0);
  const costs = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const variableCosts = costs;
  const profit = revenue - variableCosts - depreciation;
  return {
    usuarioId: params.usuarioId, veiculoId: params.veiculoId ?? null,
    periodoInicio: params.inicio ?? new Date(Math.min(...trips.map((t) => new Date(t.startAt).getTime()), Date.now())).toISOString(),
    periodoFim: params.fim ?? now(), totalCorridas: trips.length, kmTotal: distance,
    receitaTotal: revenue, custosVariaveisTotal: variableCosts, depreciacaoTotalPeriodo: depreciation,
    custoOperacionalTotal: variableCosts + depreciation,
    custoOperacionalPorKm: distance ? (variableCosts + depreciation) / distance : 0,
    lucroTotal: profit, lucroPorKm: distance ? profit / distance : 0,
    lucroPorCorrida: trips.length ? profit / trips.length : 0,
    lucroPorDia: profit / Math.max(1, new Set(trips.map((t) => t.startAt.slice(0, 10))).size),
    lucroPorMes: profit,
  };
}

export function demoSession(role: UserRole = getDemoProfileRole()) { setDemoProfileRole(role); return buildDemoSession(role); }
export { DEMO_DRIVER_ID };
