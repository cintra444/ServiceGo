import { apiRequest } from "./apiClient";
import { isDemoMode } from "../config/env";
import { demoAuthApi, demoAgendamentosApi, demoConfigApi, demoCustomersApi, demoExpensesApi, demoPaymentsApi, demoTripsApi, demoVehiclesApi, calculateDemoReport } from "../demo/demoApi";
import type {
  Agendamento,
  AgendamentoRequest,
  ConfiguracaoUsuario,
  ConfiguracaoUsuarioRequest,
  Customer,
  CustomerRequest,
  Expense,
  ExpenseRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  UserStatusUpdateRequest,
  Payment,
  PaymentRequest,
  RelatorioFinanceiro,
  Trip,
  TripRequest,
  Veiculo,
  VeiculoRequest,
} from "../types/api";

export const authApi = {
  login(payload: LoginRequest) {
    if (isDemoMode) return demoAuthApi.login(payload);
    return apiRequest<LoginResponse>("/api/auth/login", { method: "POST", body: payload });
  },
  register(payload: RegisterRequest) {
    if (isDemoMode) return demoAuthApi.register(payload);
    return apiRequest<RegisterResponse>("/api/auth/register", { method: "POST", body: payload });
  },
  listUsers(token: string) {
    if (isDemoMode) return demoAuthApi.listUsers(token);
    return apiRequest<RegisterResponse[]>("/api/auth/users", { token });
  },
  updateUserStatus(token: string, id: number, payload: UserStatusUpdateRequest) {
    if (isDemoMode) return demoAuthApi.updateUserStatus(token, id, payload);
    return apiRequest<RegisterResponse>(`/api/auth/users/${id}/status`, { method: "PUT", token, body: payload });
  },
  mePlan(token: string) {
    if (isDemoMode) return demoAuthApi.mePlan(token);
    return apiRequest<LoginResponse["plan"]>("/api/auth/me/plan", { token });
  },
  changePassword(token: string, currentPassword: string, newPassword: string) {
    if (isDemoMode) return demoAuthApi.changePassword(token, currentPassword, newPassword);
    return apiRequest<void>("/api/auth/change-password", {
      method: "POST",
      token,
      body: { currentPassword, newPassword },
    });
  },
};

export const tripsApi = {
  list(token: string) {
    if (isDemoMode) return demoTripsApi.list(token);
    return apiRequest<Trip[]>("/api/trips", { token });
  },
  create(token: string, payload: TripRequest) {
    if (isDemoMode) return demoTripsApi.create(token, payload);
    return apiRequest<Trip>("/api/trips", { method: "POST", token, body: payload });
  },
  update(token: string, id: number, payload: TripRequest) {
    if (isDemoMode) return demoTripsApi.update(token, id, payload);
    return apiRequest<Trip>(`/api/trips/${id}`, { method: "PUT", token, body: payload });
  },
  remove(token: string, id: number) {
    if (isDemoMode) return demoTripsApi.remove(token, id);
    return apiRequest<void>(`/api/trips/${id}`, { method: "DELETE", token });
  },
};

export const customersApi = {
  list(token: string) {
    if (isDemoMode) return demoCustomersApi.list(token);
    return apiRequest<Customer[]>("/api/customers", { token });
  },
  create(token: string, payload: CustomerRequest) {
    if (isDemoMode) return demoCustomersApi.create(token, payload);
    return apiRequest<Customer>("/api/customers", { method: "POST", token, body: payload });
  },
  update(token: string, id: number, payload: CustomerRequest) {
    if (isDemoMode) return demoCustomersApi.update(token, id, payload);
    return apiRequest<Customer>(`/api/customers/${id}`, { method: "PUT", token, body: payload });
  },
  remove(token: string, id: number) {
    if (isDemoMode) return demoCustomersApi.remove(token, id);
    return apiRequest<void>(`/api/customers/${id}`, { method: "DELETE", token });
  },
};

export const veiculosApi = {
  list(token: string) {
    if (isDemoMode) return demoVehiclesApi.list(token);
    return apiRequest<Veiculo[]>("/api/veiculos", { token });
  },
  create(token: string, payload: VeiculoRequest) {
    if (isDemoMode) return demoVehiclesApi.create(token, payload);
    return apiRequest<Veiculo>("/api/veiculos", { method: "POST", token, body: payload });
  },
  update(token: string, id: number, payload: VeiculoRequest) {
    if (isDemoMode) return demoVehiclesApi.update(token, id, payload);
    return apiRequest<Veiculo>(`/api/veiculos/${id}`, { method: "PUT", token, body: payload });
  },
  remove(token: string, id: number) {
    if (isDemoMode) return demoVehiclesApi.remove(token, id);
    return apiRequest<void>(`/api/veiculos/${id}`, { method: "DELETE", token });
  },
};

