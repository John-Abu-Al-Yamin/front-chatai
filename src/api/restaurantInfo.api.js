import axiosInstance from "./axios";

export const getRestaurantInfo = async () => {
  const { data } = await axiosInstance.get("/restaurant-info");
  return data;
};
