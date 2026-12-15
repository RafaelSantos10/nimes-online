import { API_ERROR } from "./config";
import { fetchApiData } from "./apiClient";
import React from "react";

const useFetch = () => {
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [loading, setLoading] = React.useState(null);

  const request = React.useCallback(async (url, options) => {
    let json;
    try {
      setError(null);
      setLoading(true);
      json = await fetchApiData(url, options);
    } catch (erro) {
      json = null;
      setError(API_ERROR);
    } finally {
      setData(json);
      setLoading(false);
    }
    return { json };
  }, []);

  return { data, setData, error, loading, request, setError };
};

export default useFetch;
