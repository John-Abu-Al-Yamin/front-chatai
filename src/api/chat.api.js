import axiosInstance from "./axios";

export const sendMessage = async (payload, config) => {
  const { data } = await axiosInstance.post("/chat", payload, {
    timeout: 60000,
    ...config,
  });

  return data;
};

export const getWelcome = async (language) => {
  const config = language
    ? { headers: { "Accept-Language": language } }
    : undefined;
  const { data } = await axiosInstance.get("/chat/welcome", config);
  return data;
};
