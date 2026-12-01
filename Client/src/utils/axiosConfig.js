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

// Also add/ configure interceptors && all the other cool stuff

export default instance;
