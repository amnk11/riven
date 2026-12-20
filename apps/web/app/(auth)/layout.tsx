import { Wordmark } from "~/components/navbar";
import { ThemeToggle } from "~/components/ThemeToggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio-auth">
      <header className="mx-auto flex h-16 w-[92%] max-w-340 items-center justify-between border-b">
        <Wordmark />
        <ThemeToggle />
      </header>
      {children}
    </div>
  );
}
