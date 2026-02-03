import { useMemo } from "react";
import { createBankApi } from "@/api/bank";
import { useAuth } from "@/state/auth/useAuth";

export function useBankApi() {
  const { accessToken } = useAuth();

  return useMemo(() => {
    return createBankApi({
      getAccessToken: () => accessToken
    });
  }, [accessToken]);
}

