import { getApiConfig } from '../api/config';

export const generateShareLink = (id: string): string => {
    const config = getApiConfig();
    return `${config.baseUrl.replace('/api', '')}/verify/p/${id}`;
};

export const generateShareCode = (id: string): string => {
    return id.split('-').pop() || id.substring(0, 8);
};
