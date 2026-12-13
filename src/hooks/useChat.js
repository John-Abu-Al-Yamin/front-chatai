import { useMutation } from "@tanstack/react-query";
import { sendMessage } from "../api/chat.api";

export const useChat = () => {
  return useMutation({
    mutationFn: sendMessage,
  });
};