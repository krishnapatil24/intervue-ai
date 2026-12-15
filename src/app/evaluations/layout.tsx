import { redirect } from "next/navigation";
import { getCurrentUser } from "../../features/auth/auth.service";

export default async function EvaluationsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return children;
}