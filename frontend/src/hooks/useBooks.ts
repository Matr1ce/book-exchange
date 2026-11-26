import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { api } from "../lib/api";
import type {
  Book,
  BooksQueryParams,
  ExchangeResponse,
  PaginatedBooks,
} from "../types";

export interface SaveBookInput {
  name: string;
  author: string;
  photoUrl?: string;
  photoFile?: File | null;
}

const buildBookFormData = (input: SaveBookInput): FormData => {
  const formData = new FormData();
  formData.append("name", input.name);
  formData.append("author", input.author);

  if (input.photoFile) {
    formData.append("photoFile", input.photoFile);
  } else if (input.photoUrl !== undefined) {
    formData.append("photo", input.photoUrl);
  }

  return formData;
};

export const useBooks = (params: BooksQueryParams) => {
  return useQuery<PaginatedBooks>({
    queryKey: ["books", params],
    queryFn: async () => {
      const { data } = await api.get<PaginatedBooks>("/books", { params });
      return data;
    },
    placeholderData: keepPreviousData,
  });
};

export const useBook = (id: string | undefined) => {
  return useQuery<Book>({
    queryKey: ["book", id],
    queryFn: async () => {
      const { data } = await api.get<Book>(`/books/${id}`);
      return data;
    },
    enabled: Boolean(id),
  });
};

export const useMyBooks = () => {
  return useQuery<Book[]>({
    queryKey: ["my-books"],
    queryFn: async () => {
      const { data } = await api.get<Book[]>("/books/my");
      return data;
    },
  });
};

export const useCreateBook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SaveBookInput) => {
      const { data } = await api.post<Book>("/books", buildBookFormData(input));
      return data;
    },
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
    mutationFn: async ({ id, input }: { id: number; input: SaveBookInput }) => {
      const { data } = await api.patch<Book>(
        `/books/${id}`,
        buildBookFormData(input),
      );
      return data;
    },
    onSuccess: (_, variables) => {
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
    mutationFn: async (id: number) => {
      await api.delete(`/books/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["books"] });
      void queryClient.invalidateQueries({ queryKey: ["my-books"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};

export const useRequestExchange = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookId: number) => {
      const { data } = await api.post<ExchangeResponse>(
        `/books/${bookId}/exchange`,
      );
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};
