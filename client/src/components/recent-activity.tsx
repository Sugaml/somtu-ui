import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Book,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  Hand,
  FileText,
} from "lucide-react";
import { AuditLogResponse } from "@/lib/auditlog";
import { formatDistanceToNow } from "date-fns";

interface RecentActivityProps {
  activities: AuditLogResponse[];
  title?: string;
}

const activityIcons: Record<
  string,
  { icon: React.ElementType; color: string }
> = {
  CREATE: { icon: ArrowUp, color: "tu-bg-blue" },
  UPDATE: { icon: ArrowDown, color: "tu-bg-green" },
  DELETE: { icon: AlertTriangle, color: "tu-bg-amber" },
  REQUEST: { icon: Hand, color: "bg-purple-500" },
  DEFAULT: { icon: FileText, color: "bg-gray-400" },
};

export default function RecentActivity({
  activities,
  title = "Recent Activity",
}: RecentActivityProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="px-6 py-4 border-b">
        <CardTitle className="text-lg font-semibold text-gray-900">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {activities.map((activity) => {
            const action = activity.action?.toUpperCase() ?? "DEFAULT";
            const { icon: Icon, color } = activityIcons[action] || activityIcons.DEFAULT;

            return (
              <div key={activity.id} className="flex items-start space-x-3">
                <div className={`${color} p-2 rounded-full`}>
                  <Icon className="text-white text-xs w-3 h-3" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">
                    {activity.title || "No Title"} ({action})
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
