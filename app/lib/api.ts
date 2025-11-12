import axios from "axios";

const API = axios.create({
	baseURL: "https://smartcity-connect-backend.onrender.com/api", // your backend base URL
});

export default API;
