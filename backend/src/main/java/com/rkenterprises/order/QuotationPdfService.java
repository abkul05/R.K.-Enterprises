package com.rkenterprises.order;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.rkenterprises.common.ApiException;
import com.rkenterprises.user.Role;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.UUID;

@Service
public class QuotationPdfService {
    private static final Color COFFEE_DARK = new Color(59, 37, 30);      // #3B251E
    private static final Color COFFEE_MED = new Color(141, 91, 60);      // #8D5B3C
    private static final Color CREAM_BG = new Color(247, 243, 238);      // #F7F3EE
    private static final Color BORDER_STONE = new Color(228, 216, 204);  // #E4D8CC
    private static final Color INK = new Color(44, 29, 24);
    private static final Color MUTED = new Color(107, 86, 77);
    private static final BigDecimal GST_THRESHOLD = BigDecimal.valueOf(1000);
    private static final BigDecimal GST_LOW = new BigDecimal("0.05");
    private static final BigDecimal GST_HIGH = new BigDecimal("0.12");

    private final CustomQuoteRequestRepository quoteRepository;

    public QuotationPdfService(CustomQuoteRequestRepository quoteRepository) {
        this.quoteRepository = quoteRepository;
    }

    @Transactional(readOnly = true)
    public GeneratedPdf generatePdf(UUID quoteId, UUID requesterId, Role requesterRole) {
        CustomQuoteRequest q = quoteRepository.findById(quoteId)
                .orElseThrow(() -> ApiException.notFound("Quotation request not found"));

        if (requesterRole != Role.ADMIN && !q.getUser().getId().equals(requesterId)) {
            throw ApiException.forbidden("You do not have permission to download this quotation");
        }

        if (q.getQuotedUnitPrice() == null) {
            throw ApiException.badRequest("No unit price has been quoted for this request yet");
        }

        String refNo = "RK-QT-" + q.getId().toString().substring(0, 8).toUpperCase();
        byte[] bytes = buildPdfBytes(q, refNo);
        return new GeneratedPdf(refNo + ".pdf", bytes);
    }

