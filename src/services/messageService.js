import API from "./api";

export const getMessages = async (projectId) => {
    const response = await API.get(`/messages/${projectId}`);
    return response.data;
};

export const sendMessage = async (projectId, content, visibility = "Everyone") => {
    const response = await API.post(`/messages/${projectId}`, {
        content,
        visibility,
    });

    return response.data;
};