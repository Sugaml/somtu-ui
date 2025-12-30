import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Book, Save, Upload, FileDown, X } from "lucide-react";
import * as XLSX from "xlsx";

const addStudentSchema = z.object({
  full_name: z.string().min(1, "Full name is required"),
  email: z.string().optional(),
  username: z.string().min(6, "Username is required"),
  password: z.string().min(3, "Password is required"),
  program: z.string().optional(),
  student_id: z.string().optional(),
  gender: z.string().optional(),
  level: z.string().optional(),
  role: z.string().optional(),
  dob: z.string().optional(),
  semester: z.string().optional(),
  mobile_number: z.string().optional(),
  batch: z.string().optional(),
  enrollment_year: z.string().optional(),
});
type AddStudentFormData = z.infer<typeof addStudentSchema>;

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

const requiredHeaders = [
  "full_name",
  "username",
  "password",
  "program",
  "student_id",
  "level",
  "role",
  "semester",
  "mobile_number",
  "email",
  "batch",
  "enrollment_year",
];

interface StudentAddModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function StudentAddModal({ isOpen, onClose }: StudentAddModalProps) {
  const { toast } = useToast();
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [excelValid, setExcelValid] = useState(false);
  const [parsedStudents, setParsedStudents] = useState<AddStudentFormData[]>([]);

  const form = useForm<AddStudentFormData>({
    resolver: zodResolver(addStudentSchema),
    defaultValues: {
      full_name: "",
      email: "",
      username: "",
      password: "",
      program: "",
      student_id: "",
      role: "student",
      dob: "",
      semester: "",
      gender: "",
      level: "",
      mobile_number: "",
      batch: "",
      enrollment_year: "",
    },
  });

  const addStudentMutation = useMutation({
    mutationFn: async (data: AddStudentFormData) => {
      const res = await fetch(`${API_BASE_URL}/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth-token")}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.json()).message || "Failed to add student");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({ title: "Student created", description: `"${data.full_name}" has been added` });
      onClose();
    },
    onError: (err) => toast({ title: "Error", description: (err as Error).message, variant: "destructive" }),
  });

  const bulkAddStudentsMutation = useMutation({
    mutationFn: async (students: AddStudentFormData[]) => {
      const payload = students.map(row => ({
      ...row,
      student_id: row.student_id?.toString() || "",
      mobile_number: row.mobile_number?.toString() || "",
      batch: row.batch?.toString() || "",
      enrollment_year: row.enrollment_year?.toString() || "",
    }));
      const res = await fetch(`${API_BASE_URL}/students/bulk`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth-token")}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error((await res.json()).message || "Failed bulk upload");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({ title: "Bulk upload successful", description: `${data.count} students added` });
      onClose();
    },
    onError: (err) => toast({ title: "Error", description: (err as Error).message, variant: "destructive" }),
  });

  const onSubmit = async (data: AddStudentFormData) => {
    setIsSubmitting(true);
    try {
      await addStudentMutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setExcelFile(file);
    setExcelValid(false);
    setParsedStudents([]);
  };

  const validateExcel = async () => {
    if (!excelFile) return toast({ title: "No file selected", variant: "destructive" });
    const data = await excelFile.arrayBuffer();
    const wb = XLSX.read(data, { type: "array" });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const jsonData: AddStudentFormData[] = XLSX.utils.sheet_to_json(ws, {
      header: requiredHeaders,
      range: 1,
      defval: "",
    }) as AddStudentFormData[];
    setParsedStudents(jsonData);
    setExcelValid(true);
    toast({ title: "Excel validated", description: `${jsonData.length} students ready` });
  };

  const uploadExcel = () => {
    if (excelValid && parsedStudents.length > 0) bulkAddStudentsMutation.mutate(parsedStudents);
  };

  const downloadTemplate = (ext: "csv" | "xlsx") => {
    const ws = XLSX.utils.json_to_sheet([Object.fromEntries(requiredHeaders.map(h => [h, ""]))]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, `student_template.${ext}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl p-6 overflow-auto max-h-[90vh] relative">
        {/* Close X */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
        >
          <X className="w-5 h-5" />
        </button>

        <CardHeader>
          <CardTitle>Add Student</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Toggle Single/Bulk */}
          <div className="flex justify-center mb-6 space-x-4">
            <Button variant={mode === "single" ? "default" : "outline"} onClick={() => setMode("single")}>
              Single
            </Button>
            <Button variant={mode === "bulk" ? "default" : "outline"} onClick={() => setMode("bulk")}>
              Bulk
            </Button>
          </div>

          {mode === "single" && (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="full_name" render={({ field }) => (
                    <FormItem><FormLabel>Full Name *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="username" render={({ field }) => (
                    <FormItem><FormLabel>Username *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="password" render={({ field }) => (
                    <FormItem><FormLabel>Password *</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="dob" render={({ field }) => (
                    <FormItem><FormLabel>Date of Birth</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="mobile_number" render={({ field }) => (
                    <FormItem><FormLabel>Mobile</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="gender" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select Gender" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="level" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select Level" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="master">Master</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="program" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Program</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select Program" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="MBA">MBA</SelectItem>
                          <SelectItem value="MBAIT">MBAIT</SelectItem>
                          <SelectItem value="MBAFC">MBAFC</SelectItem>
                          <SelectItem value="MBA GLM">MBA GLM</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="semester" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Semester</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select Semester" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="1">1</SelectItem>
                          <SelectItem value="2">2</SelectItem>
                          <SelectItem value="3">3</SelectItem>
                          <SelectItem value="4">4</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="batch" render={({ field }) => (
                    <FormItem><FormLabel>Batch</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="enrollment_year" render={({ field }) => (
                    <FormItem><FormLabel>Enrollment Year</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="student_id" render={({ field }) => (
                    <FormItem><FormLabel>Student ID</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>

                <div className="flex justify-end space-x-2 mt-4">
                  <Button variant="outline" onClick={onClose}>Cancel</Button>
                  <Button type="submit" disabled={isSubmitting}><Save className="w-4 h-4 mr-2" /> Add</Button>
                </div>
              </form>
            </Form>
          )}

          {mode === "bulk" && (
            <div className="space-y-4">
              <div className="flex space-x-3">
                <Button variant="secondary" onClick={() => downloadTemplate("xlsx")}><FileDown className="w-4 h-4 mr-2" /> XLSX Template</Button>
                <Button variant="secondary" onClick={() => downloadTemplate("csv")}><FileDown className="w-4 h-4 mr-2" /> CSV Template</Button>
              </div>
              <Input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} />
              <div className="flex space-x-3 mt-2">
                <Button onClick={validateExcel} variant="secondary">Validate</Button>
                <Button onClick={uploadExcel} disabled={!excelValid || parsedStudents.length === 0} className="bg-green-600 text-white">
                  <Upload className="w-4 h-4 mr-2" /> Upload
                </Button>
              </div>
              {parsedStudents.length > 0 && (
                <p className="text-sm text-gray-600">{parsedStudents.length} students ready.</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
