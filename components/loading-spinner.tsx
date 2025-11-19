import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import Image from "next/image";
interface LoadingSpinnerProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function LoadingSpinner({ className, size = "md" }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <div className="flex h-[80vh] items-center justify-center py-8">
      <Image src="/Logo2.svg" alt="Dress Rental" className=" object-contain w-20 h-20" width={200} height={100} />  
    </div>
  );
}













