// Approved named system font stacks and Google Fonts families; selected family only.
const entries = [
  [
    "inter",
    "Inter (Sans)",
    "Latin · English / Spanish",
    "Inter, Arial, sans-serif",
    "Inter"
  ],
  [
    "playfair",
    "Playfair Display (Serif)",
    "Latin · English / Spanish",
    "'Playfair Display', Georgia, serif",
    "Playfair Display"
  ],
  [
    "mono",
    "JetBrains Mono",
    "Latin · English / Spanish",
    "'JetBrains Mono', Consolas, monospace",
    "JetBrains Mono"
  ],
  [
    "merriweather",
    "Merriweather",
    "Latin · English / Spanish",
    "Merriweather, Georgia, serif",
    "Merriweather"
  ],
  [
    "arial",
    "Arial",
    "Latin · English / Spanish",
    "Arial, Helvetica, sans-serif",
    ""
  ],
  [
    "calibri",
    "Calibri",
    "Latin · English / Spanish",
    "Calibri, Carlito, Arial, sans-serif",
    "Carlito"
  ],
  [
    "times",
    "Times New Roman",
    "Latin · English / Spanish",
    "'Times New Roman', 'Liberation Serif', Georgia, serif",
    ""
  ],
  [
    "georgia",
    "Georgia",
    "Latin · English / Spanish",
    "Georgia, 'Times New Roman', serif",
    ""
  ],
  [
    "verdana",
    "Verdana",
    "Latin · English / Spanish",
    "Verdana, Tahoma, sans-serif",
    ""
  ],
  [
    "roboto",
    "Roboto",
    "Latin · English / Spanish",
    "Roboto, Arial, sans-serif",
    "Roboto"
  ],
  [
    "open-sans",
    "Open Sans",
    "Latin · English / Spanish",
    "'Open Sans', Arial, sans-serif",
    "Open Sans"
  ],
  [
    "lato",
    "Lato",
    "Latin · English / Spanish",
    "Lato, Arial, sans-serif",
    "Lato"
  ],
  [
    "montserrat",
    "Montserrat",
    "Latin · English / Spanish",
    "Montserrat, Arial, sans-serif",
    "Montserrat"
  ],
  [
    "poppins",
    "Poppins",
    "Latin / Hindi",
    "Poppins, 'Noto Sans Devanagari', Arial, sans-serif",
    "Poppins"
  ],
  [
    "source-sans",
    "Source Sans 3",
    "Latin · English / Spanish",
    "'Source Sans 3', Arial, sans-serif",
    "Source Sans 3"
  ],
  [
    "libre",
    "Libre Baskerville",
    "Latin · English / Spanish",
    "'Libre Baskerville', Georgia, serif",
    "Libre Baskerville"
  ],
  [
    "nastaliq",
    "Noto Nastaliq Urdu",
    "Urdu / Nastaliq",
    "'Noto Nastaliq Urdu', 'Urdu Typesetting', 'Noto Naskh Arabic', serif",
    "Noto Nastaliq Urdu"
  ],
  [
    "urdu-system",
    "Urdu Typesetting (system)",
    "Urdu / Nastaliq",
    "'Urdu Typesetting', 'Noto Nastaliq Urdu', 'Noto Naskh Arabic', serif",
    "Noto Nastaliq Urdu"
  ],
  [
    "naskh",
    "Noto Naskh Arabic",
    "Urdu / Arabic / Persian",
    "'Noto Naskh Arabic', Amiri, 'Traditional Arabic', serif",
    "Noto Naskh Arabic"
  ],
  [
    "arabic-sans",
    "Noto Sans Arabic",
    "Urdu / Arabic / Persian",
    "'Noto Sans Arabic', Tahoma, Arial, sans-serif",
    "Noto Sans Arabic"
  ],
  [
    "amiri",
    "Amiri",
    "Arabic / Persian",
    "Amiri, 'Noto Naskh Arabic', serif",
    "Amiri"
  ],
  [
    "cairo",
    "Cairo",
    "Arabic / Persian",
    "Cairo, 'Noto Sans Arabic', Tahoma, sans-serif",
    "Cairo"
  ],
  [
    "tajawal",
    "Tajawal",
    "Arabic / Persian",
    "Tajawal, 'Noto Sans Arabic', Tahoma, sans-serif",
    "Tajawal"
  ],
  [
    "hindi-sans",
    "Noto Sans Devanagari",
    "Hindi / Devanagari",
    "'Noto Sans Devanagari', Mangal, 'Nirmala UI', sans-serif",
    "Noto Sans Devanagari"
  ],
  [
    "hindi-serif",
    "Noto Serif Devanagari",
    "Hindi / Devanagari",
    "'Noto Serif Devanagari', Mangal, serif",
    "Noto Serif Devanagari"
  ],
  [
    "hind",
    "Hind",
    "Hindi / Devanagari",
    "Hind, 'Noto Sans Devanagari', Mangal, sans-serif",
    "Hind"
  ],
  [
    "mangal",
    "Mangal (system)",
    "Hindi / Devanagari",
    "Mangal, 'Noto Sans Devanagari', 'Nirmala UI', sans-serif",
    "Noto Sans Devanagari"
  ],
  [
    "bengali",
    "Noto Sans Bengali",
    "Bengali",
    "'Noto Sans Bengali', 'Nirmala UI', Vrinda, sans-serif",
    "Noto Sans Bengali"
  ],
  [
    "gujarati",
    "Noto Sans Gujarati",
    "Gujarati",
    "'Noto Sans Gujarati', Shruti, 'Nirmala UI', sans-serif",
    "Noto Sans Gujarati"
  ],
  [
    "tamil",
    "Noto Sans Tamil",
    "Tamil",
    "'Noto Sans Tamil', Latha, 'Nirmala UI', sans-serif",
    "Noto Sans Tamil"
  ],
  [
    "punjabi",
    "Noto Sans Gurmukhi",
    "Punjabi / Gurmukhi",
    "'Noto Sans Gurmukhi', Raavi, 'Nirmala UI', sans-serif",
    "Noto Sans Gurmukhi"
  ],
  [
    "hebrew",
    "Noto Sans Hebrew",
    "Hebrew",
    "'Noto Sans Hebrew', Arial, sans-serif",
    "Noto Sans Hebrew"
  ],
  [
    "thai",
    "Noto Sans Thai",
    "Thai",
    "'Noto Sans Thai', Tahoma, sans-serif",
    "Noto Sans Thai"
  ],
  [
    "chinese-sc",
    "Noto Sans SC",
    "Chinese / Simplified",
    "'Noto Sans SC', 'Microsoft YaHei', 'PingFang SC', sans-serif",
    "Noto Sans SC"
  ],
  [
    "chinese-tc",
    "Noto Sans TC",
    "Chinese / Traditional",
    "'Noto Sans TC', 'Microsoft JhengHei', 'PingFang TC', sans-serif",
    "Noto Sans TC"
  ],
  [
    "japanese",
    "Noto Sans JP",
    "Japanese",
    "'Noto Sans JP', 'Yu Gothic', Meiryo, sans-serif",
    "Noto Sans JP"
  ],
  [
    "korean",
    "Noto Sans KR",
    "Korean",
    "'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif",
    "Noto Sans KR"
  ]
];
export const RESUME_FONT_PRESETS = entries.map(([id,name,group,family,google])=>({id,name,group,family,google}));
export const resumeFont = (id) => RESUME_FONT_PRESETS.find(f=>f.id===id) || RESUME_FONT_PRESETS[0];
export const resumeFontFamily = (font) => resumeFont(font?.id).family;
export const resumeFontUrl = (font) => {
  const family=resumeFont(font?.id).google;
  return family ? 'https://fonts.googleapis.com/css2?family='+encodeURIComponent(family).replace(/%20/g,'+')+'&display=swap' : '';
};
export const resumeFontLink = (font) => {
  const url=resumeFontUrl(font);
  return url ? '<link rel="stylesheet" data-resume-font href="'+url.replace(/&/g,'&amp;')+'">' : '';
};
