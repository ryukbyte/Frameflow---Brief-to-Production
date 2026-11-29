
import API from "./api";

export const loginUser = async (email, password) => {
    const response = await API.post("/auth/login", {
        email,
        password,
    });

    if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
    }

    return response.data;
};

export const registerUser = async (name, email, password) => {
    const response = await API.post("/auth/register", {
        name,
        email,
        password,
    });

    return response.data;
};

export const logoutUser = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
};
export const getUsers = async () => {
    const response = await API.get("/auth/users");
    return response.data;
};


// Admin updates Client or Team account details
export const updateUser = async (userId, userData) => {
    const response = await API.put(`/auth/users/${userId}`, userData);
    return response.data;
};


// Request an Admin password-reset email
export const requestAdminPasswordReset = async (email) => {
    const response = await API.post("/auth/forgot-admin-password", { email });
    return response.data;
};

// Reset Admin password using the emailed token
export const resetAdminPassword = async (token, password) => {
    const response = await API.post("/auth/reset-admin-password", {
        token,
        password,
    });
    return response.data;
};
