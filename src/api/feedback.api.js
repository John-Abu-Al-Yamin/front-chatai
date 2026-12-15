import axiosInstance from "./axios";

export const getReviews = async () => {
  const { data } = await axiosInstance.get("/reviews");
  return data;
};

export const createReview = async (payload) => {
  const { data } = await axiosInstance.post("/reviews", payload);
  return data;
};

export const createFeedback = async (payload) => {
  const { data } = await axiosInstance.post("/feedback", payload);
  return data;
};
