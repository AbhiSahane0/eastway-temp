import axios from "axios";

export const customReportFetch = axios.create({
  baseURL: "https://api.powerbi.com/v1.0/myorg",
  headers: {
    "Content-Type": "application/json",
  },
});
