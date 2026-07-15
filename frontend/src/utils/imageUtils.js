export const getFullImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  
  // Use VITE_API_URL or default to localhost:8080
  const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api').replace(/\/api$/, '');
  
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
};
