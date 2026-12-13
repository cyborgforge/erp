import type { ErpIcon } from "./ErpBindings";

export type NavigationMetaVariant =
  | "info"
  | "success"
  | "warning"
  | "danger"
  | "neutral";

export interface NavigationItemConfig {
  label: string;
  pageTitle?: string;
  href?: string;
  icon: ErpIcon;

  meta?: string;
  metaDisplay?: "badge" | "text";
  metaVariant?: NavigationMetaVariant;
  showArrow?: boolean;

  children?: NavigationItemConfig[];
}

export interface NavigationSectionConfig {
  title: string;
  items: NavigationItemConfig[];
}