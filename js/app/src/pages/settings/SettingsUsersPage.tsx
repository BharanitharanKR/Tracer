import { Outlet } from "react-router";

import { UsersCard } from "@tracer/pages/settings/UsersCard";

export function SettingsUsersPage() {
  return (
    <>
      <UsersCard />
      <Outlet />
    </>
  );
}
