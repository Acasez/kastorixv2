export interface LoreInfoField {
  label: string;
  value: string;
}

export interface LoreDocument {
  title: string;
  slug: string;
  directory: string;
  content: string;
  aliases: string[];
  infoFields: LoreInfoField[];
}
