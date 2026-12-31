import React from 'react';

const Loader = ({ message = 'Loading...', fullScreen = false }) => {
  return (
    <div
      className={`hl-loader-wrap ${fullScreen ? 'is-fullscreen' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="hl-loader-inner">
        <span className="hl-spinner" aria-hidden="true" />
        <span className="hl-loader-text">{message}</span>
      </div>
    </div>
  );
};

export default Loader;
