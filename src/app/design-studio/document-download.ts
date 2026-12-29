import { strFromU8, strToU8, zipSync, unzipSync } from "fflate";
import type { Draft } from "./engine";

function paragraph(
  text: string,
  size = 22,
  color = "412E20",
  bold = false,
  right = false,
  cell = false,
) {
  const xml = text
    .toWellFormed()
    .replace(
      /[^\x09\x0A\x0D\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,
      "",
    )
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replace(/\r?\n/g, '</w:t><w:br/><w:t xml:space="preserve">');
  return `<w:p><w:pPr><w:spacing w:before="${cell ? 70 : 40}" w:after="${cell ? 70 : 150}"/><w:jc w:val="${right ? "right" : "left"}"/></w:pPr>
 <w:r><w:rPr><w:rFonts w:ascii="${size > 26 ? "Georgia" : "Calibri"}" w:hAnsi="${size > 26 ? "Georgia" : "Calibri"}" w:cs="Iskoola Pota"/>${bold ? "<w:b/>" : ""}<w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr><w:t xml:space="preserve">${xml}</w:t></w:r></w:p>`;
}

function table(rows: HTMLTableRowElement[], kind: string) {
  const numeric = ["Wedding Budget Planner", "Invoice", "Quotation"].includes(
    kind,
  );
  const widths =
    kind === "Wedding Agenda" || (kind==="Wedding Timeline" && rows[0].cells.length===2)
      ? [2700, 6824]
      : kind === "Wedding Timeline"
        ? rows[0].cells.length === 3
          ? [2700, 3824, 3000]
          : [1580, 2860, 2110, 2974]
        : kind === "Wedding Budget Planner"
          ? [2954, 2190, 2190, 2190]
          : numeric
            ? [3500, 800, 2520, 2704]
            : [2857, 2191, 1905, 2571];
  const grid = widths.map((w) => `<w:gridCol w:w="${w}"/>`).join("");
  const body = rows
    .map((row, i) => {
      const section = row.classList.contains("programme-section");
      const note = row.classList.contains("programme-note");
      const highlight = row.classList.contains("programme-highlight");
      const cells = Array.from(row.cells)
        .map(
          (cell, j) =>
            `<w:tc><w:tcPr><w:tcW w:w="${section||note?9524:widths[j]}" w:type="dxa"/>${section||note?'<w:gridSpan w:val="'+widths.length+'"/>':""}${section?'<w:shd w:fill="F3DEB7"/>':highlight?'<w:shd w:fill="FFF4E3"/>':!i ? '<w:shd w:fill="FAF1E1"/>' : ""}</w:tcPr>${paragraph(cell.textContent||"", 20, section||highlight?"813D51":!i ? "784928" : "412E20", !i||section||highlight, numeric && j > 0, true)}</w:tc>`,
        )
        .join("");
      return `<w:tr><w:trPr><w:cantSplit/>${i ? "" : "<w:tblHeader/>"}</w:trPr>${cells}</w:tr>`;
    })
    .join("");
  return `<w:tbl><w:tblPr><w:tblW w:w="9524" w:type="dxa"/><w:tblBorders><w:bottom w:val="single" w:sz="5" w:color="C19753"/><w:insideH w:val="single" w:sz="4" w:color="E7DACF"/></w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${body}</w:tbl>`;
}

// Anchor the transparent artwork behind the editable programme on the letterhead.
async function decorateLetterhead(template:Uint8Array, art:HTMLImageElement) {
  await art.decode();
  const canvas=document.createElement("canvas");
  canvas.width=2382;
  canvas.height=3000;
  canvas.getContext("2d")!.drawImage(art,0,0,canvas.width,canvas.height);
  const png=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("Artwork unavailable"))));
  const files=unzipSync(template);
  files["word/media/agenda.png"]=new Uint8Array(await png.arrayBuffer());
  const rel="word/_rels/header1.xml.rels", header="word/header1.xml";
  files[rel]=strToU8(strFromU8(files[rel]).replace("</Relationships>",'<Relationship Id="rIdAgenda" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/agenda.png"/></Relationships>'));
  const xml=strFromU8(files[header]);
  const graphic=xml.match(/<a:graphic>[\s\S]*?<\/a:graphic>/)?.[0];
  if(!graphic) throw Error("Invalid letterhead artwork");
  const size='cx="7560000" cy="9521411"';
  const picture=graphic.replace('r:embed="rId1"','r:embed="rIdAgenda"')
    .replace('<a:graphic>', '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">')
    .replace(/<a:ext [^>]*\/>/,'<a:ext '+size+'/>')
    .replace(/<pic:cNvPr [^>]*\/>/,'<pic:cNvPr id="21" name="Agenda design"/>');
  const anchor=`<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1">
    <wp:simplePos x="0" y="0"/>
    <wp:positionH relativeFrom="page"><wp:align>center</wp:align></wp:positionH>
    <wp:positionV relativeFrom="page"><wp:align>center</wp:align></wp:positionV>
    <wp:extent ${size}/><wp:wrapNone/><wp:docPr id="21" name="Agenda design"/>
    ${picture}</wp:anchor></w:drawing></w:r>`;
  files[header]=strToU8(xml.replace("</w:p>",anchor+"</w:p>"));
  return zipSync(files);
}

