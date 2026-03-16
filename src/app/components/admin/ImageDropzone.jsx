"use client"

import { useDropzone } from "react-dropzone"

export default function ImageDropzone({ onFiles }) {

  const { getRootProps, getInputProps } = useDropzone({
    accept: { "image/*": [] },
    onDrop: (files) => onFiles(files)
  })

  return (
    <div
      {...getRootProps()}
      className="border-2 border-dashed p-10 rounded-xl text-center cursor-pointer hover:bg-gray-50"
    >
      <input {...getInputProps()} />

      <p className="text-sm opacity-70">
        Drag & drop product images here or click to upload
      </p>
    </div>
  )
}