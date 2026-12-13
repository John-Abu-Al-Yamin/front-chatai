import axiosInstance from "./axios";

export const getMenu = async () => {
  const { data } = await axiosInstance.get("/menu");

  return data;
};
