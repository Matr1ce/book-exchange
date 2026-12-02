import { apiClient } from "./client";
import type {
  Book,
  BooksQueryParams,
  ExchangeResponse,
  PaginatedBooks,
} from "../types";

export interface SaveBookPayload {
  name: string;
  author: string;
  photoUrl?: string;
  photoFile?: File | null;
}

const toBookFormData = (payload: SaveBookPayload): FormData => {
  const formData = new FormData();
  formData.append("name", payload.name);
  formData.append("author", payload.author);

  if (payload.photoFile) {
    formData.append("photoFile", payload.photoFile);
  } else if (payload.photoUrl !== undefined) {
    formData.append("photo", payload.photoUrl);
  }

  return formData;
};

export const booksApi = {
  getAll: async (params: BooksQueryParams): Promise<PaginatedBooks> => {
    const { data } = await apiClient.get<PaginatedBooks>("/books", { params });
    return data;
  },

  getById: async (id: string | number): Promise<Book> => {
    const { data } = await apiClient.get<Book>(`/books/${id}`);
    return data;
  },

  getMine: async (): Promise<Book[]> => {
    const { data } = await apiClient.get<Book[]>("/books/my");
    return data;
  },

  create: async (payload: SaveBookPayload): Promise<Book> => {
    const { data } = await apiClient.post<Book>(
      "/books",
      toBookFormData(payload),
    );
    return data;
  },

  update: async (id: number, payload: SaveBookPayload): Promise<Book> => {
    const { data } = await apiClient.patch<Book>(
      `/books/${id}`,
      toBookFormData(payload),
    );
    return data;
  },

  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/books/${id}`);
  },

  requestExchange: async (bookId: number): Promise<ExchangeResponse> => {
    const { data } = await apiClient.post<ExchangeResponse>(
      `/books/${bookId}/exchange`,
    );
    return data;
  },
};
