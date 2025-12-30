import { Student, StudentQueryParams,StudentResponse } from "@shared/schema";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;


export const fetchStudents = async (
  params: StudentQueryParams,
  token: string
): Promise<StudentResponse> => {
  const url = new URL(`${API_BASE_URL}/students`);

  if (params.full_name) url.searchParams.append("full_name", params.full_name);
  if (params.program) url.searchParams.append("program", params.program);
  if (params.username) url.searchParams.append("username", params.username);
  if (params.email) url.searchParams.append("email", params.email);
  if (params.student_id) url.searchParams.append("student_id", params.student_id);
  if (params.dob) url.searchParams.append("dob", params.dob);
  if (params.page) url.searchParams.append("page", String(params.page));
  if (params.size) url.searchParams.append("size", String(params.size));

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch students");
  }

  const json = await response.json();
  console.log("student API response:", json);

  const students: Student[] = json.data.map((item: any): Student => ({
    id: item.id,
    full_name: item.full_name,
    username: item.username,
    email: item.email,
    image: item.image,
    gender: item.gender,
    level: item.level,
    role: item.role,
    mobile_number: item.mobile_number,
    dob: item.dob,
    enrollment_year: item.enrollment_year,
    student_id: item.student_id,
    program: item.program,
    borrowedCount: item.borrowed_count,
    overdueCount: item.overdue_count,
    fines: item.fines,
    status: item.status,
    profileImage: item.profile_image,
  }));

  return {
    students,
    total: json.count,
    page: json.page,
    size: json.size,
  };
};
  

  export const fetchStudent = async (
    params: StudentQueryParams,
    id: string,
    token: string
  ): Promise<Student> => {
    const url = new URL(`${API_BASE_URL}/students/` + id);
  
    if (params.full_name) url.searchParams.append("search", params.full_name);
    if (params.program) url.searchParams.append("program", params.program);
    if (params.username) url.searchParams.append("username", params.username);
    if (params.email) url.searchParams.append("email", params.email);
    if (params.student_id) url.searchParams.append("student_id", params.student_id);
    if (params.dob) url.searchParams.append("dob", params.dob);
  
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
  
    if (!response.ok) {
      throw new Error("Failed to fetch student");
    }
  
    const json = await response.json();
  
    const mappedResponse: Student = {
      id: json.data.id,
      full_name: json.data.full_name,
      email: json.data.email,
      role: json.data.role,
      gender: json.data.gender,
      image: json.data.image,
      level: json.data.level,
      username: json.data.username,
      mobile_number: json.data.mobile_number,
      dob: json.data.dob,
      enrollment_year: json.data.enrollment_year,
      student_id: json.data.student_id,
      program: json.data.program,
      borrowedCount: json.data.borrowed_count,
      overdueCount: json.data.overdue_count,
      fines: json.data.fines,
      status: json.data.status,
      profileImage: json.data.profile_image,
    };
  
    return mappedResponse;
  };

  export async function updateStudent(
  id: string,
  data: Partial<Student>,
  token: string
): Promise<Student> {
  const res = await fetch(`${API_BASE_URL}/users/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to update student");
  }

  return res.json();
}