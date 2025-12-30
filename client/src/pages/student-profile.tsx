import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  UserIcon,
  AtSymbolIcon,
  IdentificationIcon,
  AcademicCapIcon,
  CalendarIcon,
  PhoneIcon
} from "@heroicons/react/24/outline";
import { Student } from "@shared/schema";

export default function StudentProfile({
  student,
  isLoading,
  isError,
  editing = false,
  formData,
  handleChange,
  handleSave,
  isSaving = false
}: {
  student: Student | undefined;
  isLoading: boolean;
  isError: boolean;
  editing?: boolean;
  formData?: Partial<Student>;
  handleChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSave?: () => void;
  isSaving?: boolean;
}) {
  return (
    <Card>
      <CardContent className="py-6 text-gray-800 bg-white">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-4 w-2/3 rounded-md" />
            ))}
          </div>
        ) : isError || !student ? (
          <p className="text-red-600 font-semibold">
            Failed to load student details.
          </p>
        ) : (
          <dl className="grid grid-cols-2 gap-x-8 gap-y-6">

            {/* Full Name */}
            <div className="flex flex-col space-y-1">
              <div className="flex items-center space-x-3">
                <UserIcon className="h-6 w-6 text-indigo-600" />
                <dt className="text-sm font-semibold text-gray-900">Full Name</dt>
              </div>
              <dd className="mt-1 text-sm text-gray-600">
                {editing ? (
                  <input
                    name="full_name"
                    value={formData?.full_name || student?.full_name || ""}
                    onChange={handleChange}
                    className="border rounded-md px-2 py-1 w-full"
                  />
                ) : (
                  student?.full_name
                )}
              </dd>
            </div>

            {/* Email */}
            <div className="flex flex-col space-y-1">
              <div className="flex items-center space-x-3">
                <IdentificationIcon className="h-6 w-6 text-indigo-600" />
                <dt className="text-sm font-semibold text-gray-900">Email</dt>
              </div>
              <dd className="mt-1 text-sm text-gray-600">
                {editing ? (
                  <input
                    name="email"
                    value={formData?.email || student?.email || ""}
                    onChange={handleChange}
                    className="border rounded-md px-2 py-1 w-full"
                  />
                ) : (
                  student?.email
                )}
              </dd>
            </div>

            {/* Mobile Number */}
            <div className="flex flex-col space-y-1">
              <div className="flex items-center space-x-3">
                <PhoneIcon className="h-6 w-6 text-indigo-600" />
                <dt className="text-sm font-semibold text-gray-900">Mobile Number</dt>
              </div>
              <dd className="mt-1 text-sm text-gray-600">
                {editing ? (
                  <input
                    name="mobile_number"
                    value={formData?.mobile_number || student?.mobile_number || ""}
                    onChange={handleChange}
                    className="border rounded-md px-2 py-1 w-full"
                  />
                ) : (
                  student?.mobile_number
                )}
              </dd>
            </div>

            {/* Program */}
            <div className="flex flex-col space-y-1">
              <div className="flex items-center space-x-3">
                <AcademicCapIcon className="h-6 w-6 text-indigo-600" />
                <dt className="text-sm font-semibold text-gray-900">Program</dt>
              </div>
              <dd className="mt-1 text-sm text-gray-600">
                {editing ? (
                  <input
                    name="program"
                    value={formData?.program || student?.program || ""}
                    onChange={handleChange}
                    className="border rounded-md px-2 py-1 w-full"
                  />
                ) : (
                  student?.program
                )}
              </dd>
            </div>

            {/* Save button */}
            {editing && handleSave && (
              <div className="col-span-2 mt-4">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  {isSaving ? "Saving..." : "Save"}
                </button>
              </div>
            )}

          </dl>
        )}
      </CardContent>
    </Card>
  );
}
