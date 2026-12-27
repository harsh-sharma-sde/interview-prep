import { cookies } from "next/headers";
import { connection } from "next/server";
import { logout } from "@/lib/actions";

export default async function SessionControls() {
  await connection();
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;

  return (
    <form action={logout}>
      <button type="submit" className="header-link header-logout">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none">
          <path d="M8 3.5H4.5a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1H8M11.5 6l4 4-4 4M7 10h8.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Log out
      </button>
    </form>
  );
}
