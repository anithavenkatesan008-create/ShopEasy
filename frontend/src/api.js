
import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.DEV
        ? "http://localhost:5000"
        : "https://shopeasy-backend-3jdu.onrender.com"
});

export default API;
