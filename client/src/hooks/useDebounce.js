import { useState, useEffect } from 'react';

/**
 * Delays updating a value until the user stops changing it.
 *
 * @param {*}      value - The value to debounce (typically a search string)
 * @param {number} delay - Debounce delay in milliseconds (default: 300)
 * @returns {*}          - The debounced value
 */
const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Clear timeout if value or delay changes before it fires
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
