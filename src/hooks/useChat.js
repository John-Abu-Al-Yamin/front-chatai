import { useMutation, useQuery } from "@tanstack/react-query";
import { getWelcome, sendMessage } from "../api/chat.api";

export const useChat = () => {
  return useMutation({
    mutationFn: sendMessage,
  });
};

export const useWelcomeSuggestions = (language = "en") => {
  return useQuery({
    queryKey: ["chat-welcome", language],
    queryFn: () => getWelcome(language),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};
