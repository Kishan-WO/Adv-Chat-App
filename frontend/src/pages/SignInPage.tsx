import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MessageCircleIcon,
  MailIcon,
  LoaderIcon,
  LockIcon,
} from "lucide-react";
import { Link } from "react-router";
import { z } from "zod";
import { loginSchema } from "../validators/auth";

type SignInFormData = z.infer<typeof loginSchema>;

function SignInPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormData>({
    resolver: zodResolver(loginSchema),
  });

  const isLoggingIn = false;

  const onSubmit = (data: SignInFormData): void => {
    console.log(data);
  };

  return (
    <div className="w-full max-w-md">
      <div className="flex flex-col bg-slate-800/60 border border-slate-700/60 rounded-2xl shadow-xl backdrop-blur-sm">
        {/* FORM COLUMN */}
        <div className="p-8">
          <div>
            {/* HEADING TEXT */}
            <div className="text-center mb-8">
              <MessageCircleIcon className="w-14 h-14 mx-auto text-slate-400 mb-4" />
              <h2 className="text-3xl font-bold text-slate-200 mb-2">
                Welcome Back
              </h2>
              <p className="text-slate-400">SignIn to access to your account</p>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* EMAIL INPUT */}
              <div>
                <label className="auth-input-label">Email</label>
                <div className="relative">
                  <MailIcon className="auth-input-icon" />
                  <input
                    {...register("email")}
                    type="email"
                    className="input"
                    placeholder="johndoe@gmail.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* PASSWORD INPUT */}
              <div>
                <label className="auth-input-label">Password</label>
                <div className="relative">
                  <LockIcon className="auth-input-icon" />
                  <input
                    {...register("password")}
                    type="password"
                    className="input"
                    placeholder="Enter your password"
                  />
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* SUBMIT BUTTON */}
              <button className="auth-btn" type="submit" disabled={isLoggingIn}>
                {isLoggingIn ? (
                  <LoaderIcon className="w-full h-5 animate-spin text-center" />
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link to="/signup" className="auth-link">
                Don't have an account? Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignInPage;
