const XLSX = require('xlsx');
const { parse } = require('csv-parse/sync');

function normalizeHeaders(headers) {
  const map = {
    'first name': 'first_name', 'firstname': 'first_name', 'first_name': 'first_name',
    'last name': 'last_name', 'lastname': 'last_name', 'last_name': 'last_name',
    'email': 'email', 'e-mail': 'email',
    'phone': 'phone', 'phone number': 'phone', 'phonenumber': 'phone',
    'program': 'program', 'programme': 'program',
    'campus': 'campus', 'location': 'campus',
    'intake date': 'intake_date', 'intakedate': 'intake_date', 'intake_date': 'intake_date', 'start date': 'intake_date',
    'student id': 'student_id', 'studentid': 'student_id', 'student_id': 'student_id', 'id': 'student_id'
  };

  return headers.map(h => {
    const normalized = h.toString().trim().toLowerCase();
    return map[normalized] || normalized;
  });
}

function parseUpload(file) {
  const ext = file.originalname.split('.').pop().toLowerCase();

  if (ext === 'csv') {
    const content = file.buffer.toString('utf-8');
    const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });
    return records.map(row => {
      const normalized = {};
      for (const [key, value] of Object.entries(row)) {
        const headers = normalizeHeaders([key]);
        normalized[headers[0]] = value;
      }
      return normalized;
    });
  }

  if (ext === 'xlsx' || ext === 'xls') {
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    if (rawData.length < 2) return [];

    const headers = normalizeHeaders(rawData[0]);
    return rawData.slice(1).filter(row => row.some(cell => cell != null && cell !== '')).map(row => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = row[i] != null ? String(row[i]).trim() : ''; });
      return obj;
    });
  }

  throw new Error('Unsupported file format. Use .csv or .xlsx');
}

module.exports = { parseUpload };
