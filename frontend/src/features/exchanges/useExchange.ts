import { useMutation, useQueryClient } from "@tanstack/react-query";
import { booksApi } from "../../api/books.api";

export const useRequestExchange = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookId: number) => booksApi.requestExchange(bookId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};
