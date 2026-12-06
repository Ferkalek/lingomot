/** Розбір CSV за RFC 4180: лапки, подвоєні лапки, переноси всередині лапок, CRLF, BOM. Повертає записи як масиви комірок. */
export function parseCsv(input: string): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let inQuotes = false;
  let touched = false; // у поточному записі вже щось було (щоб кінцевий перенос не давав порожній запис)

  const endField = () => {
    record.push(field);
    field = "";
  };
  const endRecord = () => {
    endField();
    records.push(record);
    record = [];
    touched = false;
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i);
    if (inQuotes) {
      if (ch === '"') {
        if (text.charAt(i + 1) === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"' && field === "") {
      inQuotes = true;
      touched = true;
    } else if (ch === ",") {
      touched = true;
      endField();
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text.charAt(i + 1) === "\n") i++;
      endRecord();
    } else {
      field += ch;
      touched = true;
    }
  }
  if (touched || field !== "" || record.length > 0) endRecord();
  return records;
}