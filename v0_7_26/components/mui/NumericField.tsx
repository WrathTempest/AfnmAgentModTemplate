import { TextField, TextFieldProps } from '@mui/material';
import React, { useEffect, useState } from 'react';

export interface NumericFieldProps {
  currentValue: string;
  onNumericChange: (newValue: string) => void;
  numericType: 'double' | 'integer' | 'long';
  /** Notify the caller when the field is cleared, for optional numeric limits. */
  allowEmpty?: boolean;
}

export const NumericField: React.FC<
  React.PropsWithChildren<TextFieldProps & NumericFieldProps>
> = ({ currentValue, onNumericChange, numericType, allowEmpty = false, disabled, ...others }) => {
  const [rawValue, setRawValue] = useState<string>(currentValue);
  const [hasError, setHasError] = useState<boolean>(false);

  const isFloat = (val: string) => {
    const floatRegex = /^-?\d+(?:[.,]\d*?)?$/;
    if (!floatRegex.test(val)) {
      return false;
    }

    const num = parseFloat(val);
    return !isNaN(num) && num < Number.MAX_SAFE_INTEGER;
  };

  const isInt = (val: string) => {
    const intRegex = /^-?\d+$/;
    if (!intRegex.test(val)) {
      return false;
    }

    const intVal = parseInt(val, 10);
    return parseFloat(val) === intVal && !isNaN(intVal) && intVal < 2147483647;
  };

  const isLong = (val: string) => {
    const intRegex = /^-?\d+$/;
    if (!intRegex.test(val)) {
      return false;
    }

    const intVal = parseInt(val, 10);
    return parseFloat(val) === intVal && !isNaN(intVal) && intVal < Number.MAX_SAFE_INTEGER;
  };

  const validateValue = (newValue: string): boolean => {
    if (!newValue) {
      setHasError(false);
      return false;
    }

    let valid: boolean;
    if (numericType === 'double') {
      valid = isFloat(newValue);
    } else if (numericType === 'long') {
      valid = isLong(newValue);
    } else {
      valid = isInt(newValue);
    }

    setHasError(!valid);
    return valid;
  };

  useEffect(() => {
    setRawValue(currentValue);
    validateValue(currentValue);
  }, [currentValue]);

  const handleChange = (newValue: string) => {
    const valid = validateValue(newValue);

    if (valid || (allowEmpty && newValue === '')) {
      onNumericChange(newValue);
    }
    setRawValue(newValue);
  };

  return (
    <TextField
      {...others}
      disabled={disabled}
      value={rawValue}
      error={others.error || hasError}
      onChange={(e) => {
        handleChange(e.target.value);
      }}
    />
  );
};
