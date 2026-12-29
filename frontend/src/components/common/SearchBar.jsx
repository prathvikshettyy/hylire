import React from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({
  value,
  onChange,
  placeholder = 'Search...',
  iconSize = 16,
  iconTop = '50%',
  inputStyle = {},
  containerStyle = {}
}) => {
  return (
    <div style={{ position: 'relative', ...containerStyle }}>
      <Search
        size={iconSize}
        style={{
          position: 'absolute',
          left: 12,
          top: iconTop,
          transform: iconTop === '50%' ? 'translateY(-50%)' : 'none',
          color: 'var(--text-dim)',
          pointerEvents: 'none'
        }}
      />
      <input
        type="text"
        className="form-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ paddingLeft: 36, ...inputStyle }}
      />
    </div>
  );
};

export default SearchBar;
