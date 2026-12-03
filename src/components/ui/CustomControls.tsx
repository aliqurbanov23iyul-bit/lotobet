import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown as CaretDown, Check } from 'lucide-react';

interface CustomCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  disabled?: boolean;
  variant?: 'dark' | 'light';
}

export const CustomCheckbox: React.FC<CustomCheckboxProps> = ({
  id,
  checked,
  onChange,
  label,
  disabled = false,
  variant = 'dark',
}) => {
  const autoId = useId();
  const inputId = id || autoId;
  const isLight = variant === 'light';

  return (
    <label
      htmlFor={inputId}
      className={`inline-flex items-start gap-2.5 select-none ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      <button
        id={inputId}
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087BFF] ${
          checked
            ? 'bg-[#087BFF] border-[#087BFF] text-white'
            : isLight
            ? 'bg-white border-[#CBD1DC] hover:border-[#087BFF] text-transparent'
            : 'bg-[#24262A] border-[#303238] hover:border-[#747B87] text-transparent'
        }`}
      >
        <Check strokeWidth={2.5} className="w-3.5 h-3.5" />
      </button>
      <span
        className={`text-[13px] leading-relaxed ${
          isLight ? 'text-[#4B5563]' : 'text-[#B4BAC6]'
        }`}
      >
        {label}
      </span>
    </label>
  );
};

interface CustomToggleProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  variant?: 'dark' | 'light';
}

export const CustomToggle: React.FC<CustomToggleProps> = ({
  id,
  checked,
  onChange,
  label,
  description,
  disabled = false,
  variant = 'dark',
}) => {
  const autoId = useId();
  const toggleId = id || autoId;
  const isLight = variant === 'light';

  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <label
        htmlFor={toggleId}
        className={`flex-1 min-w-0 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <div
          className={`text-[15px] font-semibold ${
            isLight ? 'text-[#15171C]' : 'text-[#F5F6F8]'
          }`}
        >
          {label}
        </div>
        {description && (
          <div className={`text-[13px] mt-0.5 ${isLight ? 'text-[#737B89]' : 'text-[#9BA2B0]'}`}>
            {description}
          </div>
        )}
      </label>

      <button
        id={toggleId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087BFF] ${
          checked
            ? 'bg-[#087BFF] border-[#087BFF]'
            : isLight
            ? 'bg-[#D1D5DB] border-[#C5CBD6] hover:bg-[#BFC6D2]'
            : 'bg-[#2C2E32] border-[#3A3D45] hover:border-[#4E535E]'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  variant?: 'dark' | 'light';
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
  variant = 'dark',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isDark = variant === 'dark';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((p) => !p)}
        className={`w-full h-11 px-3.5 rounded-xl border flex items-center justify-between gap-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087BFF] ${
          isDark
            ? 'bg-[#24262A] border-[#303238] text-[#F5F6F8] hover:border-[#43464E]'
            : 'bg-[#F0F1F3] border-[#E7E9ED] text-[#15171C] hover:bg-[#E7E9ED]'
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <CaretDown
          strokeWidth={2.5}
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${isDark ? 'text-[#B4BAC6]' : 'text-[#606875]'}`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute left-0 right-0 mt-1.5 z-40 rounded-xl border py-1 shadow-xl max-h-60 overflow-y-auto transition-all duration-150 ${
            isDark
              ? 'bg-[#1C1D20] border-[#303238] text-[#F5F6F8] custom-scrollbar'
              : 'bg-white border-[#E7E9ED] text-[#15171C] custom-scrollbar-light'
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2.5 text-left text-sm flex items-center justify-between gap-2 transition-colors ${
                    isDark
                      ? isSelected
                        ? 'bg-[#087BFF]/15 text-[#F5F6F8] font-semibold'
                        : 'text-[#B4BAC6] hover:bg-[#24262A] hover:text-[#F5F6F8]'
                      : isSelected
                      ? 'bg-[#F0F1F3] text-[#15171C] font-semibold'
                      : 'text-[#606875] hover:bg-[#F0F1F3]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check strokeWidth={2.5} className="w-4 h-4 text-[#087BFF] shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

interface CustomRadioGroupProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}

export const CustomRadioGroup: React.FC<CustomRadioGroupProps> = ({
  options,
  value,
  onChange,
  ariaLabel,
}) => (
  <div role="radiogroup" aria-label={ariaLabel} className="flex flex-wrap gap-2">
    {options.map((opt) => {
      const checked = opt.value === value;
      return (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={checked}
          onClick={() => onChange(opt.value)}
          className={`h-9 px-3.5 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087BFF] ${
            checked
              ? 'bg-[#087BFF]/15 border-[#087BFF] text-[#F5F6F8]'
              : 'bg-[#24262A] border-[#303238] text-[#A0A6B2] hover:text-[#F5F6F8]'
          }`}
        >
          <span
            className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
              checked ? 'border-[#087BFF]' : 'border-[#747B87]'
            }`}
          >
            {checked && <span className="w-1.5 h-1.5 rounded-full bg-[#087BFF]" />}
          </span>
          <span>{opt.label}</span>
        </button>
      );
    })}
  </div>
);

export const CustomTooltip: React.FC<{
  content: string;
  children: React.ReactNode;
}> = ({ content, children }) => (
  <div className="relative inline-flex group">
    {children}
    <div
      role="tooltip"
      className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg bg-[#24262A] border border-[#303238] text-[11px] font-medium text-[#F5F6F8] whitespace-nowrap shadow-lg z-50"
    >
      {content}
    </div>
  </div>
);

export const CustomAccordion: React.FC<{
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl bg-[#1C1D20] border border-[#303238] overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#F5F6F8] hover:bg-[#24262A]/60 transition-colors"
      >
        <span>{title}</span>
        <CaretDown
          strokeWidth={2.5}
          className={`w-4 h-4 text-[#B4BAC6] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-1 text-[14px] text-[#B4BAC6] border-t border-[#303238]/60 leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
};
