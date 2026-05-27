import { useEffect } from 'react';

interface MetaData {
  title?: string;
  description?: string;
  keywords?: string;
}

export function useDocumentTitle({ title, description, keywords }: MetaData) {
  useEffect(() => {
    document.title = title ? `${title} | Women Founder Circle` : 'Women Founder Circle | Leading Global Network of Women Entrepreneurs';
    
    if (description) {
      let metaDescription = document.querySelector('meta[name="description"]');
      if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.setAttribute('name', 'description');
        document.head.appendChild(metaDescription);
      }
      metaDescription.setAttribute('content', description);
    }
    
    if (keywords) {
      let metaKeywords = document.querySelector('meta[name="keywords"]');
      if (!metaKeywords) {
        metaKeywords = document.createElement('meta');
        metaKeywords.setAttribute('name', 'keywords');
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.setAttribute('content', keywords);
    }
  }, [title, description, keywords]);
}
