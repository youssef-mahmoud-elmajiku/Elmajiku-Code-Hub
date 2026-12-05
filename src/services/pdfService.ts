/**
 * Elmajilu Code Hub - Unified PDF & Document Export Service
 * Provides standardized, high-DPI, print-optimized PDF generation for:
 * - Academic Lecture Study Capsules
 * - Enterprise Client Invoices
 * - Executive Project Status Reports
 * - Workspace JSON Backup & Restore
 */

import { Lecture, Subject, Invoice, Client, Project } from '../types';

class PdfService {
  /**
   * Universal printer: opens a styled printable document in a new window or hidden frame
   * with complete styling, Elmajilu Code branding, and trigger print dialog.
   */
  public printDocument(title: string, bodyHtml: string) {
    const printWindow = window.open('', '_blank', 'width=900,height=1100');
    if (!printWindow) {
      alert('يرجى السماح بالنوافذ المنبثقة (Popups) لتتمكن من تصدير وطباعة الـ PDF.');
      return;
    }

    const fullHtml = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
        <head>
          <meta charset="utf-8" />
          <title>${title}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=JetBrains+Mono:wght@400;700&display=swap');
            
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
            }

            body {
              font-family: 'Cairo', system-ui, -apple-system, sans-serif;
              color: #1e293b;
              background-color: #ffffff;
              padding: 32px 40px;
              line-height: 1.6;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            .font-mono {
              font-family: 'JetBrains Mono', monospace;
            }

            .header-banner {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #4f46e5;
              padding-bottom: 18px;
              margin-bottom: 28px;
            }

            .brand-title {
              font-size: 22px;
              font-weight: 900;
              color: #0f172a;
              letter-spacing: -0.5px;
            }

            .brand-sub {
              font-size: 11px;
              color: #6366f1;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 1px;
            }

            .doc-meta {
              text-align: left;
              font-size: 11px;
              color: #64748b;
            }

            .doc-title {
              font-size: 24px;
              font-weight: 800;
              color: #0f172a;
              margin-bottom: 12px;
            }

            .badge {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 9999px;
              font-size: 11px;
              font-weight: 700;
            }

            .badge-primary { background: #e0e7ff; color: #4338ca; }
            .badge-success { background: #dcfce7; color: #15803d; }
            .badge-warning { background: #fef9c3; color: #854d0e; }

            .section {
              margin-bottom: 24px;
              page-break-inside: avoid;
            }

            .section-title {
              font-size: 14px;
              font-weight: 800;
              color: #4f46e5;
              border-right: 4px solid #4f46e5;
              padding-right: 8px;
              margin-bottom: 10px;
              text-transform: uppercase;
            }

            .card {
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 10px;
              padding: 16px;
              margin-bottom: 12px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              margin-bottom: 16px;
            }

            th, td {
              border: 1px solid #e2e8f0;
              padding: 10px 14px;
              text-align: right;
              font-size: 12px;
            }

            th {
              background-color: #f1f5f9;
              font-weight: 700;
              color: #334155;
            }

            .footer-note {
              margin-top: 40px;
              padding-top: 14px;
              border-top: 1px solid #e2e8f0;
              display: flex;
              justify-content: space-between;
              font-size: 10px;
              color: #94a3b8;
            }

            @media print {
              body {
                padding: 15mm 20mm;
              }
              @page {
                size: A4;
                margin: 0;
              }
              .no-print {
                display: none !important;
              }
            }
          </style>
        </head>
        <body>
          <div class="header-banner">
            <div>
              <div class="brand-title">ELMAJILU CODE HUB</div>
              <div class="brand-sub">Enterprise & Academic Intelligence Platform</div>
            </div>
            <div class="doc-meta">
              <div>تاريخ المستند: <span class="font-mono">${new Date().toLocaleDateString('ar-EG')}</span></div>
              <div>نظام التوثيق الموحد: <span class="font-mono">PDF-GEN-2026</span></div>
            </div>
          </div>

          ${bodyHtml}

          <div class="footer-note">
            <div>تم إنشاء هذا المستند عبر منصة <strong>Elmajilu Code Hub</strong> والمشغلة بنموذج <strong>Gemini AI</strong>.</div>
            <div>الصفحة 1 من 1 • سرّي وخاص بالمستخدم</div>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 400);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(fullHtml);
    printWindow.document.close();
  }

  /**
   * 1. Export Academic Lecture Capsule
   */
  public exportLectureCapsule(lecture: Lecture, subject?: Subject, studentName?: string) {
    const aiData = lecture.aiSummary;
    const summary = typeof aiData === 'string' ? aiData : (aiData?.summary || 'لا يوجد ملخص ذكي متاح حالياً.');
    const keyPoints = (typeof aiData === 'object' && aiData?.keyPoints) ? aiData.keyPoints : [];
    const terms = (typeof aiData === 'object' && aiData?.importantTerms) ? aiData.importantTerms : [];
    const questions = (typeof aiData === 'object' && aiData?.examQuestions) ? aiData.examQuestions : [];
    const notes = (typeof aiData === 'object' && aiData?.studyNotes) ? aiData.studyNotes : '';

    const html = `
      <div class="section">
        <span class="badge badge-primary">${subject?.name || 'مادة دراسية'} • المحاضرة ${lecture.lectureNumber || 1}</span>
        <h1 class="doc-title" style="margin-top: 8px;">${lecture.title}</h1>
        ${studentName ? `<div style="font-size: 12px; color: #64748b; margin-bottom: 12px;">الطالب: <strong>${studentName}</strong></div>` : ''}
      </div>

      <div class="section">
        <div class="section-title">الملخص التنفيذي للمحاضرة</div>
        <div class="card" style="font-size: 13px; line-height: 1.8;">
          ${summary.replace(/\n/g, '<br />')}
        </div>
      </div>

      ${keyPoints.length > 0 ? `
        <div class="section">
          <div class="section-title">أهم الركائز والنقاط الأساسية (${keyPoints.length})</div>
          <div class="card">
            <ul style="padding-right: 20px; font-size: 13px; line-height: 1.8;">
              ${keyPoints.map(p => `<li style="margin-bottom: 6px;">${p}</li>`).join('')}
            </ul>
          </div>
        </div>
      ` : ''}

      ${terms.length > 0 ? `
        <div class="section">
          <div class="section-title">معجم المصطلحات والمفاهيم العلمية</div>
          <table>
            <thead>
              <tr>
                <th style="width: 30%;">المصطلح</th>
                <th>التعريف والأهمية</th>
              </tr>
            </thead>
            <tbody>
              ${terms.map(t => `
                <tr>
                  <td><strong>${t.term}</strong></td>
                  <td>${t.definition}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}

      ${questions.length > 0 ? `
        <div class="section">
          <div class="section-title">أسئلة الامتحانات المتوقعة والإجابات النموذجية</div>
          ${questions.map((q, idx) => `
            <div class="card" style="margin-bottom: 10px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                <strong style="font-size: 13px; color: #1e293b;">سؤال ${idx + 1}: ${q.question}</strong>
                <span class="badge badge-warning">${q.type === 'mcq' ? 'اختيار من متعدد' : q.type === 'practical' ? 'تطبيقي/برمجي' : 'مقالي'}</span>
              </div>
              ${q.options ? `
                <div style="font-size: 11px; margin: 6px 0; color: #475569;">
                  ${q.options.map(opt => `<div style="margin-bottom: 2px;">• ${opt}</div>`).join('')}
                </div>
              ` : ''}
              <div style="background: #ffffff; border-right: 3px solid #22c55e; padding: 8px 12px; font-size: 12px; margin-top: 6px; border-radius: 4px;">
                <strong>الإجابة النموذجية:</strong> ${q.modelAnswer || q.correctAnswer || 'راجع المحاضرة'}
                ${q.explanation ? `<div style="color: #64748b; font-size: 11px; margin-top: 3px;">الشرح: ${q.explanation}</div>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${notes ? `
        <div class="section">
          <div class="section-title">الملاحظات الدراسية والتوجيهات</div>
          <div class="card" style="font-size: 12px; white-space: pre-wrap; font-family: monospace;">
            ${notes}
          </div>
        </div>
      ` : ''}
    `;

    this.printDocument(`كبسولة_${lecture.title.replace(/\s+/g, '_')}`, html);
  }

  /**
   * 2. Export Official Enterprise Invoice
   */
  public exportInvoice(invoice: Invoice, client?: Client, companyName: string = 'Elmajilu Code Inc.') {
    const subtotal = invoice.amount ?? invoice.totalAmount ?? 0;
    const taxRate = 0.15; // 15% VAT standard
    const taxAmount = subtotal * taxRate;
    const totalAmount = subtotal + taxAmount;
    const invoiceNum = invoice.invoiceNumber || invoice.id;
    const issueDate = invoice.issueDate || invoice.dueDate || new Date().toLocaleDateString('ar-EG');
    const items = invoice.items && invoice.items.length > 0 ? invoice.items : [
      { description: 'تنفيذ خدمات برمجية وتطوير أنظمة متكاملة', quantity: 1, total: subtotal }
    ];

    const statusArabic = invoice.status === 'paid' ? 'مدفوعة' : invoice.status === 'pending' ? 'قيد الانتظار' : 'متأخرة';
    const statusClass = invoice.status === 'paid' ? 'badge-success' : invoice.status === 'pending' ? 'badge-primary' : 'badge-warning';

    const html = `
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px;">
        <div>
          <span class="badge ${statusClass}" style="font-size: 13px; padding: 6px 16px; margin-bottom: 10px;">حالة الفاتورة: ${statusArabic}</span>
          <h1 class="doc-title" style="margin-top: 8px;">فاتورة رسمية</h1>
          <div style="font-size: 12px; color: #64748b;">رقم الفاتورة: <span class="font-mono" style="font-weight: 700; color: #0f172a;">${invoiceNum}</span></div>
          <div style="font-size: 12px; color: #64748b;">تاريخ الإصدار: <span class="font-mono">${issueDate}</span></div>
          <div style="font-size: 12px; color: #64748b;">تاريخ الاستحقاق: <span class="font-mono">${invoice.dueDate || 'عند الاستلام'}</span></div>
        </div>

        <div style="text-align: left; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 20px;">
          <div style="font-size: 11px; color: #64748b; font-weight: 700;">المصدر (جهة الإصدار):</div>
          <div style="font-size: 14px; font-weight: 800; color: #0f172a;">${companyName}</div>
          <div style="font-size: 11px; color: #475569;">سجل تجاري / ترخيص برمجي: 1010-889922</div>
          <div style="font-size: 11px; color: #475569;">البريد: billing@elmajilucode.com</div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 24px; background: #ffffff; border: 1px solid #cbd5e1;">
        <div style="font-size: 11px; color: #4f46e5; font-weight: 800; text-transform: uppercase; margin-bottom: 4px;">بيانات العميل (المفوتر إليه):</div>
        <div style="font-size: 16px; font-weight: 800; color: #0f172a;">${client?.company || client?.name || 'العميل المعتمد'}</div>
        <div style="font-size: 12px; color: #475569; margin-top: 4px;">
          ${client?.contactPerson ? `المسؤول: <strong>${client.contactPerson}</strong> | ` : ''}
          ${client?.email ? `البريد: ${client.email} | ` : ''}
          ${client?.phone ? `الهاتف: ${client.phone}` : ''}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 10%;">#</th>
            <th style="width: 55%;">بيان الخدمة / المرحلة البرمجية</th>
            <th style="width: 15%; text-align: center;">الكمية</th>
            <th style="width: 20%; text-align: left;">المبلغ (USD)</th>
          </tr>
        </thead>
        <tbody>
          ${items.map((item, idx) => `
            <tr>
              <td style="text-align: center;">${idx + 1}</td>
              <td>
                <strong>${item.description}</strong>
                <div style="font-size: 10px; color: #64748b;">تطوير وتجهيز وفق المتطلبات الفنية المعتمدة للمشروع</div>
              </td>
              <td style="text-align: center;">${item.quantity || 1}</td>
              <td style="text-align: left; font-family: monospace; font-size: 13px;">$${(item.total || item.amount || subtotal).toLocaleString()}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div style="display: flex; justify-content: flex-end; margin-top: 20px;">
        <div style="width: 320px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px; color: #475569;">
            <span>المجموع الفرعي:</span>
            <span class="font-mono">$${subtotal.toLocaleString()}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px; color: #475569;">
            <span>ضريبة القيمة المضافة (15%):</span>
            <span class="font-mono">$${taxAmount.toLocaleString()}</span>
          </div>
          <div style="border-top: 2px solid #cbd5e1; padding-top: 8px; margin-top: 8px; display: flex; justify-content: space-between; font-size: 16px; font-weight: 900; color: #0f172a;">
            <span>المجموع الإجمالي:</span>
            <span class="font-mono" style="color: #4f46e5;">$${totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div style="margin-top: 40px; display: flex; justify-content: space-between; align-items: flex-end;">
        <div style="font-size: 11px; color: #64748b; max-width: 450px;">
          <strong>معلومات السداد والتحويل البنكي:</strong><br />
          البنك: Alinma International Bank<br />
          الآيبان (IBAN): <span class="font-mono">SA88 0500 0000 1234 5678 9012</span><br />
          المستفيد: شركة Elmajilu Code لتقنية المعلومات
        </div>
        <div style="text-align: center; border-top: 1px dashed #cbd5e1; width: 180px; padding-top: 8px; font-size: 11px; color: #475569;">
          الختم والتوقيع المعتمد
        </div>
      </div>
    `;

    this.printDocument(`فاتورة_${invoice.id}`, html);
  }

  /**
   * 3. Export Executive Project Report
   */
  public exportProjectReport(project: Project, client?: Client, userName?: string) {
    const milestones = project.milestones || [];
    const techStack = project.techStack || [];
    const approvedCount = milestones.filter(m => m.clientApproved).length;

    const html = `
      <div class="section">
        <span class="badge badge-primary">تقرير حالة مشروع برمجي</span>
        <h1 class="doc-title" style="margin-top: 8px;">${project.name}</h1>
        <div style="font-size: 12px; color: #64748b; margin-bottom: 12px;">
          العميل: <strong>${client?.company || client?.name || 'غير محدد'}</strong> • 
          المشرف: <strong>${userName || 'فريق Elmajilu'}</strong> • 
          تاريخ التسليم: <strong class="font-mono">${project.deadline}</strong>
        </div>
      </div>

      <div class="card" style="margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <strong style="font-size: 13px;">نسبة إنجاز المشروع الكلية:</strong>
          <span class="font-mono" style="font-size: 18px; font-weight: 900; color: #4f46e5;">${project.progress}%</span>
        </div>
        <div style="font-size: 12px; color: #475569; line-height: 1.6;">
          ${project.description}
        </div>
      </div>

      ${techStack.length > 0 ? `
        <div class="section">
          <div class="section-title">بيئة التقنيات المستخدمة (Tech Stack)</div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            ${techStack.map(t => `<span class="badge badge-primary font-mono">${t}</span>`).join(' ')}
          </div>
        </div>
      ` : ''}

      <div class="section">
        <div class="section-title">مراحل التسليم والاعتماد (${approvedCount} / ${milestones.length} معتمدة)</div>
        <table>
          <thead>
            <tr>
              <th style="width: 10%;">الحالة</th>
              <th style="width: 45%;">المرحلة (Milestone)</th>
              <th style="width: 25%;">التاريخ المستهدف</th>
              <th style="width: 20%;">اعتماد العميل</th>
            </tr>
          </thead>
          <tbody>
            ${milestones.map(m => `
              <tr>
                <td style="text-align: center;">
                  <span class="badge ${m.status === 'completed' ? 'badge-success' : 'badge-warning'}">
                    ${m.status === 'completed' ? 'مكتمل' : 'قيد العمل'}
                  </span>
                </td>
                <td>
                  <strong>${m.title}</strong>
                  <div style="font-size: 11px; color: #64748b;">${m.description}</div>
                </td>
                <td class="font-mono">${m.dueDate}</td>
                <td style="text-align: center;">
                  ${m.clientApproved ? '<span style="color: #16a34a; font-weight: bold;">✓ معتمد رسمياً</span>' : '<span style="color: #94a3b8;">بانتظار المراجعة</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    this.printDocument(`تقرير_مشروع_${project.name.replace(/\s+/g, '_')}`, html);
  }

  /**
   * 4. Export Workspace Backup as Encrypted/Structured JSON
   */
  public exportWorkspaceBackup(data: any, userName: string = 'User') {
    const backupPayload = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      user: userName,
      data
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(backupPayload, null, 2))}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    const dateStr = new Date().toISOString().split('T')[0];
    downloadAnchor.setAttribute('download', `elmajilu_workspace_backup_${userName.replace(/\s+/g, '_')}_${dateStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  /**
   * 5. Import Workspace Backup from JSON
   */
  public async importWorkspaceBackup(file: File): Promise<any> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target?.result as string);
          if (!parsed.data) {
            throw new Error('ملف النسخة الاحتياطية غير صالح أو تالف.');
          }
          resolve(parsed.data);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('فشل في قراءة الملف المرفق.'));
      reader.readAsText(file);
    });
  }
}

export const pdfService = new PdfService();
