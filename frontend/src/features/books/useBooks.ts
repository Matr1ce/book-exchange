import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { booksApi, type SaveBookPayload } from "../../api/books.api";
import { useAuth } from "../../hooks/useAuth";
import type { Book, BooksQueryParams, PaginatedBooks } from "../../types";

export type { SaveBookPayload };

export const useBooks = (params: BooksQueryParams) => {
  return useQuery<PaginatedBooks>({
    queryKey: ["books", params],
    queryFn: () => booksApi.getAll(params),
    placeholderData: (previousData) => previousData,
  });
};

export const useBook = (id: string | number | undefined) => {
  return useQuery<Book>({
    queryKey: ["book", id],
    queryFn: () => booksApi.getById(id as string | number),
    enabled: Boolean(id),
  });
};

export const useMyBooks = () => {
  const { isAuthenticated } = useAuth();
  return useQuery<Book[]>({
    queryKey: ["my-books"],
    queryFn: booksApi.getMine,
    enabled: isAuthenticated,
  });
};

export const useCreateBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveBookPayload) => booksApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["books"] });
      void queryClient.invalidateQueries({ queryKey: ["my-books"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};

export const useUpdateBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SaveBookPayload }) =>
      booksApi.update(id, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["books"] });
      void queryClient.invalidateQueries({ queryKey: ["my-books"] });
      void queryClient.invalidateQueries({
        queryKey: ["book", String(variables.id)],
      });
    },
  });
};

export const useDeleteBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => booksApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["books"] });
      void queryClient.invalidateQueries({ queryKey: ["my-books"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};
