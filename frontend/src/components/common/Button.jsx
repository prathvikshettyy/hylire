import React from 'react';

const Button = ({
  variant = 'primary',
  type = 'button',
  className = '',
  children,
  ...props
}) => {
  const variantClass =
    variant === 'secondary'
      ? 'btn-secondary'
      : variant === 'danger'
        ? 'btn-danger'
        : 'btn-primary';

  return (
    <button type={type} className={`btn ${variantClass} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
};

export default Button;
