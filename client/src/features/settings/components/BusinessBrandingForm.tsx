import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import {
  Palette,
  CloudUpload,
  ImagePlus,
  ImageIcon,
  Trash2,
  X,
  AlertCircle,
  Info,
} from "lucide-react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";

import { cn } from "../../../lib/utils";

import { getApiError } from "../../../lib/api-error";

import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";

import {
  BRANDING_CONFIG,
  validateLogoFile,
  formatFileSize,
} from "../constants/branding.constants";

import {
  useUploadBusinessLogo,
  useRemoveBusinessLogo,
} from "../hooks/useBusinessBranding";

import type { BusinessProfile } from "../types/settings.types";

import SettingsSection from "./SettingsSection";
import BusinessLogo from "./BusinessLogo";
import BrandingPreview from "./BrandingPreview";

interface BusinessBrandingFormProps {
  business: BusinessProfile;
}

const BusinessBrandingForm = ({ business }: BusinessBrandingFormProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewUrlRef = useRef<string | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [isDragging, setIsDragging] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [showRemoveModal, setShowRemoveModal] = useState(false);

  const uploadMutation = useUploadBusinessLogo();

  const removeMutation = useRemoveBusinessLogo();

  const isBusy = uploadMutation.isPending || removeMutation.isPending;

  const isDisabled = isBusy || !business.isActive;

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

  const selectFile = (file: File) => {
    if (isDisabled) {
      return;
    }

    const validationError = validateLogoFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);

    updatePreview(file);

    setSelectedFile(file);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      selectFile(file);
    }

    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    if (!isDisabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    setIsDragging(false);

    if (isDisabled) {
      return;
    }

    if (event.dataTransfer.files.length !== 1) {
      setError("Please select only one image.");

      return;
    }

    const file = event.dataTransfer.files[0];

    if (file) {
      selectFile(file);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);

    updatePreview(null);

    setError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || isDisabled) {
      return;
    }

    setError(null);

    try {
      await uploadMutation.mutateAsync(selectedFile);

      clearSelection();

      toast.success("Business logo uploaded successfully.");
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

      clearSelection();

      setShowRemoveModal(false);

      toast.success("Business logo removed successfully.");
    } catch (removeError) {
      setShowRemoveModal(false);

      setError(getApiError(removeError).message);
    }
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(300px,0.65fr)]">
      <div className="min-w-0 space-y-6">
        <SettingsSection
          title="Business logo"
          description="Personalize your workspace and help customers recognize your business."
          icon={Palette}
        >
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-5">
              <BusinessLogo
                name={business.name}
                logoUrl={previewUrl ?? business.logoUrl}
                size="xl"
              />

              <div className="min-w-0 flex-1">
                <h3 className="break-words text-base font-semibold text-gray-900">
                  {business.name}
                </h3>

                <p className="mt-1.5 text-sm text-gray-500">
                  {selectedFile
                    ? "New logo preview"
                    : business.logoUrl
                      ? "Current business logo"
                      : "No logo uploaded"}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isDisabled}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImagePlus size={16} />

                    {business.logoUrl ? "Change logo" : "Choose logo"}
                  </Button>

                  {business.logoUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isDisabled}
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => setShowRemoveModal(true)}
                    >
                      <Trash2 size={16} />
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept={BRANDING_CONFIG.ACCEPTED_FILES}
              className="hidden"
              disabled={isDisabled}
              onChange={handleFileChange}
            />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                "rounded-2xl border-2 border-dashed transition-colors",
                isDragging
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-gray-200 bg-gray-50/50",
                isDisabled && "cursor-not-allowed opacity-60",
              )}
            >
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center rounded-2xl px-5 py-10 text-center outline-none transition hover:bg-emerald-50/50 focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <CloudUpload size={27} strokeWidth={1.7} />
                </span>

                <span className="mt-4 text-sm font-semibold text-gray-800">
                  <span className="text-emerald-700">Click to upload</span> or
                  drag and drop
                </span>

                <span className="mt-2 text-xs text-gray-500">
                  JPG, PNG or WebP
                </span>

                <span className="mt-1 text-xs text-gray-400">
                  Maximum file size: 5 MB
                </span>
              </button>
            </div>

            {selectedFile && (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-emerald-100 text-emerald-700">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Selected logo"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <ImageIcon size={21} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-800">
                    {selectedFile.name}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  aria-label="Remove selected image"
                  onClick={clearSelection}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-200 disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle size={19} className="shrink-0" />

                {error}
              </div>
            )}

            {!business.isActive && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                Your business is inactive. Branding changes are currently
                unavailable.
              </div>
            )}

            <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
              <Info size={18} className="shrink-0 text-gray-400" />

              <div>
                <p className="text-sm font-medium text-gray-700">
                  For the best results
                </p>

                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                  Use a clear square logo with a transparent background. We
                  recommend an image of at least 512 × 512 pixels.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
              <Button
                type="button"
                variant="outline"
                disabled={!selectedFile || isBusy}
                onClick={clearSelection}
              >
                Cancel
              </Button>

              <Button
                type="button"
                disabled={!selectedFile || isDisabled}
                isLoading={uploadMutation.isPending}
                loadingText="Uploading logo..."
                onClick={() => {
                  void handleUpload();
                }}
              >
                <CloudUpload size={18} />
                Upload logo
              </Button>
            </div>
          </div>
        </SettingsSection>
      </div>

      <BrandingPreview business={business} previewUrl={previewUrl} />

      {showRemoveModal && (
        <Modal
          open
          title="Remove business logo?"
          description="Your business initials will be displayed instead of your logo."
          onClose={() => {
            if (!isBusy) {
              setShowRemoveModal(false);
            }
          }}
          className="max-w-md"
        >
          <div className="flex flex-wrap justify-end gap-3 p-5 sm:p-6">
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => setShowRemoveModal(false)}
            >
              Keep logo
            </Button>

            <Button
              type="button"
              variant="danger"
              isLoading={removeMutation.isPending}
              loadingText="Removing..."
              onClick={() => {
                void handleRemove();
              }}
            >
              <Trash2 size={17} />
              Remove logo
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default BusinessBrandingForm;