// Only read the printable content, never the editor or private contact fields.
export function wordBytes(
  template: Uint8Array,
  paper: HTMLElement,
  draft: Draft,
) {
  const files = unzipSync(template);
  const file = "word/document.xml";
  const xml = strFromU8(files[file]);
  const start = xml.indexOf("<w:body>") + "<w:body>".length;
  const end = xml.indexOf("<w:sectPr ");
  if (!xml.includes("<w:body>") || end <= start)
    throw Error("Invalid letterhead.");
  let body = "";
  for (const node of Array.from(paper.children)) {
    const text = node.textContent?.trim() || "";
    if (node.classList.contains("doc-mast")) {
      const info = node.querySelector("div")!;
      body += paragraph(
        Array.from(info.childNodes, (n) => n.textContent)
          .filter(Boolean)
          .join("    "),
        20,
        "885628",
        false,
        true,
      );
    } else if (node.tagName === "TABLE") {
      const rows = Array.from((node as HTMLTableElement).rows);
      body += table(rows, draft.doc!.kind);
    } else if (node.tagName === "H1")
      body += paragraph(text, 42, "813D51", true);
    else if (node.tagName === "H2") body += paragraph(text, 30);
    else if (node.classList.contains("doc-sum"))
      body += paragraph(text, 26, "813D51", true, true);
    else if (text && !node.classList.contains("doc-end"))
      body += paragraph(text);
  }
  files[file] = strToU8(xml.slice(0, start) + body + "<w:p/>" + xml.slice(end));
  return zipSync(files, { level: 4 });
}
async function imageFile(paper: HTMLElement) {
  const { toBlob } = await import("html-to-image");
  const copy = paper.cloneNode(true) as HTMLElement;
  Object.assign(copy.style, {
    width: "794px",
    maxWidth: "none",
    padding: paper.classList.contains("guest-agenda") ? "38px 79px 49px" : "38px 52px 48px",
    minHeight: paper.classList.contains("guest-agenda") ? "1123px" : "",
    boxShadow: "none",
    fontSize: "14px",
    margin: "0",
  });
  const holder = document.createElement("div");
  holder.style.cssText =
    "position:fixed;left:-10000px;top:0;pointer-events:none";
  holder.setAttribute("aria-hidden", "true");
  holder.append(copy);
  paper.parentElement!.append(holder);
  try {
    await Promise.all(
      Array.from(copy.querySelectorAll("img"), (img) => {
        img.loading = "eager";
        return img.decode();
      }),
    );
    await document.fonts.ready;
    const blob = await toBlob(copy, {
      height: 1123,
      width: 794,
      pixelRatio: 2,
      backgroundColor: "#fff",
      skipFonts: true,
    });
    if (!blob) throw Error("Image could not be created.");
    return blob;
  } finally {
    holder.remove();
  }
}

export async function downloadDocument(
  paper: HTMLElement,
  d: Draft,
  format: "docx" | "png",
  pages: HTMLElement[],
) {
  let blob: Blob;
  let extension: string = format;
  if (format === "docx") {
    const response = await fetch("/Nakathata-Professional-A4.docx");
    if (!response.ok) throw Error("Letterhead could not load.");
    const template=new Uint8Array(await response.arrayBuffer());
    const art=paper.querySelector<HTMLImageElement>(".agenda-art");
    const data = wordBytes(
      art ? await decorateLetterhead(template,art) : template,
      paper,
      d,
    );
    blob = new Blob([new Uint8Array(data)], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
  } else if (pages.length === 1) {
    blob = await imageFile(pages[0]);
  } else {
    const files: Record<string, Uint8Array> = {};
    for (const [index, page] of pages.entries()) {
      const image = await imageFile(page);
      files["page-" + String(index + 1).padStart(2, "0") + ".png"] =
        new Uint8Array(await image.arrayBuffer());
    }
    extension = "zip";
    blob = new Blob([new Uint8Array(zipSync(files, { level: 0 }))], {type:"application/zip"});
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download =
    (d.doc!.kind + "-" + d.doc!.number).replace(/[^a-z0-9_-]+/gi, "-") +
    "." +
    extension;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
