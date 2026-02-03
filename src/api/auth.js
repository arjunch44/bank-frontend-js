import { z } from "zod";
import axios from "axios";

import { env } from "@/utils/env";

const RegisterResponseSchema = z.object({
  id: z.string().or(z.number()).optional(),
  email: z.string().email().optional()
});

const LoginResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string().optional()
});

export const authApi = {
  async register(payload) {
    const res = await axios.post(`${env.VITE_API_BASE_URL}/auth/register`, payload, {
      headers: { "Content-Type": "application/json" }
    });
    return RegisterResponseSchema.passthrough().parse(res.data);
  },
  async login(payload) {
    const res = await axios.post(`${env.VITE_API_BASE_URL}/auth/login`, payload, {
      headers: { "Content-Type": "application/json" }
    });
    return LoginResponseSchema.parse(res.data);
  }
};

