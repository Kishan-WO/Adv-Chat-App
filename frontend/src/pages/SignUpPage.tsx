import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MessageCircleIcon,
  LockIcon,
  MailIcon,
  UserIcon,
  LoaderIcon,
} from "lucide-react";
import { Link } from "react-router";
import { z } from "zod";
import { signupSchema } from "../validators/auth";
import { useSignupMutation } from "../store/api/authApi";

type SignUpFormData = z.infer<typeof signupSchema>;

function SignUpPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signupSchema),
  });

  const [signup, { isLoading: isSigningUp, error }] = useSignupMutation();

  const onSubmit = async (data: SignUpFormData): Promise<void> => {
    try {
      const res = await signup({
        fullname: data.fullname,
        email: data.email,
        password: data.password,
      }).unwrap();

      console.log("Signup success:", res);

      // redirect or show success
      // navigate("/login") OR auto-login flow
    } catch (err) {
      console.error("Signup error:", err);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="flex flex-col bg-slate-800/60 border border-slate-700/60 rounded-2xl shadow-xl backdrop-blur-sm">
        {/* FORM COLUMN */}
        <div className="p-8">
          {/* HEADING TEXT */}
          <div className="text-center mb-8">
            <MessageCircleIcon className="w-14 h-14 mx-auto text-slate-400 mb-4" />
            <h2 className="text-3xl font-bold text-slate-200 mb-2">
              Create Account
            </h2>
            <p className="text-slate-400">Sign up for a new account</p>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <p className="text-sm text-red-400 text-center">
                {"data" in error
                  ? (error.data as { message?: string })?.message ||
                    "Something went wrong"
                  : "Server error"}
              </p>
            )}

            {/* FULL NAME */}
            <div>
              <label className="auth-input-label">Full Name</label>
              <div className="relative">
                <UserIcon className="auth-input-icon" />
                <input
                  {...register("fullname")}
                  type="text"
                  className="input"
                  placeholder="John Doe"
                />
              </div>
              {errors.fullname && (
                <p className="mt-1.5 text-xs text-red-400">
                  {errors.fullname.message}
                </p>
              )}
            </div>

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

            {/* CONFIRM PASSWORD INPUT */}
            <div>
              <label className="auth-input-label">Confirm Password</label>
              <div className="relative">
                <LockIcon className="auth-input-icon" />
                <input
                  {...register("confirmPassword")}
                  type="password"
                  className="input"
                  placeholder="Confirm your password"
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1.5 text-xs text-red-400">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* SUBMIT BUTTON */}
            <button className="auth-btn" type="submit" disabled={isSigningUp}>
              {isSigningUp ? (
                <LoaderIcon className="w-full h-5 animate-spin text-center" />
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/login" className="auth-link">
              Already have an account? Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignUpPage;
