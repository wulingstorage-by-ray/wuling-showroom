export function getOfficialBrochureAsset(carName = "") {
  const lower = (carName || "").toLowerCase();

  if (lower.includes("air ev")) {
    return {
      officialPdfUrl: "/brosur/wuling-air-ev.pdf",
      downloadFileName: "e-brosur-wuling-air-ev.pdf",
      previewPages: [
        "/brosur/wuling-air-ev-p1.jpg",
        "/brosur/wuling-air-ev-p2.jpg",
      ],
      isLandscape: false,
      label: "E-Brochure Resmi Wuling New Air ev",
    };
  }

  if (lower.includes("cloud")) {
    return {
      officialPdfUrl: "/brosur/wuling-cloud-ev.pdf",
      downloadFileName: "e-brosur-wuling-new-cloud-ev.pdf",
      previewPages: [
        "/brosur/wuling-cloud-ev-p1.jpg",
        "/brosur/wuling-cloud-ev-p2.jpg",
      ],
      isLandscape: false,
      label: "E-Brochure Resmi Wuling New Cloud EV",
    };
  }

  if (lower.includes("almaz")) {
    return {
      officialPdfUrl: "/brosur/wuling-almaz-rs.pdf",
      downloadFileName: "e-brosur-wuling-almaz-rs.pdf",
      previewPages: [
        "/brosur/wuling-almaz-rs-p1.jpg",
        "/brosur/wuling-almaz-rs-p2.jpg",
      ],
      isLandscape: true,
      label: "E-Brochure Resmi Wuling Almaz RS",
    };
  }

  return null;
}
