import type { ReactNode } from "react";

export function QueryState<T>({ query, children }: {
  query: { data?: T; isPending: boolean; error: Error | null };
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <p className="text-muted">بيحمل...</p>;
  if (query.error) return <p role="alert" className="text-destructive">{query.error.message}</p>;
  return children(query.data as T);
}
