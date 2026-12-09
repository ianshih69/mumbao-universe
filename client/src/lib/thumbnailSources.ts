// Only assets with encoded variants are eligible. New or CMS photos keep their original src.
const variants = new Map<string, string>();
function register(src: string, widths: number[]) {
  const name = src.slice(src.lastIndexOf("/") + 1, src.lastIndexOf("."));
  variants.set(src, widths.map(w => `/images/thumbs/${name}-${w}.webp ${w}w`).join(", "));
}

for (const file of ["News-8.jpg", "News-7.jpg", "News-6.JPG", "News-5.JPG"]) {
  register("/images/News/" + file, [320, 800]);
}
for (const file of ["S521-3", "S360-1", "S530-8", "S666-1", "S888-2"]) {
  register(`/images/Room/${file.split("-")[0]}/${file}.webp`, [800, 1152]);
}

export function thumbnailSources(src: string, sizes: string) {
  const srcSet = variants.get(src);
  return srcSet ? { srcSet, sizes: "auto, " + sizes } : {};
}
