"use client";

import { Globe, Mail, Phone } from "lucide-react";
import { contactInfo } from "../lib/utils";

export default function ContactLink({ contact, className = "" }: { contact: string; className?: string }) {
  const { kind, href } = contactInfo(contact);
  const Icon = kind === "phone" ? Phone : kind === "email" ? Mail : Globe;
  return (
    <a
      href={href}
      {...(kind === "web" ? { target: "_blank", rel: "noreferrer" } : {})}
      className={`flex items-center gap-2 text-sm underline underline-offset-2 ${className}`}
    >
      <Icon size={14} className="shrink-0" /> <span className="min-w-0 break-all">{contact}</span>
    </a>
  );
}