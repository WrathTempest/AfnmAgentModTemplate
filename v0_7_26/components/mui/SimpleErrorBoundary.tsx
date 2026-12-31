import React from 'react';
import { PropsWithChildren, useEffect } from 'react';
import { ErrorBoundary, useErrorBoundary } from 'react-error-boundary';

const ErrorHandler = () => {
  const { resetBoundary } = useErrorBoundary();

  useEffect(() => {
    setTimeout(() => {
      resetBoundary();
    }, 1000);
  }, []);

  return null;
};

const SimpleErrorBoundary: React.FC<PropsWithChildren> = (props) => {
  return <ErrorBoundary fallback={<ErrorHandler />}>{props.children}</ErrorBoundary>;
};

export default React.memo(SimpleErrorBoundary);
