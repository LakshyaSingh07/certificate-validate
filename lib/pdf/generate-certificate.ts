import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { application } from "@/config/application";
import type { CertificateRecord } from "@/types/certificate";

type CertificatePdfInput = Pick<CertificateRecord, "certificateId" | "candidateName" | "designation" | "department" | "internshipStart" | "internshipEnd" | "issueDate" | "projectName"> & { qrToken: string };

export async function generateCertificatePdf(input: CertificatePdfInput) {
  const document = await PDFDocument.create();
  document.setTitle(`Internship Certificate — ${input.candidateName}`);
  document.setAuthor("Bluethink Verify prototype");
  document.setSubject("Internship completion certificate");
  const page = document.addPage([842, 595]); const { width, height } = page.getSize();
  const regular = await document.embedFont(StandardFonts.Helvetica); const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(11 / 255, 31 / 255, 58 / 255); const blue = rgb(21 / 255, 94 / 255, 239 / 255); const muted = rgb(88 / 255, 104 / 255, 130 / 255);
  page.drawRectangle({ x: 18, y: 18, width: width - 36, height: height - 36, borderColor: navy, borderWidth: 2 });
  page.drawRectangle({ x: 26, y: 26, width: width - 52, height: height - 52, borderColor: rgb(.78, .84, .93), borderWidth: 1 });
  page.drawText("BLUETHINK", { x: 58, y: 520, size: 19, font: bold, color: navy });
  page.drawText("VERIFY", { x: 180, y: 520, size: 19, font: regular, color: blue });
  centerText(page, "CERTIFICATE OF INTERNSHIP", 455, 28, bold, navy, width);
  centerText(page, "This certificate is presented to", 410, 13, regular, muted, width);
  centerText(page, input.candidateName, 365, 31, bold, blue, width);
  centerText(page, `for successfully completing an internship as ${input.designation}`, 322, 15, regular, navy, width);
  const area = input.department ? ` in ${input.department}` : "";
  centerText(page, `from ${humanDate(input.internshipStart)} to ${humanDate(input.internshipEnd)}${area}.`, 294, 14, regular, navy, width);
  if (input.projectName) centerText(page, `Project: ${input.projectName}`, 260, 13, regular, muted, width);
  page.drawText(`Issue date: ${humanDate(input.issueDate)}`, { x: 60, y: 110, size: 11, font: regular, color: muted });
  page.drawText(`Certificate ID: ${input.certificateId}`, { x: 60, y: 88, size: 11, font: bold, color: navy });
  const verificationUrl = `${application.appUrl.replace(/\/$/, "")}/verify/qr/${input.qrToken}`;
  const qrData = await QRCode.toDataURL(verificationUrl, { margin: 1, width: 360, errorCorrectionLevel: "M" });
  const qrBytes = Uint8Array.from(Buffer.from(qrData.split(",")[1]!, "base64"));
  const qr = await document.embedPng(qrBytes);
  page.drawImage(qr, { x: width - 151, y: 63, width: 88, height: 88 });
  page.drawText("Scan to verify", { x: width - 143, y: 48, size: 9, font: regular, color: muted });
  if (application.demoMode) {
    centerText(page, "DEMONSTRATION PROTOTYPE — NOT AN OFFICIAL CERTIFICATE", 32, 8, bold, rgb(.62, .36, 0), width);
  }
  return document.save();
}

function centerText(page: ReturnType<PDFDocument["addPage"]>, text: string, y: number, size: number, font: Awaited<ReturnType<PDFDocument["embedFont"]>>, color: ReturnType<typeof rgb>, width: number) {
  const x = Math.max(35, (width - font.widthOfTextAtSize(text, size)) / 2); page.drawText(text, { x, y, size, font, color, maxWidth: width - 70 });
}
function humanDate(date: string) { return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`)); }
