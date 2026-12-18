let Print: any = null;
let Sharing: any = null;
try {
  Print = require('expo-print');
  Sharing = require('expo-sharing');
} catch {
  Print = null;
  Sharing = null;
}

export const isReportAvailable = () => !!Print && !!Sharing;

export async function exportPdf(html: string): Promise<void> {
  if (!Print || !Sharing) throw new Error('REPORT_UNAVAILABLE');
  const { uri } = await Print.printToFileAsync({ html });
  if (!(await Sharing.isAvailableAsync())) throw new Error('SHARE_UNAVAILABLE');
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Gửi báo cáo cho bác sĩ' });
}
