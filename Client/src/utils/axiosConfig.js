// First we need to import axios.js
import axios from "axios";
import { SERVER_URL } from "./serverUrl";
// Next we make an 'instance' of it
const instance = axios.create({
  // where we make our configurations
  baseURL: SERVER_URL,
});

// Where you would set stuff like your 'Authorization' header, etc ...
instance.defaults.headers.common["Authorization"] = "AUTH TOKEN FROM INSTANCE";

// A 401 means the saved login is no longer valid (expired, or the server's
// signing secret changed). Clear it and send the person to log in again.
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    const savedUser = JSON.parse(localStorage.getItem("user") || "null");
    if (error?.response?.status === 401 && savedUser) {
      localStorage.setItem("user", "null");
      window.location.assign("/login");
    }
    return Promise.reject(error);
  }
);

export default instance;
