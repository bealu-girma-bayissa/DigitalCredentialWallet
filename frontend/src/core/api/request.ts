import { baseClient } from './baseClient';
import { AxiosRequestConfig } from 'axios';

/**
 * Generic request wrapper for API calls
 */
export async function request<T = any>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> {
  const response = await baseClient.request<T>({
    url,
    ...config,
  });
  return response.data;
}

export default request;
