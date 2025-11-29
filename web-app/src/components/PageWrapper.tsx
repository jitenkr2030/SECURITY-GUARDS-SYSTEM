import React, { useEffect, ReactNode } from 'react';

interface PageWrapperProps {
  children: ReactNode;
  title: string;
  description?: string; // Optional: for future meta description updates
}

const PageWrapper: React.FC<PageWrapperProps> = ({ children, title }) => {
  useEffect(() => {
    document.title = `${title} | GuardsManagementApp`;
    // You can add logic here to update meta descriptions if you integrate a library like React Helmet
  }, [title]);

  return <>{children}</>;
};

export default PageWrapper;