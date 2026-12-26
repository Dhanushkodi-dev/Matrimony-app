import React, { useRef, useState, useEffect } from 'react';

export interface OTPInputProps {
  length?: number;
  value?: string;
  onChange?: (otp: string) => void;
  onComplete?: (otp: string) => void;
  disabled?: boolean;
  isError?: boolean;
  errorMessage?: string;
  autoFocus?: boolean;
  className?: string;
}

export const OTPInput: React.FC<OTPInputProps> = ({
  length = 6,
  value,
  onChange,
  onComplete,
  disabled = false,
  isError = false,
  errorMessage,
  autoFocus = true,
  className = '',
}) => {
  const [internalDigits, setInternalDigits] = useState<string[]>(() => {
    const init = (value || '').slice(0, length).split('');
    return Array.from({ length }, (_, i) => init[i] || '');
  });

  const digits = value !== undefined
    ? Array.from({ length }, (_, i) => value[i] || '')
    : internalDigits;

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  const triggerChange = (newDigits: string[]) => {
    const fullOtp = newDigits.join('');
    setInternalDigits(newDigits);
    onChange?.(fullOtp);

    if (fullOtp.length === length && !newDigits.includes('')) {
      onComplete?.(fullOtp);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const nextDigits = [...digits];

      if (digits[index]) {
        // Clear current box
        nextDigits[index] = '';
        triggerChange(nextDigits);
      } else if (index > 0) {
        // Move to previous box and clear
        nextDigits[index - 1] = '';
        triggerChange(nextDigits);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const rawVal = e.target.value;
    const lastChar = rawVal.slice(-1);

    if (!/^\d*$/.test(lastChar)) {
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = lastChar;
    triggerChange(nextDigits);

    // Auto-advance focus to next box
    if (lastChar && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    const numericChars = pasteData.replace(/\D/g, '').slice(0, length).split('');

    if (numericChars.length === 0) return;

    const nextDigits = [...digits];
    numericChars.forEach((char, i) => {
      nextDigits[i] = char;
    });

    triggerChange(nextDigits);

    const focusIndex = Math.min(numericChars.length, length - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <div className="flex items-center justify-center gap-2.5 sm:gap-3">
        {Array.from({ length }).map((_, index) => {
          const isFilled = Boolean(digits[index]);
          return (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              value={digits[index] || ''}
              disabled={disabled}
              onChange={(e) => handleChange(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              onFocus={(e) => e.target.select()}
              className={`w-11 h-13 sm:w-13 sm:h-15 text-center text-xl sm:text-2xl font-bold rounded-xl border-2 transition-all outline-none shadow-xs ${
                disabled
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  : isError
                    ? 'border-red-500 text-red-600 bg-red-50/50 focus:ring-4 focus:ring-red-100'
                    : isFilled
                      ? 'border-[#B22222] text-[#B22222] bg-red-50/30 ring-1 ring-[#B22222]/20'
                      : 'border-slate-300 text-slate-800 bg-white hover:border-slate-400 focus:border-[#B22222] focus:ring-4 focus:ring-red-100/60'
              }`}
            />
          );
        })}
      </div>

      {errorMessage && (
        <p className="text-xs text-red-600 font-medium text-center mt-1 animate-pulse">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
