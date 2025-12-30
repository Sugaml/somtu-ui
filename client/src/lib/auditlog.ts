import { AuditLogQueryParams, AuditLogResponse } from "@shared/schema";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

    
  export const fetchAuditLogs = async (
    params: AuditLogQueryParams,
    token: string
  ): Promise<{ auditlogs: AuditLogResponse[]; total: number }> => {
    const url = new URL(`${API_BASE_URL}/auditlog`);
  
    if (params.search) url.searchParams.append("search", params.search);
    if (params.title) url.searchParams.append("title", params.title);
    if (params.action) url.searchParams.append("action", params.action);
    if (params.module) url.searchParams.append("module", params.module);
    if (params.page) url.searchParams.append("page", params.page.toString());
    if (params.size) url.searchParams.append("size", params.size.toString());
  
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
  
    if (!response.ok) throw new Error("Failed to fetch audit logs");
  
    const json = await response.json();
  
    return {
      auditlogs: json.data.map((item: any): AuditLogResponse => ({
        id: item.id,
        created_at: item.created_at,
        updated_at: item.updated_at,
        module: item.module,
        title: item.title,
        user_id: item.user_id,
        action: item.action,
        performed_by: item.performed_by,
        data: item.data,
        details: item.details,
        remarks: item.remarks,
        is_active: item.is_active,
      })),
      total: json.count,
    };
  };
  