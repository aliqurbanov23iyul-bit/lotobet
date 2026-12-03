import React from 'react';
import { Search as MagnifyingGlass, X } from 'lucide-react';
import { CustomSelect } from '../ui/CustomControls';

interface GameSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const GameSearch: React.FC<GameSearchProps> = ({
  value,
  onChange,
  placeholder = 'Oyun adı və ya mövzu axtar...',
}) => (
  <div className="relative flex-1 min-w-[200px]">
    <MagnifyingGlass
      strokeWidth={2.5}
      className="w-[18px] h-[18px] text-[#858D9B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
    />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="w-full h-11 pl-10 pr-9 rounded-xl bg-[#24262A] border border-[#303238] text-[14px] text-[#F5F6F8] placeholder:text-[#858D9B] focus:outline-none focus:border-[#087BFF] transition-colors"
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label="Axtarışı təmizlə"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md flex items-center justify-center text-[#B4BAC6] hover:text-white"
      >
        <X strokeWidth={2.5} className="w-4 h-4" />
      </button>
    )}
  </div>
);

interface ProviderFilterProps {
  providers: string[];
  value: string;
  onChange: (provider: string) => void;
  allLabel?: string;
}

export const ProviderFilter: React.FC<ProviderFilterProps> = ({
  providers,
  value,
  onChange,
  allLabel = 'Bütün modullar',
}) => {
  const options = [
    { value: 'all', label: allLabel },
    ...providers.map((p) => ({ value: p, label: p })),
  ];

  return (
    <CustomSelect
      options={options}
      value={value}
      onChange={onChange}
      ariaLabel={allLabel}
      className="min-w-[175px]"
    />
  );
};