    private byte[] buildPdfBytes(CustomQuoteRequest q, String refNo) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4, 40, 40, 38, 42);
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 19, COFFEE_DARK);
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, COFFEE_MED);
            Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 8, MUTED);
            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 10, INK);
            Font bodyBold = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, INK);
            Font headerWhite = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);
            Font totalFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, COFFEE_DARK);
            Font smallMuted = FontFactory.getFont(FontFactory.HELVETICA, 8.5f, MUTED);

            // Header Table with Logo + Business Details
            PdfPTable header = new PdfPTable(new float[]{1.3f, 2.2f, 1.5f});
            header.setWidthPercentage(100);

            PdfPCell logoCell = new PdfPCell();
            logoCell.setBorder(Rectangle.NO_BORDER);
            logoCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            try {
                ClassPathResource res = new ClassPathResource("brand/rk-logo.jpg");
                if (res.exists()) {
                    Image logo = Image.getInstance(res.getInputStream().readAllBytes());
                    logo.scaleToFit(105, 58);
                    logoCell.addElement(logo);
                }
            } catch (Exception ignored) {
                logoCell.addElement(new Paragraph("RK", titleFont));
            }
            header.addCell(logoCell);

            PdfPCell brandCell = new PdfPCell();
            brandCell.setBorder(Rectangle.NO_BORDER);
            brandCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            brandCell.addElement(new Paragraph("RK ENTERPRISES", titleFont));
            brandCell.addElement(new Paragraph("PURE COTTON STITCHING & MANUFACTURING UNIT", subFont));
            brandCell.addElement(new Paragraph("orders@rkenterprises.in", smallMuted));
            brandCell.addElement(new Paragraph("Ravindra Kulkarni: 8087769711 | Bipin Kulkarni: 9890756204", smallMuted));
            header.addCell(brandCell);

            PdfPCell metaCell = new PdfPCell();
            metaCell.setBorder(Rectangle.NO_BORDER);
            metaCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            metaCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            Paragraph qTitle = new Paragraph("QUOTATION", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 15, COFFEE_MED));
            qTitle.setAlignment(Element.ALIGN_RIGHT);
            metaCell.addElement(qTitle);
            String dateStr = DateTimeFormatter.ofPattern("dd MMM yyyy")
                    .withZone(ZoneId.of("Asia/Kolkata"))
                    .format(q.getUpdatedAt());
            Paragraph refP = new Paragraph("Ref: " + refNo + "\nDate: " + dateStr + "\nStatus: " + q.getStatus(), smallMuted);
            refP.setAlignment(Element.ALIGN_RIGHT);
            metaCell.addElement(refP);
            header.addCell(metaCell);

            doc.add(header);

            // Coffee Accent Divider
            PdfPTable bar = new PdfPTable(new float[]{1f, 1f});
            bar.setWidthPercentage(100);
            bar.setSpacingBefore(10);
            bar.setSpacingAfter(16);
            PdfPCell b1 = new PdfPCell();
            b1.setBackgroundColor(COFFEE_DARK);
            b1.setFixedHeight(3f);
            b1.setBorder(Rectangle.NO_BORDER);
            PdfPCell b2 = new PdfPCell();
            b2.setBackgroundColor(COFFEE_MED);
            b2.setFixedHeight(3f);
            b2.setBorder(Rectangle.NO_BORDER);
            bar.addCell(b1);
            bar.addCell(b2);
            doc.add(bar);

            // Client & Requirement Summary Cards
            PdfPTable infoGrid = new PdfPTable(new float[]{1f, 1f});
            infoGrid.setWidthPercentage(100);
            infoGrid.setSpacingAfter(18);

            PdfPCell toCell = new PdfPCell();
            toCell.setBackgroundColor(CREAM_BG);
            toCell.setBorderColor(BORDER_STONE);
            toCell.setPadding(12);
            toCell.addElement(new Paragraph("PREPARED FOR", labelFont));
            toCell.addElement(new Paragraph(q.getUser().getName(), bodyBold));
            if (q.getUser().getCompanyName() != null && !q.getUser().getCompanyName().isBlank()) {
                toCell.addElement(new Paragraph(q.getUser().getCompanyName(), bodyFont));
            }
            toCell.addElement(new Paragraph(q.getUser().getEmail(), smallMuted));
            if (q.getUser().getGstNumber() != null && !q.getUser().getGstNumber().isBlank()) {
                toCell.addElement(new Paragraph("GSTIN: " + q.getUser().getGstNumber(), smallMuted));
            }
            infoGrid.addCell(toCell);

            PdfPCell reqCell = new PdfPCell();
            reqCell.setBackgroundColor(CREAM_BG);
            reqCell.setBorderColor(BORDER_STONE);
            reqCell.setPadding(12);
            reqCell.addElement(new Paragraph("INQUIRY DETAILS", labelFont));
            reqCell.addElement(new Paragraph("Category: " + safe(q.getCategorySlug(), "General"), bodyFont));
            reqCell.addElement(new Paragraph("Target Fabric: " + safe(q.getTargetFabric(), "As discussed"), bodyFont));
            reqCell.addElement(new Paragraph("Target Delivery: " + safe(q.getTargetDeliveryDate(), "To be confirmed"), bodyFont));
            reqCell.addElement(new Paragraph("Validity: 15 days from issue date", smallMuted));
            infoGrid.addCell(reqCell);

            doc.add(infoGrid);

            // Calculations (Indian Textile GST: 5% <= ₹1000, 12% > ₹1000)
            BigDecimal unitPrice = q.getQuotedUnitPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal qty = BigDecimal.valueOf(q.getRequestedQty());
            BigDecimal subtotal = unitPrice.multiply(qty).setScale(2, RoundingMode.HALF_UP);
            BigDecimal gstRate = unitPrice.compareTo(GST_THRESHOLD) <= 0 ? GST_LOW : GST_HIGH;
            BigDecimal gstAmount = subtotal.multiply(gstRate).setScale(2, RoundingMode.HALF_UP);
            BigDecimal grandTotal = subtotal.add(gstAmount).setScale(2, RoundingMode.HALF_UP);
            int gstPercent = gstRate.multiply(BigDecimal.valueOf(100)).intValue();

            // Pricing Table
            PdfPTable table = new PdfPTable(new float[]{3.2f, 0.9f, 1.3f, 1.4f});
            table.setWidthPercentage(100);
            table.setSpacingAfter(14);

            addHeaderCell(table, "ITEM / DESCRIPTION", Element.ALIGN_LEFT, headerWhite);
            addHeaderCell(table, "QTY", Element.ALIGN_RIGHT, headerWhite);
            addHeaderCell(table, "UNIT RATE", Element.ALIGN_RIGHT, headerWhite);
            addHeaderCell(table, "AMOUNT", Element.ALIGN_RIGHT, headerWhite);

            String desc = q.getTitle();
            if (q.getCustomSpecs() != null && !q.getCustomSpecs().isBlank()) {
                desc += "\n" + q.getCustomSpecs();
            }
            PdfPCell descCell = new PdfPCell(new Phrase(desc, bodyFont));
            descCell.setPadding(10);
            descCell.setBorderColor(BORDER_STONE);
            table.addCell(descCell);

            addDataCell(table, String.valueOf(q.getRequestedQty()), Element.ALIGN_RIGHT, bodyBold);
            addDataCell(table, inr(unitPrice), Element.ALIGN_RIGHT, bodyFont);
            addDataCell(table, inr(subtotal), Element.ALIGN_RIGHT, bodyBold);

            doc.add(table);

            // Totals Box
            PdfPTable totals = new PdfPTable(new float[]{3.5f, 1.6f, 1.4f});
            totals.setWidthPercentage(100);
            totals.setSpacingAfter(20);

            addEmptyCell(totals);
            addTotalLabel(totals, "Subtotal", bodyFont);
            addTotalVal(totals, inr(subtotal), bodyFont);

            addEmptyCell(totals);
            addTotalLabel(totals, "Estimated GST (" + gstPercent + "%)", bodyFont);
            addTotalVal(totals, inr(gstAmount), bodyFont);

            addEmptyCell(totals);
            PdfPCell gLabel = new PdfPCell(new Phrase("ESTIMATED TOTAL", totalFont));
            gLabel.setBackgroundColor(CREAM_BG);
            gLabel.setBorderColor(COFFEE_DARK);
            gLabel.setBorderWidthTop(1.5f);
            gLabel.setPadding(9);
            gLabel.setHorizontalAlignment(Element.ALIGN_RIGHT);
            totals.addCell(gLabel);

            PdfPCell gVal = new PdfPCell(new Phrase(inr(grandTotal), totalFont));
            gVal.setBackgroundColor(CREAM_BG);
            gVal.setBorderColor(COFFEE_DARK);
            gVal.setBorderWidthTop(1.5f);
            gVal.setPadding(9);
            gVal.setHorizontalAlignment(Element.ALIGN_RIGHT);
            totals.addCell(gVal);

            doc.add(totals);

            // Terms / Admin Remarks
            if (q.getAdminNotes() != null && !q.getAdminNotes().isBlank()) {
                PdfPTable notesBox = new PdfPTable(1);
                notesBox.setWidthPercentage(100);
                notesBox.setSpacingAfter(18);
                PdfPCell nc = new PdfPCell();
                nc.setBackgroundColor(CREAM_BG);
                nc.setBorderColor(BORDER_STONE);
                nc.setPadding(11);
                nc.addElement(new Paragraph("REMARKS & PRODUCTION NOTES", labelFont));
                nc.addElement(new Paragraph(q.getAdminNotes(), bodyFont));
                notesBox.addCell(nc);
                doc.add(notesBox);
            }

            // Reply CTA Footer
            PdfPTable cta = new PdfPTable(1);
            cta.setWidthPercentage(100);
            PdfPCell ctaCell = new PdfPCell();
            ctaCell.setBorderColor(COFFEE_MED);
            ctaCell.setBorderWidth(1f);
            ctaCell.setPadding(12);
            ctaCell.addElement(new Paragraph("INTERESTED IN PROCEEDING WITH THIS QUOTATION?", subFont));
            ctaCell.addElement(new Paragraph(
                    "Please reply by email to orders@rkenterprises.in mentioning Ref #" + refNo
                            + ", or call our founders directly: Ravindra Kulkarni (8087769711) / Bipin Kulkarni (9890756204).",
                    smallMuted
            ));
            cta.addCell(ctaCell);
            doc.add(cta);

            doc.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw new RuntimeException("Failed to generate quotation PDF: " + ex.getMessage(), ex);
        }
    }

    private void addHeaderCell(PdfPTable table, String text, int align, Font font) {
        PdfPCell c = new PdfPCell(new Phrase(text, font));
        c.setBackgroundColor(COFFEE_DARK);
        c.setBorderColor(COFFEE_DARK);
        c.setPadding(9);
        c.setHorizontalAlignment(align);
        table.addCell(c);
    }

    private void addDataCell(PdfPTable table, String text, int align, Font font) {
        PdfPCell c = new PdfPCell(new Phrase(text, font));
        c.setBorderColor(BORDER_STONE);
        c.setPadding(10);
        c.setHorizontalAlignment(align);
        c.setVerticalAlignment(Element.ALIGN_TOP);
        table.addCell(c);
    }

    private void addEmptyCell(PdfPTable t) {
        PdfPCell c = new PdfPCell(new Phrase(""));
        c.setBorder(Rectangle.NO_BORDER);
        t.addCell(c);
    }

    private void addTotalLabel(PdfPTable t, String text, Font f) {
        PdfPCell c = new PdfPCell(new Phrase(text, f));
        c.setBorder(Rectangle.NO_BORDER);
        c.setPadding(5);
        c.setHorizontalAlignment(Element.ALIGN_RIGHT);
        t.addCell(c);
    }

    private void addTotalVal(PdfPTable t, String text, Font f) {
        PdfPCell c = new PdfPCell(new Phrase(text, f));
        c.setBorder(Rectangle.NO_BORDER);
        c.setPadding(5);
        c.setHorizontalAlignment(Element.ALIGN_RIGHT);
        t.addCell(c);
    }

    private String inr(BigDecimal amount) {
        NumberFormat nf = NumberFormat.getNumberInstance(new Locale("en", "IN"));
        nf.setMinimumFractionDigits(2);
        nf.setMaximumFractionDigits(2);
        return "Rs. " + nf.format(amount);
    }

    private String safe(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value.trim();
    }

    public record GeneratedPdf(String filename, byte[] bytes) {}
}
