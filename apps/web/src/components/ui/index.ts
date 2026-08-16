// ─── UI Component Library — Barrel Export ────────────────────
// Import all components from this single entry point

export { Button, cn } from './Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './Button';

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from './Card';
export type { CardProps } from './Card';

export { Input, Textarea, Select } from './Input';
export type { InputProps, TextareaProps, SelectProps, SelectOption } from './Input';

export { Badge } from './Badge';
export type { BadgeProps, BadgeVariant, BadgeSize } from './Badge';

export { Avatar, AvatarGroup } from './Avatar';
export type { AvatarProps, AvatarGroupProps, AvatarSize } from './Avatar';

export { ToastContainer } from './Toast';
export type { Toast, ToastVariant } from './Toast';

export { Modal } from './Modal';
export type { ModalProps, ModalSize } from './Modal';

export { Dropdown } from './Dropdown';
export type { DropdownProps, DropdownItem } from './Dropdown';

export { Tooltip } from './Tooltip';
export type { TooltipProps, TooltipPosition } from './Tooltip';

export { Tabs, TabPanel } from './Tabs';
export type { TabsProps, Tab } from './Tabs';

export { Table } from './Table';
export type { TableProps, Column } from './Table';

export { Pagination } from './Pagination';
export type { PaginationProps } from './Pagination';

export { SearchBar } from './SearchBar';
export type { SearchBarProps } from './SearchBar';

export { Breadcrumb } from './Breadcrumb';
export type { BreadcrumbProps, BreadcrumbItem } from './Breadcrumb';

export { EmptyState, LoadingState, Skeleton } from './States';
export type { EmptyStateProps, LoadingStateProps, SkeletonProps } from './States';

export { ConfirmDialog } from './ConfirmDialog';
export type { ConfirmDialogProps } from './ConfirmDialog';

export { Navbar } from './Navbar';
export { Sidebar } from './Sidebar';
export { AnalysisCard } from './AnalysisCard';
export { SuggestionsForm } from './SuggestionsForm';
export { ClarificationCard } from './ClarificationCard';
export { VoiceCommandModal } from './VoiceCommandModal';
