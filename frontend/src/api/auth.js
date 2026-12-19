import api from "./client";

export const registerUser = (formdata) => api.post('/users/register',formdata)

export const loginUser = (credentials) => api.post('/users/login',credentials)

export const logoutUser = () => api.post('/users/logout')

export const getCurrentUser = () => api.get('/users/current-user')

export const fetchAllPosts = ()=>api.get('/post/')