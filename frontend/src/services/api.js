import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/v1",
  withCredentials: true, // Crucial to ensure JWT cookies are sent automatically with requests
});

export default API;
