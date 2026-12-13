import { useEffect, useRef, useState, type ChangeEvent } from "react";

import {
  Camera,
  ImagePlus,
  Trash2,
  CloudUpload,
  AlertCircle,
  ImageIcon,
} from "lucide-react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";

import { getApiError } from "../../../lib/api-error";

import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";

import {
  AVATAR_CONFIG,
  validateAvatarFile,
  formatAvatarFileSize,
} from "../constants/avatar.constants";

import {
  useUploadAccountAvatar,
  useRemoveAccountAvatar,
} from "../hooks/useAccountAvatar";

import type { AccountProfile } from "../types/account.types";

import AccountAvatar from "./AccountAvatar";

interface AccountAvatarEditorProps {
  user: AccountProfile;
}

const AccountAvatarEditor = ({ user }: AccountAvatarEditorProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewUrlRef = useRef<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [previewError, setPreviewError] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [showRemoveModal, setShowRemoveModal] = useState(false);

  const uploadMutation = useUploadAccountAvatar();

  const removeMutation = useRemoveAccountAvatar();

  const isBusy = uploadMutation.isPending || removeMutation.isPending;

  const isDisabled = isBusy || !user.isActive || !user.isEmailVerified;

  useUnsavedChanges(Boolean(selectedFile));

  useEffect(
    () => () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    },
    [],
  );

  const updatePreview = (file: File | null) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    const objectUrl = file ? URL.createObjectURL(file) : null;
    previewUrlRef.current = objectUrl;
    setPreviewUrl(objectUrl);
  };

  const openFilePicker = () => {
    if (isDisabled) {
      return;
    }

    fileInputRef.current?.click();
  };

  const clearSelection = () => {
    setSelectedFile(null);

    updatePreview(null);

    setPreviewError(false);

    setError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file || isDisabled) {
      return;
    }

    const validationError = validateAvatarFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);

    updatePreview(file);

    setPreviewError(false);

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || !previewUrl || previewError || isDisabled) {
      return;
    }

    setError(null);

    try {
      await uploadMutation.mutateAsync(selectedFile);

      clearSelection();

      toast.success("Profile picture updated successfully.");
    } catch (uploadError) {
      setError(getApiError(uploadError).message);
    }
  };

  const handleRemove = async () => {
    if (isDisabled) {
      return;
    }

    setError(null);

    try {
      await removeMutation.mutateAsync();

      setShowRemoveModal(false);

      clearSelection();

      toast.success("Profile picture removed successfully.");
    } catch (removeError) {
      setError(getApiError(removeError).message);
    }
  };

  return (
    <>
      <div className="flex shrink-0 flex-col items-center gap-3">
        <div className="relative">
          <AccountAvatar
            firstName={user.firstName}
            lastName={user.lastName}
            avatarUrl={user.avatarUrl}
            size="xl"
          />

          <button
            type="button"
            aria-label="Change profile picture"
            title="Change profile picture"
            disabled={isDisabled}
            onClick={openFilePicker}
            className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Camera size={17} />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={AVATAR_CONFIG.ACCEPTED_FILES}
          className="hidden"
          disabled={isDisabled}
          onChange={handleFileChange}
        />

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isDisabled}
            onClick={openFilePicker}
          >
            <ImagePlus size={15} />

            {user.avatarUrl ? "Change" : "Upload"}
          </Button>

          {user.avatarUrl && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isDisabled}
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
              onClick={() => {
                setError(null);
                setShowRemoveModal(true);
              }}
            >
              <Trash2 size={15} />
              Remove
            </Button>
          )}
        </div>

        {error && !selectedFile && !showRemoveModal && (
          <p role="alert" className="max-w-56 text-center text-xs text-red-600">
            {error}
          </p>
        )}
      </div>

      {selectedFile && (
        <Modal
          open
          title="Update profile picture"
          description="Preview your new profile picture before saving."
          onClose={() => {
            if (!isBusy) {
              clearSelection();
            }
          }}
          className="max-w-md"
        >
          <div className="space-y-6 p-5 sm:p-6">
            <div className="flex flex-col items-center">
              <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-4 border-emerald-100 bg-gray-100">
                {previewUrl && !previewError ? (
                  <img
                    src={previewUrl}
                    alt="New profile picture preview"
                    className="h-full w-full object-cover"
                    onError={() => setPreviewError(true)}
                  />
                ) : (
                  <ImageIcon size={40} className="text-gray-400" />
                )}
              </div>

              <p className="mt-4 text-sm font-medium text-gray-800">
                Profile picture preview
              </p>

              <p className="mt-1 text-center text-xs text-gray-500">
                Your image will be cropped to fit a circular profile picture.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <ImageIcon size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-800">
                  {selectedFile.name}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {formatAvatarFileSize(selectedFile.size)}
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isBusy}
                onClick={openFilePicker}
              >
                Change
              </Button>
            </div>

            {previewError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle size={18} className="shrink-0" />
                Unable to preview this image. Please select another file.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle size={18} className="shrink-0" />

                {error}
              </div>
            )}

            <p className="text-center text-xs leading-relaxed text-gray-500">
              JPG, PNG or WebP. Maximum file size: 5 MB. Recommended dimensions:
              512 × 512 pixels.
            </p>

            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={clearSelection}
              >
                Cancel
              </Button>

              <Button
                type="button"
                disabled={isDisabled || previewError || !previewUrl}
                isLoading={uploadMutation.isPending}
                loadingText="Uploading..."
                onClick={() => {
                  void handleUpload();
                }}
              >
                <CloudUpload size={17} />
                Save photo
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {showRemoveModal && (
        <Modal
          open
          title="Remove profile picture?"
          description="Your personal initials will be displayed instead of your profile picture."
          onClose={() => {
            if (!isBusy) {
              setShowRemoveModal(false);
              setError(null);
            }
          }}
          className="max-w-md"
        >
          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex items-center justify-center">
              <AccountAvatar
                firstName={user.firstName}
                lastName={user.lastName}
                avatarUrl={user.avatarUrl}
                size="xl"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={() => {
                  setShowRemoveModal(false);
                  setError(null);
                }}
              >
                Keep photo
              </Button>

              <Button
                type="button"
                variant="danger"
                disabled={isDisabled}
                isLoading={removeMutation.isPending}
                loadingText="Removing..."
                onClick={() => {
                  void handleRemove();
                }}
              >
                <Trash2 size={17} />
                Remove photo
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default AccountAvatarEditor;
