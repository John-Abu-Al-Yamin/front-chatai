import { useQuery } from "@tanstack/react-query";
import { getRestaurantInfo } from "../api/restaurantInfo.api";

export const useRestaurantInfo = (options = {}) => {
  return useQuery({
    queryKey: ["restaurant-info"],
    queryFn: getRestaurantInfo,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
};
