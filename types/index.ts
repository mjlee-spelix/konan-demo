import type { LucideIcon } from 'lucide-react';

export interface WorkflowData {
  tool: string;
  imageUrl: string;
  imageUrls?: string[];
  linkUrl: string;
  linkUrls?: string[];
  desc: string;
}

export interface DemoItem {
  id: string;
  title: string;
  desc: string;
  icon: LucideIcon;
  workflow: WorkflowData;
  previewUrl?: string;
  previewImage?: string;
}

export interface Position {
  x: number;
  y: number;
}
