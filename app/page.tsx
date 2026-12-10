import { redirect } from "next/navigation";

// The admin opens on the dashboard.
export default function HomePage() {
    redirect("/dashboard");
}
