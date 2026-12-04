import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/logo";

export const metadata = { title: "Вход" };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4">
      <div className="page-enter w-full max-w-sm rounded-2xl border border-line bg-white p-7 sm:p-8">
        <Logo />
        <h1 className="mb-6 mt-4 text-lg font-normal text-navy">Вход в панель управления</h1>
        <LoginForm />
      </div>
    </div>
  );
}
