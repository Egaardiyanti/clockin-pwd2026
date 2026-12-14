import api from "./api";

export async function login(email, password) {
  const res = await api.post("/login", { email, password });
  const { user, access_token } = res.data.data;
  localStorage.setItem("token", access_token);
  localStorage.setItem("user", JSON.stringify(user));
  return user;
}

export async function logout() {
  try {
    await api.post("/logout");
  } catch {
    // abaikan, tetap bersihkan data lokal
  }
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}