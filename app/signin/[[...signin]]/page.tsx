import { SignIn } from "@clerk/nextjs";
import AuthShell from "@/components/AuthShell";

export default function SignInPage() {
  return (
    <AuthShell title="Welcome back, star traveler" subtitle="Sign in to continue your journey">
      <SignIn path="/signin" routing="path" signUpUrl="/signup" fallbackRedirectUrl="/browse" />
    </AuthShell>
  );
}
