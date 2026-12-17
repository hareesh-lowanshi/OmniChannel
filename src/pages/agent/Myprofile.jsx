import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MobileNavDrawer from "../../components/MobileNavDrawer";
import ProfileForm from "../../components/ProfileForm";
import ChangePasswordForm from "../../components/ChangePasswordForm";
import CallWidget from "../../components/CallWidget";

import { updateProfile, uploadProfilePicture, changePassword } from "../../services/api";
import { toPayload } from "../../utils/profile";
import {
  fetchProfile,
  selectProfile,
  selectProfileError,
  selectProfileStatus,
} from "../../store/profileSlice";

const headerData = {
  title: "My Profile",
  subtitle: "Manage your personal information.",
};

export default function MyProfile() {
  const dispatch = useDispatch();
  const profile = useSelector(selectProfile);
  const status = useSelector(selectProfileStatus);
  const error = useSelector(selectProfileError);

  const [showNavDrawer, setShowNavDrawer] = useState(false);

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  const reload = () => dispatch(fetchProfile({ force: true }));

  // Photo chunte hi: sirf POST /me/profile-picture, phir store refresh (header/sidebar bhi update)
  const handlePhotoSelect = async (file) => {
    await uploadProfilePicture(file);
    await reload();
    toast.success("Profile picture updated.");
  };

  // Save Profile button: sirf PUT /me/profile (text fields)
  const handleSave = async (values) => {
    await updateProfile(toPayload(values));
    toast.success("Profile updated successfully.");
    await reload();
  };

  const handleChangePassword = async ({ current, next }) => {
    await changePassword({ current_password: current, new_password: next });
    toast.success("Password updated successfully.");
  };

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#0A6BFB]">
      <div className="flex h-full w-full md:gap-3 md:p-3">
        <div className="hidden h-full md:block">
          <Sidebar onOpenMenu={() => setShowNavDrawer(true)} />
        </div>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#EEF2F8] md:rounded-2xl">
          <Header
            {...headerData}
            mobileVariant="agent"
            showAddContact={false}
            showProfileOnMobile
            hideChannelOnMobile
            onOpenMobileNav={() => setShowNavDrawer(true)}
          />

          {/* pb-24 keeps the last form fields clear of the floating call button */}
          <main className="min-h-0 flex-1 overflow-y-auto p-0 pb-24 md:p-4 md:pb-24 lg:pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {status === "failed" && (
              <div
                role="alert"
                className="m-3 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-600 md:mx-0 md:mb-4 md:mt-0"
              >
                <span>{error}</span>
                <button type="button" onClick={reload} className="font-semibold hover:underline">
                  Retry
                </button>
              </div>
            )}

            {!profile && status !== "failed" && (
              <p className="py-10 text-center text-xs text-slate-400">Loading...</p>
            )}

            {profile && (
              <div className="grid grid-cols-1 items-start gap-0 md:gap-4 lg:grid-cols-[minmax(0,1fr)_430px]">
                <ProfileForm
                  initialValues={profile.values}
                  name={profile.name}
                  role={profile.role}
                  channel={profile.channel}
                  avatarUrl={profile.avatarUrl}
                  onSave={handleSave}
                  onPhotoSelect={handlePhotoSelect}
                />
                <ChangePasswordForm onSubmit={handleChangePassword} />
              </div>
            )}
          </main>
        </div>
      </div>

      <CallWidget />
      <MobileNavDrawer open={showNavDrawer} onClose={() => setShowNavDrawer(false)} />
    </div>
  );
}