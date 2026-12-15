import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFeedback, createReview, getReviews } from "../api/feedback.api";

export const useReviews = () => {
  return useQuery({
    queryKey: ["reviews"],
    queryFn: getReviews,
    staleTime: 60 * 1000,
  });
};

export const useCreateReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
  });
};

export const useCreateFeedback = () => {
  return useMutation({
    mutationFn: createFeedback,
  });
};
