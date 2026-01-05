import { Button } from "@/components/ui/button";
import { Camera, Upload, X } from "lucide-react";
import { useRef, useState } from "react";

interface ImageUploaderProps {
  onImageCapture: (blob: Blob) => void;
}

export const ImageUploader = ({ onImageCapture }: ImageUploaderProps) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processImage(file);
    }
  };

  const processImage = (file: Blob) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
      setImageBlob(file);
      onImageCapture(file);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setPreview(null);
    setImageBlob(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  return (
    <div className="space-y-4">
      {preview ? (
        <div className="relative">
          <img
            src={preview}
            alt="Preview"
            className="w-full max-h-96 object-contain border border-border rounded"
          />
          <Button
            onClick={clearImage}
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        <div className="border-2 border-dashed border-border rounded-lg p-12 text-center">
          <p className="text-muted-foreground mb-4">Sube una foto o toma una nueva</p>
          <div className="flex items-center justify-center gap-4">
            <Button
              onClick={() => cameraInputRef.current?.click()}
              className="gap-2"
              size="lg"
            >
              <Camera className="w-5 h-5" />
              USAR CÁMARA
            </Button>
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="gap-2"
              size="lg"
            >
              <Upload className="w-5 h-5" />
              SUBIR ARCHIVO
            </Button>
          </div>
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      )}

      {imageBlob && (
        <div className="text-xs text-muted-foreground text-center">
          Tamaño: {(imageBlob.size / 1024).toFixed(2)} KB
        </div>
      )}
    </div>
  );
};
