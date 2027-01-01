import React from 'react';

const BrandLogo = ({ size = 'md', className = '' }) => {
  const sizeClass = size === 'sm' ? 'logo-icon-sm' : '';
  return (
    <span className={`logo-icon ${sizeClass} ${className}`.trim()} aria-hidden="true">
      <img
        src="/images/hylire-logo-badge.png"
        alt=""
        className="logo-icon-img"
        draggable="false"
      />
    </span>
  );
};

export default BrandLogo;
