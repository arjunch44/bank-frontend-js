import { createHttpClient } from "@/api/http";
import { z } from "zod";

// Schemas are intentionally permissive because backend DB/models may evolve.
const AccountSchema = z
  .object({
    id: z.string().or(z.number()),
    account_number: z.string().optional(),
    account_type: z.string().optional(),
    balance: z.number().optional(),
    currency: z.string().optional(),
    status: z.string().optional()
  })
  .passthrough();

const TransactionSchema = z
  .object({
    id: z.string().or(z.number()),
    type: z.string().optional(),
    amount: z.number().optional(),
    currency: z.string().optional(),
    from_account_id: z.string().or(z.number()).optional(),
    to_account_id: z.string().or(z.number()).optional(),
    created_at: z.string().optional(),
    status: z.string().optional()
  })
  .passthrough();

export function createBankApi({ getAccessToken }) {
  const http = createHttpClient({ getAccessToken });

  return {
    async health() {
      const res = await http.get("/health");
      return res.data;
    },

    async createAccount(payload) {
      const res = await http.post("/accounts", payload);
      return AccountSchema.parse(res.data);
    },

    async listAccounts() {
      const res = await http.get("/accounts");
      return z.array(AccountSchema).parse(res.data);
    },

    async getAccount(accountId) {
      const res = await http.get(`/accounts/${encodeURIComponent(accountId)}`);
      return AccountSchema.parse(res.data);
    },

    async updateAccount(accountId, payload) {
      const res = await http.patch(`/accounts/${encodeURIComponent(accountId)}`, payload);
      return AccountSchema.parse(res.data);
    },

    async createTransaction(payload) {
      const res = await http.post("/transactions", payload);
      return TransactionSchema.parse(res.data);
    },

    async getTransaction(transactionId) {
      const res = await http.get(`/transactions/${encodeURIComponent(transactionId)}`);
      return TransactionSchema.parse(res.data);
    },

    async listTransactionsForAccount(accountId) {
      const res = await http.get(`/transactions/account/${encodeURIComponent(accountId)}`);
      return z.array(TransactionSchema).parse(res.data);
    }
  };
}

