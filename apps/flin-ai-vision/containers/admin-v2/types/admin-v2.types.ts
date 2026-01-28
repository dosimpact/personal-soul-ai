// Admin V2 공통 타입 정의

export interface AdminV2MenuItem {
  id: string;
  label: string;
  href: string;
  icon?: string;
  children?: AdminV2MenuItem[];
  badge?: string | number;
  active?: boolean;
}

export interface AdminV2Breadcrumb {
  label: string;
  href: string;
  active?: boolean;
}

export interface AdminV2PageHeader {
  title: string;
  description?: string;
  breadcrumbs?: AdminV2Breadcrumb[];
  actions?: React.ReactNode;
}

export interface AdminV2CardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  headerActions?: React.ReactNode;
}

export interface AdminV2TableColumn<T> {
  key: string;
  header: string;
  accessor: (row: T) => unknown;
  sortable?: boolean;
  width?: string | number;
  render?: (row: T) => React.ReactNode;
}

export interface AdminV2TableProps<T> {
  data: T[];
  columns: AdminV2TableColumn<T>[];
  loading?: boolean;
  pagination?: {
    current: number;
    total: number;
    pageSize: number;
    onChange: (page: number, pageSize: number) => void;
  };
  onRowClick?: (row: T) => void;
  className?: string;
}

export interface AdminV2FormField {
  name: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "select"
    | "checkbox"
    | "radio"
    | "date"
    | "number"
    | "email"
    | "password";
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: string | number }[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
}

export interface AdminV2FormProps {
  fields: AdminV2FormField[];
  onSubmit: (data: Record<string, unknown>) => void;
  loading?: boolean;
  submitText?: string;
  className?: string;
}

export interface AdminV2ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  footer?: React.ReactNode;
}

export interface AdminV2Notification {
  id: string;
  type: "success" | "error" | "warning" | "info" | "persistent";
  title?: string;
  message: string;
  timestamp?: string;
  actions?: Array<{
    label: string;
    variant?: "primary" | "secondary" | "default";
    onClick: () => void;
  }>;
}

export interface AdminV2LoadingState {
  loading: boolean;
  error?: string;
  retry?: () => void;
}

export interface AdminV2PaginationState {
  current: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface AdminV2SearchState {
  query: string;
  filters: Record<string, unknown>;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface AdminV2WorkflowState {
  id: string;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  progress: number;
  message?: string;
  startedAt?: string;
  completedAt?: string;
  error?: string;
}

export interface AdminV2StreamState {
  isConnected: boolean;
  isStreaming: boolean;
  data: unknown[];
  error?: string;
  reconnect?: () => void;
}
