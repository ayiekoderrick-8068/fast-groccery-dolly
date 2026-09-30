import { useState } from "react";
import { parseListToItems } from "../../bulk/bulkParse";

const TEXT_TYPES = [".txt", ".csv", "text/plain", "text/csv"];

export default function UploadPasteList({ products, onImport }) {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileNotice, setFileNotice] = useState("");

  function convert() {
    if (!text.trim()) return;
    const drafts = parseListToItems(text, products);
    onImport(drafts);
    setText("");
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFileNotice("");

    const isText = TEXT_TYPES.some((t) => file.name.toLowerCase().endsWith(t) || file.type === t);
    if (isText) {
      const reader = new FileReader();
      reader.onload = () => setText((prev) => (prev ? prev + "\n" : "") + String(reader.result || ""));
      reader.readAsText(file);
    } else {
      // No PDF/XLSX/image parsing available client-side yet - be honest about
      // it instead of pretending to extract rows that were never read.
      setFileNotice(
        `"${file.name}" can't be read automatically yet (only .txt/.csv are parsed). ` +
        `It'll be noted in your WhatsApp message so you can attach it there directly - ` +
        `meanwhile, paste or type its items below.`
      );
      onImport([], file.name);
    }
  }

  return (
    <div>
      <div className="bulk-upload-block">
        <label className="form-field-label">Paste your list</label>
        <textarea
          rows={7}
          className="bulk-paste-textarea"
          placeholder={"Tomatoes 20kg\nPotatoes 50kg\nOnions 15kg\nChicken 10 pieces"}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn btn-sm" style={{ marginTop: 10 }} disabled={!text.trim()} onClick={convert}>
          Convert to Order
        </button>
      </div>

      <div className="bulk-upload-block">
        <label className="form-field-label">Or upload a file</label>
        <input type="file" accept="image/*,.pdf,.csv,.xlsx,.txt" onChange={handleFile} />
        {fileName && <div className="bulk-upload-filename">Selected: {fileName}</div>}
        {fileNotice && <div className="bulk-upload-notice">{fileNotice}</div>}
      </div>

      <p className="bulk-upload-hint">
        Imported items are matched against our catalog automatically where possible - everything stays
        editable afterwards, and nothing is added with an invented price.
      </p>
    </div>
  );
}
