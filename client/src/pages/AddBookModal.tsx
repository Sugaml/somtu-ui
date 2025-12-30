import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Book, Save, Upload, Image as ImageIcon, X } from "lucide-react";
import { uploadProfileImage } from "@/lib/profile";

const addBookSchema = z.object({
  title: z.string().min(1, "Title is required"),
  author: z.string().min(1, "Author is required"),
  isbn: z.string().optional(),
  publisher: z.string().optional(),
  edition: z.string().optional(),
  category_id: z.string(),
  program_id: z.string(),
  total_copies: z.number().min(1, "At least 1 copy is required"),
  description: z.string().optional(),
  cover_image: z.string().optional().or(z.literal("")),
  accession_type: z.enum(["auto", "range"]),
  start_value: z.number().optional(),
  end_value: z.number().optional(),
}).refine((data) => {
  if (data.accession_type === "range") {
    return (
      data.start_value !== undefined &&
      data.end_value !== undefined &&
      data.start_value < data.end_value
    );
  }
  return true;
}, {
  message: "For range, valid start and end values are required",
  path: ["start_value"],
});

type AddBookFormData = z.infer<typeof addBookSchema>;
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

interface CreateBookModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateBookModal({ open, onOpenChange }: CreateBookModalProps) {
  const { toast } = useToast();
  const token = localStorage.getItem("auth-token") || "";

  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [programs, setPrograms] = useState<{ id: string; name: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [localPreview, setLocalPreview] = useState<string>("");

  const form = useForm<AddBookFormData>({
    resolver: zodResolver(addBookSchema),
    defaultValues: {
      title: "",
      author: "",
      isbn: "",
      publisher: "",
      edition: "",
      category_id: "",
      program_id: "",
      total_copies: 1,
      description: "",
      cover_image: "",
      accession_type: "auto",
      start_value: undefined,
      end_value: undefined,
    },
  });

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/categories`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Failed to fetch categories");
      const data = await res.json();
      setCategories(data.data || []);
    } catch (err: any) {
      toast({ title: "Error fetching categories", description: err.message, variant: "destructive" });
    }
  };

  // Fetch programs
  const fetchPrograms = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/programs`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Failed to fetch programs");
      const data = await res.json();
      setPrograms(data.data || []);
    } catch (err: any) {
      toast({ title: "Error fetching programs", description: err.message, variant: "destructive" });
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchPrograms();
  }, []);

  const toAbsoluteUrl = (url: string | undefined) => {
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    return `http://localhost:8080/${url.replace(/^\/+/, "")}`;
  };

  // Image upload
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const obj = URL.createObjectURL(file);
      setLocalPreview(obj);
      const url = await uploadProfileImage(token, file);
      form.setValue("cover_image", url, { shouldValidate: true });
      setLocalPreview("");
      toast({ title: "Cover uploaded", description: "Image uploaded successfully." });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err?.message || "Could not upload image", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const addBookMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`${API_BASE_URL}/books`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to add book");
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({ title: "Book added", description: `"${data.title}" added successfully` });
    },
    onError: (error: any) => {
      toast({ title: "Error adding book", description: error.message, variant: "destructive" });
    },
  });

  // Form submission
  const onSubmit = async (data: AddBookFormData) => {
    setIsSubmitting(true);
    try {
      let payload: any = { ...data };
      if (data.accession_type === "range") {
        payload.total_copies = (data.end_value ?? 0) - (data.start_value ?? 0) + 1;
      }
      await addBookMutation.mutateAsync(payload);

      // ✅ Close modal and reset form
      onOpenChange(false);
      form.reset();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add New Book</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Cover upload */}
              <div className="md:col-span-2">
                <Label className="mb-2 block">Cover Image</Label>
                <div className="flex items-start gap-4">
                  <div
                    className="relative w-28 h-36 rounded border bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {localPreview || form.watch("cover_image") ? (
                      <img
                        src={localPreview || toAbsoluteUrl(form.watch("cover_image") as string)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-gray-400" />
                    )}
                    {uploading && (
                      <div className="absolute inset-0 bg-white/60 flex items-center justify-center text-xs text-gray-700">
                        Uploading...
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileSelect}
                      />
                      <Button type="button" variant="outline" disabled={uploading} onClick={() => fileInputRef.current?.click()}>
                        <Upload className="w-4 h-4 mr-2" /> {uploading ? "Uploading..." : "Upload"}
                      </Button>
                      {form.watch("cover_image") && (
                        <Button type="button" variant="ghost" onClick={() => form.setValue("cover_image", "", { shouldValidate: true })}>
                          <X className="w-4 h-4 mr-2" /> Remove
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">Accepted: JPG, PNG.</p>
                  </div>
                </div>
              </div>

              {/* Title */}
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem>
                  <FormLabel>Book Title *</FormLabel>
                  <FormControl><Input placeholder="Enter book title" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Author */}
              <FormField control={form.control} name="author" render={({ field }) => (
                <FormItem>
                  <FormLabel>Author *</FormLabel>
                  <FormControl><Input placeholder="Enter author name" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Category */}
              <FormField control={form.control} name="category_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>Category *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Total Copies */}
              <FormField control={form.control} name="total_copies" render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Copies *</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Accession Type */}
              <FormField control={form.control} name="accession_type" render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Accession Type *</FormLabel>
                  <div className="flex gap-6">
                    <label className="flex items-center space-x-2">
                      <input type="radio" value="auto" checked={field.value === "auto"} onChange={field.onChange} /> Auto
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="radio" value="range" checked={field.value === "range"} onChange={field.onChange} /> Range
                    </label>
                  </div>
                  <FormMessage />
                </FormItem>
              )} />

              {form.watch("accession_type") === "range" && (
                <>
                  <FormField control={form.control} name="start_value" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Number *</FormLabel>
                      <FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="end_value" render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Number *</FormLabel>
                      <FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </>
              )}

              {/* Description */}
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Description</FormLabel>
                  <FormControl><Textarea rows={4} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t">
              <Button type="submit" disabled={isSubmitting || uploading}>
                {isSubmitting ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save</>}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
