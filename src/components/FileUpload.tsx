"use client";

import { useRef, useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

interface FileUploadProps {
  onFileUpload: (file: File) => void;
}

export function FileUpload({ onFileUpload }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type === "text/csv" || file.name.endsWith(".csv")) {
        onFileUpload(file);
      } else {
        alert("Будь ласка, завантажте CSV файл");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      onFileUpload(files[0]);
      // Reset input so the same file can be selected again
      e.currentTarget.value = "";
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  if (!mounted) {
    return (
      <Card className="mb-8 p-8 border-2 border-dashed rounded-lg cursor-pointer opacity-50">
        <div className="flex flex-col items-center justify-center">
          <Upload className="w-12 h-12 text-gray-400 dark:text-slate-500 mb-2" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-50 mb-1">
            Завантажте CSV файл
          </h3>
          <p className="text-sm text-gray-600 dark:text-slate-400 mb-4">
            Перетягніть файл сюди або клацніть для вибору
          </p>
          <Button variant="outline" disabled>
            Вибрати файл
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      className={`
        mb-8 p-8 border-2 border-dashed rounded-lg cursor-pointer
        transition-all duration-200 flex flex-col items-center justify-center
        ${
          isDragging
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
            : "border-gray-300 dark:border-slate-700 dark:bg-slate-900 hover:border-gray-400 dark:hover:border-slate-600"
        }
      `}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileSelect}
        className="hidden"
      />

      <Upload className="w-12 h-12 text-gray-400 dark:text-slate-500 mb-2" />

      <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-50 mb-1">
        Завантажте CSV файл
      </h3>
      <p className="text-sm text-gray-600 dark:text-slate-400 mb-4">
        Перетягніть файл сюди або клацніть для вибору
      </p>

      <Button 
        variant="outline" 
        onClick={handleButtonClick}
        type="button"
      >
        Вибрати файл
      </Button>
    </Card>
  );
}
