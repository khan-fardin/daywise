import AuthForm from "@/components/auth/auth-form";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Create an Account or Sign In",
  description: "Create a Daywise account or sign in to continue to your personal planning space.",
  path: "/auth",
  noIndex: true,
});

export default function AuthPage() {
  return <AuthForm />;
}
