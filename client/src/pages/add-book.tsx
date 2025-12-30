import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Navbar from "@/components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Book, Save, Upload, Image as ImageIcon, X } from "lucide-react";
import { uploadProfileImage } from "@/lib/profile";
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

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

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

type AddBookFormData = z.infer<typeof addBookSchema>;

export default function AddBook() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const token = localStorage.getItem("auth-token") || "";

  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [programs, setPrograms] = useState<{ id: string; name: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [localPreview, setLocalPreview] = useState<string>("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/categories`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch categories");
        const data = await res.json();
        setCategories(data.data || []);
      } catch (err: any) {
        toast({ title: "Error fetching categories", description: err.message, variant: "destructive" });
      }
    };
    fetchCategories();
  }, []);

  // Fetch programs
  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/programs`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch programs");
        const data = await res.json();
        setPrograms(data.data || []);
      } catch (err: any) {
        toast({ title: "Error fetching programs", description: err.message, variant: "destructive" });
      }
    };
    fetchPrograms();
  }, []);

  // Form setup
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

  function toAbsoluteUrl(url: string | undefined) {
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    return `http://localhost:8080/${url.replace(/^\/+/, "")}`;
  }

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  // Image upload handler
  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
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
  }

  // Mutation
  const addBookMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`${API_BASE_URL}/books`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to add book");
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({ title: "Book added successfully", description: `"${data.title}" added to library` });
      setLocation("/inventory-management");
    },
    onError: (error: any) => {
      toast({ title: "Error adding book", description: error.message, variant: "destructive" });
    },
  });

  const onSubmit = async (data: AddBookFormData) => {
    setIsSubmitting(true);
    try {
      let payload: any = {
        title: data.title,
        author: data.author,
        isbn: data.isbn,
        publisher: data.publisher,
        edition: data.edition,
        category_id: data.category_id,
        program_id: data.program_id,
        description: data.description,
        cover_image: data.cover_image,
        accession_type: data.accession_type,
      };

      if (data.accession_type === "auto") {
        payload.total_copies = data.total_copies;
      } else if (data.accession_type === "range") {
        payload.start_value = data.start_value;
        payload.end_value = data.end_value;
        payload.total_copies = (data.end_value ?? 0) - (data.start_value ?? 0) + 1; // auto-calc
      }

      await addBookMutation.mutateAsync(payload);
    } finally {
      setIsSubmitting(false);
    }
  };

  const navigationItems = [
    { label: "Analytics", path: "/librarian-dashboard" },
    { label: "Inventory", path: "/inventory-management" },
    { label: "Students", path: "/student-management" },
    { label: "Issues", path: "/issue-management" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        title="SOMTU Library - Admin"
        showBackButton
        backPath="/inventory-management"
        navigationItems={navigationItems}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Book className="tu-text-blue mr-3" /> Add New Book
          </h1>
          <p className="text-gray-600 mt-1">Add a new book to the library inventory</p>
        </div>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Book Information</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Cover upload */}
                  <div className="md:col-span-2">
                    <Label className="mb-2 block">Cover Image</Label>
                    <div className="flex items-start gap-4">
                      <div
                        className="relative w-28 h-36 rounded border bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer"
                        onClick={() => {
                          if (localPreview || form.watch("cover_image")) setIsPreviewOpen(true);
                          else fileInputRef.current?.click();
                        }}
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
                          <Button
                            type="button"
                            variant="outline"
                            className="flex items-center"
                            disabled={uploading}
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Upload className="w-4 h-4 mr-2" />{" "}
                            {uploading ? "Uploading..." : "Upload cover"}
                          </Button>
                          {form.watch("cover_image") && (
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() =>
                                form.setValue("cover_image", "", { shouldValidate: true })
                              }
                            >
                              <X className="w-4 h-4 mr-2" /> Remove
                            </Button>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">Accepted: JPG, PNG.</p>
                      </div>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Book Title *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter book title" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="author"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Author *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter author name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* <FormField
                    control={form.control}
                    name="isbn"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ISBN *</FormLabel>
                        <FormControl>
                          <Input placeholder="978-9937-11-XXX-X" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  /> */}

                  <FormField
                    control={form.control}
                    name="publisher"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Publisher </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter publisher name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="edition"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Edition </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter edition" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Category select */}
                  <FormField
                    control={form.control}
                    name="category_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((c) => (
                              <SelectItem key={c.id} value={c.id}>
                                {c.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Program select */}
                  {/* <FormField
                    control={form.control}
                    name="program_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Program *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select program" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {programs.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  /> */}

                   <FormField
                      control={form.control}
                      name="total_copies"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Copies *</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min={1}
                              placeholder="1"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                  {/* Copies & Accession Type */}
                  <FormField
                    control={form.control}
                    name="accession_type"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Accession Type *</FormLabel>
                        <div className="flex gap-6">
                          <label className="flex items-center space-x-2">
                            <input
                              type="radio"
                              value="auto"
                              checked={field.value === "auto"}
                              onChange={field.onChange}
                            />
                            <span>Auto Serial</span>
                          </label>
                          <label className="flex items-center space-x-2">
                            <input
                              type="radio"
                              value="range"
                              checked={field.value === "range"}
                              onChange={field.onChange}
                            />
                            <span>Range</span>
                          </label>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* {form.watch("accession_type") === "auto" && ( */}
                   
                  {/* } */}

                  {form.watch("accession_type") === "range" && (
                    <div className="grid grid-cols-2 gap-6 md:col-span-2">
                      <FormField
                        control={form.control}
                        name="start_value"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Start Number *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="1001"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="end_value"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>End Number *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="1050"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Brief description..." rows={4} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Hidden field for cover_image */}
                <input type="hidden" {...form.register("cover_image")} />

                {/* Preview dialog */}
                <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                  <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                      <DialogTitle>Cover Preview</DialogTitle>
                    </DialogHeader>
                    <div className="w-full">
                      {localPreview || form.watch("cover_image") ? (
                        <img
                          src={localPreview || toAbsoluteUrl(form.watch("cover_image") as string)}
                          className="w-full h-auto rounded"
                        />
                      ) : (
                        <div className="text-sm text-gray-500">No image selected</div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Submit */}
                <div className="flex items-center justify-end space-x-4 pt-6 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/inventory-management")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting || uploading}
                    className="flex items-center"
                  >
                    {isSubmitting ? (
                      "Saving..."
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" /> Save Book
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
