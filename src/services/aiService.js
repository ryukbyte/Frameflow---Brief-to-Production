import API from "./api";

export const generateAIResponse = async (provider, task, text, context = "") => {
    const response = await API.post(
        "/ai",
        {
            provider,
            task,
            text,
            context,
        },
        {
            timeout: 45000,
        }
    );

    return response.data;
};