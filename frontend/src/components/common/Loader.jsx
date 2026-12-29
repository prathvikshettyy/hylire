import React from 'react';

const Loader = ({ message = 'Loading...', fullScreen = false }) => {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: fullScreen ? '100vh' : 'auto',
        padding: fullScreen ? 0 : 40,
        color: 'var(--text-primary)'
      }}
    >
      {message}
    </div>
  );
};

export default Loader;
