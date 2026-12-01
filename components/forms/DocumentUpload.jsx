"use client";

import { useRef, useState } from "react";
import { FileText, Loader2, Paperclip, X } from "lucide-react";
import { Label } from "@/components/forms/Field";
import { cn } from "@/lib/utils";

// Unsigned Cloudinary upload: the browser posts the file straight to Cloudinary
// and we keep only the returned URL. The backend never handles file bytes.
const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export const uploadConfigured = Boolean(CLOUD && PRESET);

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
const IMAGES = ACCEPTED.filter((type) => type !== "application/pdf");

async function uploadToCloudinary(file) {
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", PRESET);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/auto/upload`, {
    method: "POST",
    body,
  });
  const payload = await res.json().catch(() => null);
  if (!res.ok) throw new Error(payload?.error?.message || "Upload failed. Try again.");
  return payload.secure_url;
}

function isPdf(url) {
  return /\.pdf(\?|$)/i.test(url ?? "");
}

export function DocumentUpload({ id, label, hint, value, onChange, error, imagesOnly }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState("");
  const shown = localError || error;
  const accepted = imagesOnly ? IMAGES : ACCEPTED;

  const upload = async (file) => {
    if (!file) return;
    if (!accepted.includes(file.type)) {
      setLocalError(
        imagesOnly ? "Upload a photo (PNG, JPG or WebP)" : "Upload a photo (PNG/JPG) or a PDF"
      );
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError("Keep the file under 5 MB");
      return;
    }

    setLocalError("");
    setUploading(true);
    try {
      onChange(await uploadToCloudinary(file));
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const pick = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    upload(file);
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (uploading || !uploadConfigured) return;
    upload(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} label={label} hint={hint} />

      {value ? (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-2.5">
          {!imagesOnly && isPdf(value) ? (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-secondary text-muted-foreground">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={imagesOnly ? "Profile photo preview" : "Uploaded credential preview"}
              className="h-11 w-11 shrink-0 rounded-md border border-border object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-foreground">
              {imagesOnly ? "Photo added" : "Credential uploaded"}
            </p>
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              className="truncate text-[11px] text-primary hover:underline"
            >
              Open original
            </a>
          </div>
          <button
            type="button"
            onClick={() => onChange("")}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label={imagesOnly ? "Remove photo" : "Remove uploaded credential"}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          id={id}
          onClick={() => uploadConfigured && inputRef.current?.click()}
          onDragOver={(event) => {
            if (!uploadConfigured || uploading) return;
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          disabled={uploading || !uploadConfigured}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-lg border border-dashed px-3.5 py-3 text-left text-sm transition-colors",
            "border-input bg-card text-muted-foreground hover:border-primary/50 hover:bg-secondary/50",
            dragging && "border-primary bg-accent/60 text-foreground",
            (uploading || !uploadConfigured) && "cursor-not-allowed opacity-70"
          )}
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
          ) : (
            <Paperclip className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="min-w-0 truncate">
            {uploading
              ? "Uploading…"
              : !uploadConfigured
                ? "Uploads disabled — paste a link below"
                : imagesOnly
                  ? dragging
                    ? `Drop your photo to add it`
                    : "Drop a photo here, or choose from this device"
                  : dragging
                    ? "Drop the file to attach it"
                    : "Drop a photo or PDF here, or choose from this device"}
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accepted.join(",")}
        onChange={pick}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      {/* Manual URL keeps the form usable when Cloudinary is not configured. */}
      <input
        aria-label={imagesOnly ? "Photo link" : "Credential link"}
        placeholder={
          imagesOnly ? "…or paste a link to your photo" : "…or paste a link to the document"
        }
        value={value ?? ""}
        onChange={(event) => {
          setLocalError("");
          onChange(event.target.value.trim());
        }}
        className="w-full rounded-lg border border-input bg-card px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
      />

      {shown && <p className="text-xs text-destructive">{shown}</p>}
      {!uploadConfigured && !shown && (
        <p className="text-xs text-muted-foreground">
          Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to enable
          direct uploads.
        </p>
      )}
    </div>
  );
}

export default DocumentUpload;
