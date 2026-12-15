import api from "./client";

export const registerUser = (formdata) => api.post('/users/register',formdata)

