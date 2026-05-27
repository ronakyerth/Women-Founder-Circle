import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | Women Founder Circle` : 'Women Founder Circle | Leading Global Network of Women Entrepreneurs';
  }, [title]);
}
