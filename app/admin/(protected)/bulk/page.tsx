import { PageHeader } from "@/components/admin/page-header";
import { BulkForm } from "@/components/admin/bulk-form";
export default function BulkPage() { return <><PageHeader title="Bulk issuance" description="Validate CSV or XLSX rows, create secure PDFs and prevent duplicate retries with a file fingerprint." /><BulkForm /></>; }
