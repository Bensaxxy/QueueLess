
import {
  useAuthStore,
} from "../../auth/stores/auth.store";

import AccountProfileCard from "./AccountProfileCard";

import AccountProfileForm from "./AccountProfileForm";

import AccountSecuritySettings from "./AccountSecuritySettings";

const AccountSettings = () => {
  const user = useAuthStore(
    (state) => state.user
  );

  if (!user) {
    return null;
  }

  return (
    <div
      key={user.id}
      className="space-y-6"
    >
      <AccountProfileCard
        user={user}
      />

      <AccountProfileForm
        user={user}
      />

      <AccountSecuritySettings />
    </div>
  );
};

export default AccountSettings;
