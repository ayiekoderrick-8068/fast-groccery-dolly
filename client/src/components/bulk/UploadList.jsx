import { useState } from "react";
import { parseListToItems } from "../../bulk/bulkParse";

const TEXT_TYPES = [".txt", ".csv", "text/plain", "text/csv"];

export default function UploadList({ products, onImport }) {
  const [fileName, setFileName] = useState("");
  const [notice, setNotice] = useState("");

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setNotice("");

    const isText = TEXT_TYPES.some((t) => file.name.toLowerCase().endsWith(t) || file.type === t);
    if (isText) {
      const reader = new FileReader();
      reader.onload = () => {
        const drafts = parseListToItems(String(reader.result || ""), products);
        onImport(drafts);
      };
      reader.readAsText(file);
    } else {
      // No PDF/XLSX/image parsing available client-side - say so plainly
      // rather than pretending to have read rows that were never read.
      setNotice(
        `"${file.name}" can't be read automatically yet (only .txt/.csv are parsed today). ` +
        `It'll be noted in your WhatsApp message so you can attach it there directly - ` +
        `meanwhile, use Build Order or Paste List for its items.`
      );
      onImport([], file.name);
    }
  }

  return (
    <div>
      <label className="form-field-label">Upload a list</label>
      <input type="file" accept="image/*,.pdf,.csv,.xlsx,.txt" onChange={handleFile} />
      {fileName && <div className="bulk-upload-filename">Selected: {fileName}</div>}
      {notice && <div className="bulk-upload-notice">{notice}</div>}
      <p className="bulk-upload-hint">
        .txt and .csv files are converted into editable rows automatically. Other file types are
        attached to your WhatsApp request as a reference.
      </p>
    </div>
  );
}
