import { readFileSync as read, readdirSync, writeFileSync } from "node:fs";
const binary = (f) => read(f).toString("base64");
let html = read("dist/index.html", "utf8");
const files = {};
for (const file of readdirSync("public"))
  files["/" + file] = binary("public/" + file);
const init = `globalThis.inletFiles={};for(let [name,raw] of Object.entries(${JSON.stringify(files)})){
 const str=atob(raw),buf=new Uint8Array(str.length)
 for(let i=0;i<str.length;i++)buf[i]=str.charCodeAt(i)
 const type=name.endsWith('jpg')?'image/jpeg':name.endsWith('webp')?'image/webp':'application/octet-stream'
 inletFiles[name]=URL.createObjectURL(new Blob([buf],{type}))
}`;
html = html.replace(
  /<link rel="stylesheet"[^>]*href="([^"]+)">/,
  (_, href) =>
    "<style>" +
    read("dist" + href, "utf8").replace(
      /url\(([^)]+)\)/g,
      (_, file) => "url(data:font/woff2;base64," + binary("dist" + file) + ")",
    ) +
    "</style>",
);
html = html.replace(
  /<script [^>]*src="([^"]+)"><\/script>/,
  (_, src) =>
    '<script type="module">' +
    init +
    "\n" +
    read("dist" + src, "utf8").replaceAll("</script", "<\\/script") +
    "</script>",
);
html = html.replace(
  "</body>",
  () =>
    "<pre hidden>" +
    read("CREDITS.md", "utf8")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;") +
    "</pre></body>",
);
writeFileSync("Inlet.html", html);
writeFileSync("Vancouver.html", html);
