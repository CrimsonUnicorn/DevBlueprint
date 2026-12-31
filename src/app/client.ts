"use client";

import { useEffect, useState } from "react";
import { signInLocation } from "./sign-in/destination";

export async function request<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method, cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401 && method === "GET") location.replace(signInLocation(location.pathname));
    throw new Error(data.error?.message ?? "Request failed.");
  }
  return data;
}

export function useResource<T>(url: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    request<T>(url).then(value => {
      if (active) setData(value);
    }).catch(err => {
      if (active) setError(err.message);
    });
    return () => { active = false; };
  }, [url, attempt]);

  function retry() {
    setError("");
    setAttempt(previous => previous + 1);
  }

  return { data, error, retry };
}
