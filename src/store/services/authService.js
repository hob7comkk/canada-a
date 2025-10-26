import { authAPI } from "../../services/api.js";

export const adminLogin = (credentials) => {

  return authAPI.adminLogin(credentials);
};

export const clientLogin = (licenseOrTracking) => {

  const payload = /^[0-9-]+$/.test(licenseOrTracking) || typeof licenseOrTracking === 'string'
    ? { licenseNumber: licenseOrTracking }
    : licenseOrTracking;
  return authAPI.clientLogin(payload);
};

export const clientVerify = (data) => {
  return authAPI.clientVerify(data);
};

export const clientVerifyWithoutLogin = (data) => {
  return authAPI.clientVerifyWithoutLogin(data);
};

