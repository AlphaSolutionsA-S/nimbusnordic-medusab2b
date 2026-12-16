import { FetchError } from "@medusajs/js-sdk";
import {
  AdminCreateEmployee,
  AdminEmployeeResponse,
  AdminEmployeesResponse,
  AdminUpdateEmployee,
} from "../../../types";
import {
  QueryKey,
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";
import { sdk } from "../../lib/client";
import { queryKeysFactory } from "../../lib/query-key-factory";
import { companyQueryKey } from "./companies";

export const employeeQueryKey = queryKeysFactory("employee");

export const useEmployees = (
  companyId: string,
  query?: Record<string, any>,
  options?: UseQueryOptions<
    AdminEmployeesResponse,
    FetchError,
    AdminEmployeesResponse,
    QueryKey
  >
) => {
  const filterQuery = new URLSearchParams(query).toString();

  const fetchEmployees = async () =>
    sdk.client.fetch<AdminEmployeesResponse>(
      `/admin/companies/${companyId}/employees${
        filterQuery ? `?${filterQuery}` : ""
      }`,
      {
        method: "GET",
      }
    );

  return useQuery({
    queryKey: employeeQueryKey.list(companyId),
    queryFn: fetchEmployees,
    ...options,
  });
};

export const useCreateEmployee = (
  companyId: string,
  options?: UseMutationOptions<
    AdminEmployeeResponse,
    FetchError,
    AdminCreateEmployee
  >
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (employee: AdminCreateEmployee) =>
      sdk.client.fetch<AdminEmployeeResponse>(
        `/admin/companies/${companyId}/employees`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: employee,
        }
      ),
    onSuccess: (data: any, variables: any, onMutateResult: any, context: any) => {
      queryClient.invalidateQueries({
        queryKey: employeeQueryKey.list(companyId),
      });
      queryClient.invalidateQueries({
        queryKey: companyQueryKey.detail(companyId),
      });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useUpdateEmployee = (
  companyId: string,
  employeeId: string,
  options?: UseMutationOptions<
    AdminEmployeeResponse,
    FetchError,
    AdminUpdateEmployee
  >
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (employee: AdminUpdateEmployee) =>
      sdk.client.fetch<AdminEmployeeResponse>(
        `/admin/companies/${companyId}/employees/${employeeId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: employee,
        }
      ),
    onSuccess: (data: any, variables: any, onMutateResult: any, context: any) => {
      queryClient.invalidateQueries({
        queryKey: employeeQueryKey.detail(employeeId),
      });
      queryClient.invalidateQueries({
        queryKey: employeeQueryKey.list(companyId),
      });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useDeleteEmployee = (
  companyId: string,
  options?: UseMutationOptions<
    void,
    FetchError,
    { employeeId: string; delete_customer_account: boolean }
  >
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      variables: { employeeId: string; delete_customer_account: boolean }
    ) =>
      sdk.client.fetch<void>(
        `/admin/companies/${companyId}/employees/${variables.employeeId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: {
            delete_customer_account: variables.delete_customer_account,
          },
        }
      ),
    onSuccess: (data: any, variables: any, onMutateResult: any, context: any) => {
      queryClient.invalidateQueries({
        queryKey: employeeQueryKey.list(companyId),
      });
      queryClient.invalidateQueries({
        queryKey: companyQueryKey.detail(companyId),
      });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};
