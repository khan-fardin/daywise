import AuthForm from "@/components/auth/auth-form";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Create an Account or Sign In",
  description: "Create an account for A Big Calendar or sign in to sync your locally saved goals and plans across devices.",
  path: "/auth",
  noIndex: true,
});

export default function AuthPage() {
  return <AuthForm />;
}
