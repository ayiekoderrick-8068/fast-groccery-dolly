import { useState } from "react";
import { parseListToItems } from "../../bulk/bulkParse";

export default function PasteList({ products, onImport }) {
  const [text, setText] = useState("");

  function convert() {
    if (!text.trim()) return;
    onImport(parseListToItems(text, products));
    setText("");
  }

  return (
    <div>
      <label className="form-field-label">Paste your list</label>
      <textarea
        rows={8}
        className="bulk-paste-textarea"
        placeholder={"Tomatoes 20kg\nPotatoes 50kg\nOnions 15kg\nChicken 10 pieces"}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button className="btn btn-sm" style={{ marginTop: 10 }} disabled={!text.trim()} onClick={convert}>
        Convert to Order
      </button>
      <p className="bulk-upload-hint">
        Matched against our catalog automatically where possible - you can edit every row afterwards.
      </p>
    </div>
  );
}
