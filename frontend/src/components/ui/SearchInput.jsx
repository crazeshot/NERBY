import { Search } from 'lucide-react';
import { Button } from './Button';

export function SearchInput({
  value,
  onChange,
  onSubmit,
  placeholder = 'What are you looking for today?',
  buttonLabel = 'Explore Nearby',
  className = '',
  inputId = 'nearby-search-input',
}) {
  const handleFormSubmit = (event) => {
    event.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-[#FFFFFF] border border-[#E9E8E3] rounded-xl p-2 shadow-[0_2px_10px_rgba(32,32,32,0.04)] focus-within:border-[#C5A46D] transition-colors duration-150 ${className}`}
      role="search"
    >
      <div className="flex items-center flex-1 min-w-0 px-2.5">
        <Search
          className="w-4 h-4 text-[#777777] shrink-0 mr-3"
          aria-hidden="true"
        />
        <label htmlFor={inputId} className="sr-only">
          {placeholder}
        </label>
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm sm:text-base text-[#202020] placeholder:text-[#777777] focus:outline-none py-2"
        />
      </div>
      <Button
        type="submit"
        variant="primary"
        size="md"
        className="sm:shrink-0 py-3 px-5 rounded-lg"
      >
        {buttonLabel}
      </Button>
    </form>
  );
}
