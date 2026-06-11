import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/session";

import { Login } from "./components/login";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return <Login />;
}
