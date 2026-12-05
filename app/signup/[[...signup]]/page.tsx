import { SignUp } from "@clerk/nextjs";
import AuthShell from "@/components/AuthShell";

export default function SignUpPage() {
  return (
    <AuthShell title="Join the Christi+ galaxy" subtitle="Create your account and start exploring">
      <SignUp path="/signup" routing="path" signInUrl="/signin" fallbackRedirectUrl="/browse" />
    </AuthShell>
  );
}
