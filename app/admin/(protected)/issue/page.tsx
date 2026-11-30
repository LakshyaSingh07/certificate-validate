import { IssueForm } from "@/components/admin/issue-form";
import { PageHeader } from "@/components/admin/page-header";
export default function IssuePage() { return <><PageHeader title="Issue a certificate" description="Create an authoritative record with a cryptographically random Certificate ID and QR verification token." /><IssueForm /></>; }
