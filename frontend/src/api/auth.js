import api from "./client";

export const registerUser = (formdata) => api.post('/users/register',formdata)

export const loginUser = (credentials) => api.post('/users/login',credentials)