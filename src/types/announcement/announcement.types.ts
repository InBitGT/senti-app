export type AnnouncementKind = "promo" | "addon" | "info" | "update";

export interface AppAnnouncement {
  id: number;
  title: string;
  body: string;
  kind: AnnouncementKind;
  image_url: string;
  cta_label: string;
  cta_path: string;
  cta_url: string;
}
