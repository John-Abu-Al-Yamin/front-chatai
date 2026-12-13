import axiosInstance from "./axios";

export const sendMessage = async (payload) => {
  const { data } = await axiosInstance.post("/chat", payload);

  return data;
};