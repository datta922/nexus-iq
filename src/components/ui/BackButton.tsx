import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface BackButtonProps {
  fallbackTo?: string;
  label?: string;
  className?: string;
}

export function BackButton({
  fallbackTo = '/dashboard',
  label = 'Back',
  className,
}: BackButtonProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back to previous page"
      className={cn(
        'inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium rounded-lg border border-[#DCE1EA] dark:border-[#323C4F] bg-white dark:bg-[#161B24] text-[#374151] dark:text-[#E2E8F0] hover:text-[#111827] dark:hover:text-white hover:bg-[#F5F7FA] dark:hover:bg-[#1C222D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87524]/40',
        className
      )}
    >
      <ArrowLeft className="w-3.5 h-3.5 text-[#E87524] dark:text-[#FB923C] shrink-0" />
      <span>{label}</span>
    </button>
  );
}
