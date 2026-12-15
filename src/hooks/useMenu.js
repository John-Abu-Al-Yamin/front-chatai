import { useQuery } from "@tanstack/react-query";
import { getMenu } from "../api/menu.api";

export const useMenu = (options = {}) => {
  return useQuery({
    queryKey: ["menu"],
    queryFn: getMenu,
    ...options,
  });
};