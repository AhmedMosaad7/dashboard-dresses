/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useDress, useUpdateDress, useDresses } from "@/lib/api/hooks/dresses.hooks";
import { Textarea } from "@/components/ui/textarea";
import { useCategories } from "@/lib/api/hooks/categories.hooks";
import { useBranches } from "@/lib/api/hooks/branches.hooks";
import { ArrowLeft, Upload, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import { LoadingSpinner } from "@/components/loading-spinner";
import { ICategory, UpdateDressDTO } from "@/types";

interface DressFormData {
  name: string;
  code: string | number;
  description: string;
  dressOwner: string;
  categories: string[];
  branch: string;
  relatedDresses: string[];
  color: string;
  size: string;
  rentalPrice: number | string;
  costPrice: number | string;
  isAvailable: boolean;
}

export default function EditDressPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { toast } = useToast();
  const { data: dressData, isLoading: isDressLoading } = useDress(id);
  const updateMutation = useUpdateDress();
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
    // Filter out the current dress being edited
    return dressesData.data.filter((dress) => dress._id !== id);
  }, [dressesData, id]);
  const { register, handleSubmit, control, formState: { errors }, reset, setValue, watch, setError } = useForm<DressFormData>({
    defaultValues: {
      relatedDresses: [],
      categories: [],
    },
  });

  const isAvailable = watch("isAvailable");
  const selectedCategories = watch("categories");

  useEffect(() => {
    // Only reset form when dress data, categories, and branches are all loaded
    if (dressData?.data && categoriesData?.data && branchesData?.data) {
      const dress = dressData.data;
      
      // Get category IDs - handle array of categories
      const categoryIds = Array.isArray(dress.categories)
        ? dress.categories.map((cat: ICategory) => 
            typeof cat === "object" ? cat._id : cat
          ).filter(Boolean)
        : [];
      
      // Get branch ID - check if it's an object or already an ID
      const branchId = typeof dress.branch === "object" 
        ? (dress.branch as any)._id 
        : dress.branch;
      
      // Verify the IDs exist in the loaded data
      const validCategoryIds = categoryIds.filter((catId: string) => 
        categoriesData.data.some(cat => cat._id === catId)
      );
      const branchExists = branchesData.data.some(br => br._id === branchId);
      
      reset({
        name: dress.name,
        code: dress.code,
        description: dress.description,
        dressOwner: dress.dressOwner,
        categories: validCategoryIds,
        branch: branchExists ? branchId : "",
        relatedDresses: Array.isArray(dress.relatedDresses)
          ? dress.relatedDresses
              .map((related: any) => (typeof related === "object" ? related._id : related))
              .filter(Boolean)
          : [],
        color: dress.color,
        size: dress.size,
        rentalPrice: dress.rentalPrice,
        costPrice: dress.costPrice ?? "",
        isAvailable: dress.isAvailable,
      });
      setPhotos(dress.photos || []);
    }
  }, [dressData, categoriesData, branchesData, reset]);

  const isLoading = updateMutation.isPending || uploading || isDressLoading;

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
        formData.append("upload_preset", "dresses");
        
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
    
    // Cost price is optional
    let costPriceNumber: number | undefined = undefined;
    if (data.costPrice !== "" && data.costPrice !== undefined) {
      costPriceNumber = typeof data.costPrice === "string" ? parseFloat(data.costPrice) : data.costPrice;
      if (isNaN(costPriceNumber)) {
        costPriceNumber = undefined;
      }
    }

    if (isNaN(rentalPriceNumber)) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Rental price must be a valid number.",
      });
      return;
    }

    // Convert code to number if it's a string and provided
    let codeNumber: number | undefined = undefined;
    if (data.code !== undefined) {
      codeNumber = typeof data.code === 'string' ? parseInt(data.code, 10) : data.code;
      if (isNaN(codeNumber)) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Dress code must be a valid number.",
        });
        return;
      }
    }

    // Validate at least one category is selected
    if (!data.categories || data.categories.length === 0) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "At least one category is required.",
      });
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { code: _, costPrice: __, ...restData } = data;
    const payload: UpdateDressDTO = {
      ...restData,
      ...(codeNumber !== undefined && { code: codeNumber }),
      categories: data.categories.filter(Boolean),
      relatedDresses: data.relatedDresses?.filter(Boolean) || [],
      rentalPrice: rentalPriceNumber,
      ...(costPriceNumber !== undefined ? { costPrice: costPriceNumber } : {}),
      photos,
    };

    try {
      await updateMutation.mutateAsync({ id, data: payload });
      toast({
        title: "Success",
        description: "Dress updated successfully",
      });
      router.push(`/dresses/${id}`);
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
          description: error.message || "Failed to update dress",
        });
      }
    }
  };

  if (isDressLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <Link href={`/dresses/${id}`}>
          <Button variant="ghost" size="sm" className="w-full sm:w-auto">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-hot to-brand-lavender bg-clip-text text-transparent">
            Edit Dress
          </h1>
          <p className="text-muted-foreground mt-1">
            Update dress information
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
              <Label>
                Categories <span className="text-destructive">*</span>
              </Label>
              <div className="flex flex-wrap gap-2 p-3 border rounded-md min-h-[42px] bg-background">
                {selectedCategories?.length > 0 ? (
                  selectedCategories.map((catId) => {
                    const cat = categoriesData?.data.find(c => c._id === catId);
                    return cat ? (
                      <span
                        key={catId}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-sm"
                      >
                        {cat.name}
                        <button
                          type="button"
                          onClick={() => setValue("categories", selectedCategories.filter(id => id !== catId))}
                          className="hover:bg-primary/20 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ) : null;
                  })
                ) : (
                  <span className="text-muted-foreground text-sm">Select categories...</span>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2 max-h-40 overflow-y-auto">
                {categoriesData?.data.map((cat) => {
                  const isSelected = selectedCategories?.includes(cat._id);
                  return (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setValue("categories", selectedCategories.filter(id => id !== cat._id));
                        } else {
                          setValue("categories", [...(selectedCategories || []), cat._id]);
                        }
                      }}
                      className={`p-2 text-sm rounded-md border transition-all ${
                        isSelected 
                          ? 'border-primary bg-primary/10 text-primary' 
                          : 'border-border hover:border-primary/50'
                      }`}
                      disabled={isLoading}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
              {errors.categories && (
                <p className="text-sm text-destructive">{errors.categories.message}</p>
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
                          {relatedOptions.map((dressItem) => {
                            const checked = field.value?.includes(dressItem._id);
                            const primaryPhoto = dressItem.photos && dressItem.photos.length > 0 
                              ? dressItem.photos[0] 
                              : '/placeholder-dress.jpg';
                            
                            return (
                              <div
                                key={dressItem._id}
                                onClick={() => {
                                  if (checked) {
                                    field.onChange(field.value?.filter((value) => value !== dressItem._id) || []);
                                  } else {
                                    const next = Array.from(new Set([...(field.value || []), dressItem._id]));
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
                                    alt={dressItem.name}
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
                                    {dressItem.name}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                          {relatedSearch
                            ? "No dresses match your search."
                            : "No other dresses available."}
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

          <div className="flex items-center space-x-2">
            <Checkbox
              id="isAvailable"
              checked={isAvailable}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setValue("isAvailable", e.target.checked)}
              disabled={isLoading}
            />
            <Label htmlFor="isAvailable" className="cursor-pointer">
              Available for Rental
            </Label>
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
                Cost Price <span className="text-muted-foreground text-xs">(optional)</span>
              </Label>
              <Input
                id="costPrice"
                type="number"
                step="0.01"
                placeholder="Leave empty if not applicable"
                {...register("costPrice", { 
                  validate: value => {
                    if (value === "" || value === undefined) return true;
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
            onClick={() => router.push(`/dresses/${id}`)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="bg-gradient-to-r from-brand-hot to-primary">
            {isLoading ? "Updating..." : "Update Dress"}
          </Button>
        </div>
      </form>
    </div>
  );
}