export const paymentsApi = {
  list(token: string) {
    if (isDemoMode) return demoPaymentsApi.list(token);
    return apiRequest<Payment[]>("/api/payments", { token });
  },
  create(token: string, payload: PaymentRequest) {
    if (isDemoMode) return demoPaymentsApi.create(token, payload);
    return apiRequest<Payment>("/api/payments", { method: "POST", token, body: payload });
  },
  update(token: string, id: number, payload: PaymentRequest) {
    if (isDemoMode) return demoPaymentsApi.update(token, id, payload);
    return apiRequest<Payment>(`/api/payments/${id}`, { method: "PUT", token, body: payload });
  },
  remove(token: string, id: number) {
    if (isDemoMode) return demoPaymentsApi.remove(token, id);
    return apiRequest<void>(`/api/payments/${id}`, { method: "DELETE", token });
  },
};

export const expensesApi = {
  list(token: string) {
    if (isDemoMode) return demoExpensesApi.list(token);
    return apiRequest<Expense[]>("/api/expenses", { token });
  },
  create(token: string, payload: ExpenseRequest) {
    if (isDemoMode) return demoExpensesApi.create(token, payload);
    return apiRequest<Expense>("/api/expenses", { method: "POST", token, body: payload });
  },
  update(token: string, id: number, payload: ExpenseRequest) {
    if (isDemoMode) return demoExpensesApi.update(token, id, payload);
    return apiRequest<Expense>(`/api/expenses/${id}`, { method: "PUT", token, body: payload });
  },
  remove(token: string, id: number) {
    if (isDemoMode) return demoExpensesApi.remove(token, id);
    return apiRequest<void>(`/api/expenses/${id}`, { method: "DELETE", token });
  },
};

export const agendamentosApi = {
  list(token: string) {
    if (isDemoMode) return demoAgendamentosApi.list(token);
    return apiRequest<Agendamento[]>("/api/agendamentos", { token });
  },
  create(token: string, payload: AgendamentoRequest) {
    if (isDemoMode) return demoAgendamentosApi.create(token, payload);
    return apiRequest<Agendamento>("/api/agendamentos", { method: "POST", token, body: payload });
  },
  update(token: string, id: number, payload: AgendamentoRequest) {
    if (isDemoMode) return demoAgendamentosApi.update(token, id, payload);
    return apiRequest<Agendamento>(`/api/agendamentos/${id}`, { method: "PUT", token, body: payload });
  },
  remove(token: string, id: number) {
    if (isDemoMode) return demoAgendamentosApi.remove(token, id);
    return apiRequest<void>(`/api/agendamentos/${id}`, { method: "DELETE", token });
  },
};

export const configuracaoApi = {
  get(token: string, usuarioId: number) {
    if (isDemoMode) return demoConfigApi.get(token, usuarioId);
    return apiRequest<ConfiguracaoUsuario>(`/api/configuracoes-usuario/${usuarioId}`, { token });
  },
  update(token: string, usuarioId: number, payload: ConfiguracaoUsuarioRequest) {
    if (isDemoMode) return demoConfigApi.update(token, usuarioId, payload);
    return apiRequest<ConfiguracaoUsuario>(`/api/configuracoes-usuario/${usuarioId}`, {
      method: "PUT",
      token,
      body: payload,
    });
  },
};

interface RelatorioFinanceiroParams {
  usuarioId: number;
  veiculoId?: number;
  inicio?: string;
  fim?: string;
}

export const relatoriosApi = {
  financeiro(token: string, params: RelatorioFinanceiroParams) {
    if (isDemoMode) return calculateDemoReport(params);
    const query = new URLSearchParams({
      usuarioId: String(params.usuarioId),
    });
    if (params.veiculoId !== undefined) {
      query.set("veiculoId", String(params.veiculoId));
    }
    if (params.inicio) {
      query.set("inicio", params.inicio);
    }
    if (params.fim) {
      query.set("fim", params.fim);
    }
    return apiRequest<RelatorioFinanceiro>(`/api/relatorios/financeiro?${query.toString()}`, { token });
  },
};
