export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
export const APP_TIME_ZONE = process.env.NEXT_PUBLIC_APP_TIME_ZONE || 'Asia/Kolkata';

export const API_ROUTES = {
    authLogin: '/auth/login',
    authLogout: '/auth/logout',
    authMe: '/auth/me',
    authRefresh: '/auth/refresh',
    authRegister: '/auth/register',
    chat: '/chat/',
    scrape: '/scrape/',
    tokenStatus: '/token-status/',
};
