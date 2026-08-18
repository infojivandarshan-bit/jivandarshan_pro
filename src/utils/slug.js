// frontend/src/utils/slug.js

export const slugifyCode = (code) => {
  if (!code) return '';
  return code
    .toLowerCase()
    .replace(/_/g, '-')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .trim();
};

export const unslugifyCode = (slug) => {
  if (!slug) return '';
  return slug
    .toUpperCase()
    .replace(/-/g, '_')
    .trim();
};


export const slugifyTitle = (title) => {
  if (!title) return '';

  return title
    .toString()                    
    .toLowerCase()                  
    .trim()                        
    .replace(/\s+/g, '-')           
    .replace(/&/g, 'and')           
    .replace(/[^a-z0-9-]/g, '')     
    .replace(/-+/g, '-')           
    .replace(/^-+/, '')            
    .replace(/-+$/, '');         
};


export const unslugifyTitle = (slug) => {
  if (!slug) return '';
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase()); 
};