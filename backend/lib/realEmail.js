import axios from "axios";

export const verifyRealEmail = async (email) => {
  try {
    const { data } = await axios.get("https://emailvalidation.abstractapi.com/v1/", {
      params: {
        api_key: process.env.ABSTRACT_API_KEY,
        email,
      },
    });

    return {
      isValid: data.deliverability === "DELIVERABLE" && !data.is_disposable_email.value,
    };
  } catch (error) {
    console.error("Email verification error:", error.message);
    return { isValid: false };
  }
};