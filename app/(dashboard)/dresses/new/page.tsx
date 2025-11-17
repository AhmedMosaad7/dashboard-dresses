/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useCreateDress, useDresses } from "@/lib/api/hooks/dresses.hooks";
import { Textarea } from "@/components/ui/textarea";
import { useCategories } from "@/lib/api/hooks/categories.hooks";
import { useBranches } from "@/lib/api/hooks/branches.hooks";
import { ArrowLeft, Upload, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface DressFormData {
  name: string;
  code: string | number;
  description: string;
  dressOwner: string;
  category: string;
  branch: string;
  relatedDresses: string[];
  color: string;
  size: string;
  rentalPrice: number | string;
  costPrice: number | string;
}

export default function NewDressPage() {
  const router = useRouter();
  const { toast } = useToast();
  const createMutation = useCreateDress();
  const { data: categoriesData } = useCategories({ page: 1, limit: 100 });
  const { data: branchesData } = useBranches({ page: 1, limit: 100 });
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [relatedSearch, setRelatedSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  
  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(relatedSearch);
    }, 300);

    return () => clearTimeout(timer);
  }, [relatedSearch]);

  // Fetch dresses with search parameter
  const { data: dressesData } = useDresses({ 
    page: 1, 
    limit: 100,
    search: debouncedSearch || undefined
  });

  const relatedOptions = useMemo(() => {
    if (!dressesData?.data) return [];
    return dressesData.data;
  }, [dressesData]);
  
  const { register, handleSubmit, control, formState: { errors }, setError } = useForm<DressFormData>({
    defaultValues: {
      name: "",
      code: "",
      description: "",
      dressOwner: "",
      category: "",
      branch: "",
      relatedDresses: [],
      color: "",
      size: "",
      rentalPrice: "",
      costPrice: "",
    }
  });

  const isLoading = createMutation.isPending || uploading;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "dresses"); // You need to create this in Cloudinary
        
        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (!response.ok) {
          throw new Error("Failed to upload image");
        }

        const data = await response.json();
        uploadedUrls.push(data.secure_url);
      }

      setPhotos([...photos, ...uploadedUrls]);
      toast({
        title: "Success",
        description: `${uploadedUrls.length} photo(s) uploaded successfully`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to upload photos",
      });
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: DressFormData) => {
    const rentalPriceNumber = typeof data.rentalPrice === "string" ? parseFloat(data.rentalPrice) : data.rentalPrice;
    const costPriceNumber = typeof data.costPrice === "string" ? parseFloat(data.costPrice) : data.costPrice;

    if (isNaN(rentalPriceNumber) || isNaN(costPriceNumber)) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Rental price and Cost price must be valid numbers.",
      });
      return;
    }

    // Convert code to number if it's a string
    const codeNumber = typeof data.code === 'string' ? parseInt(data.code, 10) : data.code;
    if (isNaN(codeNumber as number)) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Dress code must be a valid number.",
      });
      return;
    }

    const payload = {
      ...data,
      code: codeNumber,
      relatedDresses: data.relatedDresses?.filter(Boolean) || [],
      rentalPrice: rentalPriceNumber,
      costPrice: costPriceNumber,
      photos,
    };

    try {
      const result = await createMutation.mutateAsync(payload);
      toast({
        title: "Success",
        description: "Dress created successfully",
      });
      router.push(`/dresses/${result.data._id}`);
    } catch (error: any) {
      // Check for validation errors from backend
      if (error?.data?.error?.code === "VALIDATION_ERROR" && Array.isArray(error?.data?.error?.details)) {
        const validationErrors = error.data.error.details;
        validationErrors.forEach((err: { path: string; message: string }) => {
          if (err.path === "code") {
            setError("code", {
              type: "manual",
              message: err.message || "Dress code already exists",
            });
          } else {
            setError(err.path as keyof DressFormData, {
              type: "manual",
              message: err.message,
            });
          }
        });
        toast({
          variant: "destructive",
          title: error.data.error.message || "Validation failed",
          description: validationErrors[0]?.message || "Please check the form for errors",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message || "Failed to create dress",
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <Link href="/dresses">
          <Button variant="ghost" size="sm" className="w-full sm:w-auto">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
            Create New Dress
          </h1>
          <p className="text-muted-foreground mt-1">
            Add a new dress to your inventory
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-card rounded-lg border p-6 space-y-4">
          <h2 className="text-lg font-semibold">Basic Information</h2>
          
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="code">
                Code <span className="text-destructive">*</span>
              </Label>
              <Input
                id="code"
                {...register("code", { required: "Code is required" })}
                className={errors.code ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.code && (
                <p className="text-sm text-destructive">{errors.code.message}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                {...register("name", { required: "Name is required" })}
                className={errors.name ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="description"
                {...register("description", { required: "Description is required" })}
                className={errors.description ? "border-destructive" : ""}
                disabled={isLoading}
                rows={4}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="dressOwner">
                Owner <span className="text-destructive">*</span>
              </Label>
              <Input
                id="dressOwner"
                {...register("dressOwner", { required: "Owner is required" })}
                className={errors.dressOwner ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.dressOwner && (
                <p className="text-sm text-destructive">{errors.dressOwner.message}</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg border p-6 space-y-4">
          <h2 className="text-lg font-semibold">Details</h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="category">
                Category <span className="text-destructive">*</span>
              </Label>
              <select
                id="category"
                {...register("category", { required: "Category is required" })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                disabled={isLoading}
              >
                <option value="">Select Category</option>
                {categoriesData?.data.map((cat) => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
              {errors.category && (
                <p className="text-sm text-destructive">{errors.category.message}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="branch">
                Branch <span className="text-destructive">*</span>
              </Label>
              <select
                id="branch"
                {...register("branch", { required: "Branch is required" })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                disabled={isLoading}
              >
                <option value="">Select Branch</option>
                {branchesData?.data.map((branch) => (
                  <option key={branch._id} value={branch._id}>{branch.name}</option>
                ))}
              </select>
              {errors.branch && (
                <p className="text-sm text-destructive">{errors.branch.message}</p>
              )}
            </div>

            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="relatedDresses">Related Dresses</Label>
              <Controller
                control={control}
                name="relatedDresses"
                render={({ field }) => (
                  <div className="space-y-4">
                    <Input
                      value={relatedSearch}
                      onChange={(event) => setRelatedSearch(event.target.value)}
                      placeholder="Search dresses..."
                      disabled={isLoading}
                      className="w-full"
                    />
                    <div className="max-h-96 overflow-y-auto">
                      {relatedOptions.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {relatedOptions.map((dress) => {
                            const checked = field.value?.includes(dress._id);
                            const primaryPhoto = dress.photos && dress.photos.length > 0 
                              ? dress.photos[0] 
                              : '/placeholder-dress.jpg';
                            
                            return (
                              <div
                                key={dress._id}
                                onClick={() => {
                                  if (checked) {
                                    field.onChange(field.value?.filter((value) => value !== dress._id) || []);
                                  } else {
                                    const next = Array.from(new Set([...(field.value || []), dress._id]));
                                    field.onChange(next);
                                  }
                                }}
                                className={`relative cursor-pointer rounded-lg border-2 transition-all ${
                                  checked 
                                    ? 'border-primary ring-2 ring-primary ring-offset-2' 
                                    : 'border-border hover:border-primary/50'
                                }`}
                              >
                                <div className="aspect-square relative overflow-hidden rounded-t-lg">
                                  <Image
                                    src={primaryPhoto}
                                    alt={dress.name}
                                    fill
                                    className="object-cover"
                                  />
                                  {checked && (
                                    <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="h-4 w-4"
                                      >
                                        <polyline points="20 6 9 17 4 12"></polyline>
                                      </svg>
                                    </div>
                                  )}
                                </div>
                                <div className="p-3">
                                  <p className="text-sm font-medium text-center truncate">
                                    {dress.name}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                          {relatedSearch ? "No dresses match your search." : "No other dresses available."}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              />
              <p className="text-sm text-muted-foreground">
                Click on dress cards to select related dresses.
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="color">
                Color <span className="text-destructive">*</span>
              </Label>
              <Input
                id="color"
                {...register("color", { required: "Color is required" })}
                className={errors.color ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.color && (
                <p className="text-sm text-destructive">{errors.color.message}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="size">
                Size <span className="text-destructive">*</span>
              </Label>
              <Input
                id="size"
                {...register("size", { required: "Size is required" })}
                className={errors.size ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.size && (
                <p className="text-sm text-destructive">{errors.size.message}</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg border p-6 space-y-4">
          <h2 className="text-lg font-semibold">Pricing</h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="rentalPrice">
                Rental Price <span className="text-destructive">*</span>
              </Label>
              <Input
                id="rentalPrice"
                type="number"
                step="0.01"
                {...register("rentalPrice", { 
                  required: "Rental price is required",
                  validate: value => {
                    if (value === "") return "Rental price is required";
                    const number = typeof value === "string" ? parseFloat(value) : value;
                    return isNaN(number) || number < 0 ? "Must be a valid positive number" : true;
                  }
                })}
                className={errors.rentalPrice ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.rentalPrice && (
                <p className="text-sm text-destructive">{errors.rentalPrice.message}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="costPrice">
                Cost Price <span className="text-destructive">*</span>
              </Label>
              <Input
                id="costPrice"
                type="number"
                step="0.01"
                {...register("costPrice", { 
                  required: "Cost price is required",
                  validate: value => {
                    if (value === "") return "Cost price is required";
                    const number = typeof value === "string" ? parseFloat(value) : value;
                    return isNaN(number) || number < 0 ? "Must be a valid positive number" : true;
                  }
                })}
                className={errors.costPrice ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.costPrice && (
                <p className="text-sm text-destructive">{errors.costPrice.message}</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg border p-6 space-y-4">
          <h2 className="text-lg font-semibold">Photos</h2>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="photos">Upload Photos</Label>
              <div className="mt-2">
                <label htmlFor="photos" className="cursor-pointer">
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      {uploading ? "Uploading..." : "Click to upload or drag and drop"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      PNG, JPG, GIF up to 10MB
                    </p>
                  </div>
                  <input
                    id="photos"
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={isLoading}
                  />
                </label>
              </div>
            </div>

            {photos.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {photos.map((photo, index) => (
                  <div key={index} className="relative group">
                    <Image
                      src={photo}
                      alt={`Photo ${index + 1}`}
                      width={200}
                      height={200}
                      className="rounded-lg object-cover w-full h-40"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute top-2 right-2 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dresses")}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="bg-gradient-to-r from-brand-hot to-primary">
            {isLoading ? "Creating..." : "Create Dress"}
          </Button>
        </div>
      </form>
    </div>
  );
}

