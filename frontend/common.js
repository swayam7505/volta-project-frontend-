// common.js (updated)
window.onload = () => {
  const btn = document.getElementById("btnSave");
  if (!btn) return;

  // Report type list (15 items: 12 fixed + 3 extras).
  const folderOptions = [
    { key: "liquid_ir", label: "Liquid IR" },                     // 1
    { key: "draining_dry_ir", label: "Draining & Dry IR" },       // 2
    { key: "final_dimension_ir", label: "Final Dimension IR" },  // 3
    { key: "hydrostatic_ir", label: "Hydrostatic IR" },          // 4
    { key: "penetrating_oil_ir", label: "Penetrating Oil IR" },  // 5 (Oil Leak)
    { key: "pickling_pass_ir", label: "Pickling & Pass IR" },    // 6
    { key: "raw_material_ir", label: "Raw Material IR" },        // 7
    { key: "rf_pad_ir", label: "RF Pad IR" },                    // 8 (RF-PAD Pneumatic)
    { key: "stage_ir", label: "Stage IR" },                      // 9
    { key: "surface_prep_paint_ir", label: "Surface Prep & Paint IR" }, // 10
    { key: "vacuum_ir", label: "Vacuum IR" },                    // 11
    { key: "visual_exam_ir", label: "Visual Exam IR" },          // 12
    { key: "extra1", label: "Extra Report 1" },                  // 13
    { key: "extra2", label: "Extra Report 2" },                  // 14
    { key: "extra3", label: "Extra Report 3" }                   // 15
  ];

  function promptReportTypeSelection() {
    const menu = folderOptions.map((f, i) => `${i+1}. ${f.label}`).join("\n");
    const choice = prompt("Select report type (enter number):\n\n" + menu);
    if (!choice) return null;
    const idx = parseInt(choice, 10) - 1;
    if (isNaN(idx) || idx < 0 || idx >= folderOptions.length) return null;
    return { key: folderOptions[idx].key, folder: idx + 1, label: folderOptions[idx].label };
  }

  btn.addEventListener("click", async () => {
    // Make form fields static for accurate PDF capture
    document.querySelectorAll("input, textarea, select").forEach(el => {
      const tag = el.tagName.toLowerCase();

      if (tag === "textarea") {
        el.innerHTML = el.value;
        el.setAttribute("readonly", "readonly");
      }

      if (tag === "select") {
        Array.from(el.options).forEach(option => {
          if (option.selected) option.setAttribute("selected", "selected");
          else option.removeAttribute("selected");
        });
        el.setAttribute("disabled", "disabled");
      }

      if (tag === "input") {
        el.setAttribute("value", el.value);
        if (el.type !== "checkbox" && el.type !== "radio") {
          el.setAttribute("readonly", "readonly");
          el.setAttribute("disabled", "disabled");
        }
      }
    });

    const html = document.documentElement.outerHTML;
    const reportTypeFromTitle = document.title && document.title.trim();
    const reportTypeName = reportTypeFromTitle || prompt("Enter report title:");
    const token = localStorage.getItem("adminToken");

    // Show a clear selection for report type instead of raw folder number
    const selection = promptReportTypeSelection();
    if (!selection) return alert("❌ Invalid selection or cancelled.");

    // selection.folder is the numeric folder (1..15)
    // selection.key is the reportType key (e.g., 'liquid_ir')
    const { folder, key: reportType } = selection;

    if (!html || !reportTypeName) return alert("❌ Missing HTML or report title");
    if (!token) return alert("❌ You're not logged in");

    try {
      const res = await fetch("https://ved1-gbdk.onrender.com/submit-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token
        },
        body: JSON.stringify({ html, reportType, folder, reportTitle: reportTypeName }) // include both reportType key and folder
      });

      const data = await res.json();
      if (res.ok && data.fileId) {
        alert("✅ Report saved to server");
        window.open("https://ved1-gbdk.onrender.com/get-pdf/" + data.fileId, "_blank");
      } else {
        alert("❌ Upload failed: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("❌ Network error: " + err.message);
    }
  });
};
