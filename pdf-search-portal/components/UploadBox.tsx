"use client";
import { useRef } from "react";

interface UploadBoxProps {
  id: string;
  label: string;
  accept?: string;
  onFileChange: (file: File | null) => void;
}

export default function UploadBox({ id, label, accept = ".pdf", onFileChange }: UploadBoxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
        className="block text-sm"
      />
      <button
        type="button"
        className="px-2 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300"
        onClick={() => {
          if (inputRef.current) {
            inputRef.current.value = "";
          }
          onFileChange(null);
        }}
      >
        Clear
      </button>
    </div>
  );
}

