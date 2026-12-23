import { BrowserRouter } from "react-router-dom";
import { Show, SignIn } from "@clerk/react";
import { CalendarDays } from "lucide-react";

import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import AppRoutes from "./routes/AppRoutes";

function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg">
            <CalendarDays size={27} />
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            LeaveDesk
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Employee leave management made simple.
          </p>
        </div>

        <SignIn routing="hash" signUpUrl="/" fallbackRedirectUrl="/dashboard" />

        <p className="mt-6 text-center text-xs text-slate-400">
          Secure employee access powered by Clerk.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Show when="signed-out">
        <SignInPage />
      </Show>

      <Show when="signed-in">
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </Show>
    </ThemeProvider>
  );
}
