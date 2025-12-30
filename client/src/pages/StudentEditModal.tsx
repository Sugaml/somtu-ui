import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { updateStudent } from "@/lib/student"; // your API function
import { Student } from "@shared/schema";

interface StudentEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
  token: string;
}

export default function StudentEditModal({ isOpen, onClose, student, token }: StudentEditModalProps) {
  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<Student>>({});

  useEffect(() => {
    if (student) {
      setFormData({
        full_name: student.full_name,
        username: student.username,
        email: student.email,
        dob: student.dob.toString(),
        gender: student.gender,
        level: student.level,
        program: student.program,
        enrollment_year: student.enrollment_year,
        mobile_number: student.mobile_number,
      });
    }
  }, [student]);

  const handleChange = (field: keyof Student, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSave = async () => {
    try {
      await updateStudent(student.id, formData, token);
      queryClient.invalidateQueries({ queryKey: ["student", student.id] });
      toast({ title: "Student updated", description: "Student details updated successfully" });
      onClose();
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl p-6 overflow-auto max-h-[90vh]">
        <CardHeader>
          <CardTitle>Edit Student</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Full Name</Label>
              <Input value={formData.full_name || ""} onChange={(e) => handleChange("full_name", e.target.value)} />
            </div>
            <div>
              <Label>Username</Label>
              <Input value={formData.username || ""} onChange={(e) => handleChange("username", e.target.value)} />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={formData.email || ""} onChange={(e) => handleChange("email", e.target.value)} />
            </div>
            <div>
              <Label>Date of Birth</Label>
              <Input type="date" value={formData.dob || ""} onChange={(e) => handleChange("dob", e.target.value)} />
            </div>

            {/* Gender Dropdown */}
            <div>
              <Label>Gender</Label>
              <Select value={formData.gender || ""} onValueChange={(val) => handleChange("gender", val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Level Dropdown */}
            <div>
              <Label>Level</Label>
              <Select value={formData.level || ""} onValueChange={(val) => handleChange("level", val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Bachelors">Bachelors</SelectItem>
                  <SelectItem value="Masters">Masters</SelectItem>
                  <SelectItem value="PhD">PhD</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Program</Label>
              <Input value={formData.program || ""} onChange={(e) => handleChange("program", e.target.value)} />
            </div>
            <div>
              <Label>Enrollment Year</Label>
              <Input value={formData.enrollment_year || ""} onChange={(e) => handleChange("enrollment_year", e.target.value)} />
            </div>
            <div>
              <Label>Mobile Number</Label>
              <Input value={formData.mobile_number || ""} onChange={(e) => handleChange("mobile_number", e.target.value)} />
            </div>
          </div>

          <div className="flex justify-end space-x-2 mt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
