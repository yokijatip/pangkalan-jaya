import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { createRow, deleteRow, getRows, updateRow } from './service';
import type { Resource } from './types';

export const erpQueries = {
  all: () => ['erp'] as const,
  list: <R extends Resource>(resource: R) =>
    queryOptions({
      queryKey: [...erpQueries.all(), resource] as const,
      queryFn: () => getRows(resource)
    })
};

export const erpMutations = {
  save: (resource: Resource, id?: number) =>
    mutationOptions({
      mutationFn: (values: unknown) =>
        id === undefined ? createRow(resource, values) : updateRow(resource, id, values)
    }),
  delete: (resource: Resource) =>
    mutationOptions({ mutationFn: (id: number) => deleteRow(resource, id) })
};
