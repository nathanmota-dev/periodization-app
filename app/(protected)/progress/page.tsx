import { redirect } from "next/navigation";

/** Progress always belongs to an exercise, so the library is the index. */
export default function ProgressIndexPage() {
  redirect("/exercise");
}
