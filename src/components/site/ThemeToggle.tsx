import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";

// Which icon shows is decided by the `dark` class in CSS, so it is right before the page's code loads.
const icons = (
  <>
    <Moon className="size-5 shrink-0 dark:hidden" />
    <Sun className="hidden size-5 shrink-0 dark:block" />
  </>
);

/** Switches the site between light and dark. `row` is the full-width version for the phone menu. */
export function ThemeToggle({ row = false, className = "" }: { row?: boolean; className?: string }) {
  const { theme, setTheme } = useTheme();
  const dark = theme === "dark";
  const toggle = () => setTheme(dark ? "light" : "dark");
  if (row) {
    return (
      <button
        type="button"
        aria-pressed={dark}
        onClick={toggle}
        className={`flex items-center gap-3 rounded-lg px-3 py-3 text-left text-base font-medium text-heading ${className}`}
      >
        {icons}
        Dark mode
      </button>
    );
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Dark mode"
      aria-pressed={dark}
      title="Switch between light and dark mode"
      onClick={toggle}
      className={`rounded-full ${className}`}
    >
      {icons}
    </Button>
  );
}
