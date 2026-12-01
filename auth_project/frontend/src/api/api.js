import { getToken, clearToken } from '../utils/auth';

export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

export async function apiFetch(path,options = {}){
    const res = await fetch(`${API_BASE}${path}`,{
        headers: {
            "Content-Type": "application/json", ...(options.headers || {}) 
        },...options,
    });
    return res;
}

export async function authFetch(path, options = {}, onUnauthorized) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    clearToken();
    if (onUnauthorized) onUnauthorized();
    throw new Error('Session expired, please log in again');
  }

  return res;
}