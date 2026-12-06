/* Générateur d'annonces Vinted — 100 % hors ligne, sans API. */
(function (root) {
  const TITLE_MAX = 60;

  const EXTRA_BRANDS = [
    "Tommy Hilfiger", "Ralph Lauren", "Polo Ralph Lauren", "Lacoste", "Carhartt",
    "Nike", "adidas", "The North Face", "Levi's", "Chaps", "Dickies",
    "Sandro", "Maje", "Sézane", "Patagonia", "Columbia", "K-Way", "Burberry",
    "Uniqlo", "Puma", "Under Armour", "Ba&sh", "Japan Style"
  ];

  const CATS = {
    pull: { label: "Pull", plural: "pulls", article: "un", synonyms: ["sweater", "tricot"], hashes: ["pull", "sweater", "tricot"], sizeTip: "taille normalement" },
    gilet: { label: "Gilet", plural: "gilets", article: "un", synonyms: ["cardigan"], hashes: ["gilet", "cardigan"], sizeTip: "taille normalement" },
    sweat: { label: "Sweat", plural: "sweats", article: "un", synonyms: ["sweatshirt"], hashes: ["sweat", "sweatshirt"], sizeTip: "taille normalement" },
    hoodie: { label: "Hoodie", plural: "hoodies", article: "un", synonyms: ["sweat à capuche"], hashes: ["hoodie", "sweat", "capuche"], sizeTip: "taille souvent grand" },
    polo: { label: "Polo", plural: "polos", article: "un", synonyms: [], hashes: ["polo"], sizeTip: "taille normalement" },
    chemise: { label: "Chemise", plural: "chemises", article: "une", synonyms: ["shirt"], hashes: ["chemise", "shirt"], sizeTip: "taille normalement" },
    "t-shirt": { label: "T-shirt", plural: "t-shirts", article: "un", synonyms: ["tee"], hashes: ["tshirt", "tee"], sizeTip: "taille normalement" },
    jean: { label: "Jean", plural: "jeans", article: "un", synonyms: ["denim"], hashes: ["jean", "denim"], sizeTip: "voir les mesures" },
    pantalon: { label: "Pantalon", plural: "pantalons", article: "un", synonyms: [], hashes: ["pantalon"], sizeTip: "voir les mesures" },
    jogging: { label: "Jogging", plural: "joggings", article: "un", synonyms: ["joggers"], hashes: ["jogging", "joggers"], sizeTip: "taille normalement" },
    veste: { label: "Veste", plural: "vestes", article: "une", synonyms: ["jacket"], hashes: ["veste", "jacket"], sizeTip: "taille normalement" },
    doudoune: { label: "Doudoune", plural: "doudounes", article: "une", synonyms: [], hashes: ["doudoune"], sizeTip: "taille normalement" },
    manteau: { label: "Manteau", plural: "manteaux", article: "un", synonyms: ["coat"], hashes: ["manteau", "coat"], sizeTip: "taille normalement" },
    polaire: { label: "Polaire", plural: "polaires", article: "une", synonyms: ["fleece"], hashes: ["polaire", "fleece"], sizeTip: "taille normalement" },
    robe: { label: "Robe", plural: "robes", article: "une", synonyms: [], hashes: ["robe"], sizeTip: "voir les mesures" },
    jupe: { label: "Jupe", plural: "jupes", article: "une", synonyms: [], hashes: ["jupe"], sizeTip: "voir les mesures" },
    chaussures: { label: "Chaussures", plural: "paires", article: "des", synonyms: ["shoes"], hashes: ["chaussures", "shoes"], sizeTip: "voir la pointure indiquée" }
  };

  const STYLES = ["vintage", "y2k", "oversize", "streetwear", "classique", "preppy"];

  const CONDITIONS = [
    "Neuf avec étiquette",
    "Neuf sans étiquette",
    "Très bon état",
    "Bon état",
    "Satisfaisant"
  ];

  const BRAND_HASH = {
    "tommy hilfiger": ["tommyhilfiger", "tommy"],
    "ralph lauren": ["ralphlauren", "ralph"],
    "polo ralph lauren": ["poloralphlauren", "ralphlauren"],
    "the north face": ["thenorthface", "northface", "tnf"],
    "levi's": ["levis"],
    "sézane": ["sezane"],
    "ba&sh": ["bash"]
  };

  function clean(s) {
    return String(s || "").replace(/\s+/g, " ").trim();
  }

  function slug(s) {
    return clean(s)
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/['’&]/g, "")
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 32);
  }

  function catOf(key) {
    const k = (key || "pull").toLowerCase();
    return CATS[k] || { label: clean(key) || "Pièce", plural: clean(key) || "pièces", article: "un", synonyms: [], hashes: [slug(key)].filter(Boolean), sizeTip: "taille normalement" };
  }

  function seasonNow(date) {
    const m = (date || new Date()).getMonth(); // 0-11
    if (m === 11 || m <= 1) return "hiver";
    if (m <= 4) return "printemps";
    if (m <= 7) return "été";
    return "automne";
  }

  function sizeAdvice(input, cat) {
    const coupe = clean(input.coupe).toLowerCase();
    const styles = input.styles || [];
    if (coupe === "grand" || styles.includes("oversize")) return "taille grand" + (styles.includes("oversize") ? " (oversize)" : "");
    if (coupe === "petit") return "taille un peu petit, voir les mesures";
    return cat.sizeTip || "taille normalement";
  }

  function genderWord(g) {
    const v = clean(g).toLowerCase();
    if (v === "femme") return "femme";
    if (v === "homme") return "homme";
    if (v === "mixte") return "unisexe";
    return "";
  }

  function fitTitle(parts, max) {
    const join = arr => arr.map(clean).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    let text = join(parts.map(p => p.text));
    if (text.length <= max) return text;
    const order = parts
      .map((p, i) => ({ i, drop: p.drop || 0 }))
      .filter(p => p.drop > 0)
      .sort((a, b) => a.drop - b.drop);
    const hide = new Set();
    for (const d of order) {
      hide.add(d.i);
      text = join(parts.filter((_, i) => !hide.has(i)).map(p => p.text));
      if (text.length <= max) return text;
    }
    if (text.length <= max) return text;
    const cut = text.slice(0, max);
    const sp = cut.lastIndexOf(" ");
    return (sp >= 40 ? cut.slice(0, sp) : cut).trim();
  }

  function buildTitle(input, cat) {
    const isLot = !!input.lot;
    const n = Math.max(2, parseInt(input.pieces, 10) || 2);
    const type = isLot ? (cat.plural || cat.label) : cat.label;
    const prefix = isLot ? "Lot " + n : "";
    const gender = genderWord(input.gender);
    return fitTitle([
      { text: prefix, drop: 0 },
      { text: type, drop: 0 },
      { text: clean(input.brand), drop: 0 },
      { text: clean(input.detail), drop: 1 },
      { text: clean(input.color), drop: 3 },
      { text: clean(input.size), drop: 4 },
      { text: gender, drop: 2 }
    ], TITLE_MAX);
  }

  function measuresLine(input) {
    const bits = [];
    const aiss = clean(input.aisselle);
    const long = clean(input.longueur);
    if (aiss) bits.push(aiss.replace(/cm$/i, "").trim() + " cm aisselle à aisselle");
    if (long) bits.push(long.replace(/cm$/i, "").trim() + " cm de longueur");
    return bits.length ? "Mesures : " + bits.join(", ") + "." : "";
  }

  function synonymSentence(cat, season) {
    if (!cat.synonyms || !cat.synonyms.length) {
      return season === "hiver" ? "Pièce de saison, prête pour l'hiver." : "";
    }
    const list = cat.synonyms.join(" / ");
    if (season === "hiver") return "Idéal comme " + cat.label.toLowerCase() + " / " + list + " pour l'hiver.";
    return "Aussi recherché comme " + list + ".";
  }

  function buildDescription(input, cat) {
    const isLot = !!input.lot;
    const n = Math.max(2, parseInt(input.pieces, 10) || 2);
    const brand = clean(input.brand);
    const color = clean(input.color);
    const size = clean(input.size);
    const gender = genderWord(input.gender);
    const detail = clean(input.detail);
    const material = clean(input.material);
    const defects = clean(input.defects);
    const cond = clean(input.condition) || "Très bon état";
    const styles = (input.styles || []).filter(Boolean);
    const season = input.season || seasonNow();
    const advice = sizeAdvice(input, cat);
    const lines = [];

    if (isLot) {
      let head = "Lot de " + n + " " + (cat.plural || "pièces");
      if (brand) head += " " + brand;
      if (gender && gender !== "unisexe") head += " " + gender;
      if (color) head += ", " + color;
      head += ".";
      lines.push(head);
      if (detail) lines.push((/^détail\b/i.test(detail) ? cap(detail) : "Détail : " + detail) + (/[.!?]$/.test(detail) ? "" : "."));
      if (size) lines.push("Tailles : " + size + (advice ? " (" + advice + ")" : "") + ".");
    } else {
      let head = cap(cat.article === "une" ? "une " + cat.label.toLowerCase() : cat.article === "des" ? cat.label : "un " + cat.label.toLowerCase());
      if (brand) head += " " + brand;
      if (gender && gender !== "unisexe") head += " " + gender;
      if (color) head += ", " + color;
      if (size) head += ", taille " + size + " (" + advice + ")";
      else if (advice) head += " (" + advice + ")";
      head += ".";
      lines.push(head);
      if (detail) lines.push((/^détail\b/i.test(detail) ? cap(detail) : "Détail : " + detail) + (/[.!?]$/.test(detail) ? "" : "."));
    }

    lines.push("");
    lines.push("État : " + cond.toLowerCase() + ", prêt à porter.");
    const mes = measuresLine(input);
    if (mes) lines.push(mes);
    if (material) lines.push("Matière : " + material + ".");
    if (styles.length) lines.push("Style : " + styles.join(", ") + ".");

    lines.push("");
    if (defects) lines.push("Défauts (photos) : " + defects + ".");
    else lines.push("Aucun défaut à signaler. Photos prises en lumière du jour.");

    lines.push("");
    lines.push("Envoi rapide et soigné, colis bien protégé.");
    if (isLot) lines.push("Réduction possible si tu prends le lot, ou plusieurs pièces.");
    else lines.push("Lots possibles : réduction si tu prends plusieurs pièces.");

    const syn = synonymSentence(cat, season);
    if (syn) {
      lines.push("");
      lines.push(syn);
    }
    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function cap(s) {
    s = clean(s);
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function unique(arr) {
    const seen = new Set();
    const out = [];
    for (const x of arr) {
      if (!x || seen.has(x)) continue;
      seen.add(x);
      out.push(x);
    }
    return out;
  }

  function buildHashtags(input, cat) {
    const tags = [];
    const brand = clean(input.brand);
    const key = brand.toLowerCase();
    if (BRAND_HASH[key]) tags.push(...BRAND_HASH[key]);
    else if (brand) {
      const sl = slug(brand);
      if (sl) tags.push(sl);
      const first = slug(brand.split(/\s+/)[0]);
      if (first && first !== sl && first.length >= 4) tags.push(first);
    }
    tags.push(...(cat.hashes || []));
    const color = clean(input.color);
    if (color) {
      const full = slug(color);
      if (full) tags.push(full);
      const words = color.split(/\s+/);
      if (words.length > 1) {
        const w0 = slug(words[0]);
        if (w0 && w0 !== full) tags.push(w0);
      }
    }
    (input.styles || []).forEach(s => { const sl = slug(s); if (sl) tags.push(sl); });
    const g = clean(input.gender).toLowerCase();
    if (g === "femme") tags.push("femme", "modefemme");
    else if (g === "homme") tags.push("homme", "modehomme");
    else if (g === "mixte") tags.push("unisexe");
    const season = input.season || seasonNow();
    if (season) tags.push(season);
    if (input.lot) tags.push("lot");
    const picked = unique(tags).slice(0, 12);
    return picked.map(t => "#" + t).join(" ");
  }

  function allText(title, description, hashtags) {
    return title + "\n\n" + description + "\n\n" + hashtags;
  }

  function generate(input) {
    input = input || {};
    const cat = catOf(input.category);
    const title = buildTitle(input, cat);
    const description = buildDescription(input, cat);
    const hashtags = buildHashtags(input, cat);
    return {
      title,
      description,
      hashtags,
      all: allText(title, description, hashtags),
      titleLength: title.length,
      titleMax: TITLE_MAX
    };
  }

  function suggestBrands(fromData) {
    const names = [];
    const seen = new Set();
    const add = n => {
      const t = clean(n).replace(/\s*\(.*\)/, "");
      if (!t) return;
      const k = t.toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      names.push(t);
    };
    (fromData || []).forEach(b => add(typeof b === "string" ? b : b.brand));
    EXTRA_BRANDS.forEach(add);
    return names;
  }

  function conditionFactor(condition) {
    const c = clean(condition).toLowerCase();
    if (c === "bon état" || c === "satisfaisant") return 0.7;
    return 1;
  }

  const LISTING = {
    TITLE_MAX,
    EXTRA_BRANDS,
    CATS,
    STYLES,
    CONDITIONS,
    seasonNow,
    generate,
    suggestBrands,
    conditionFactor,
    catOf,
    slug
  };

  if (typeof module !== "undefined" && module.exports) module.exports = LISTING;
  root.LISTING = LISTING;
})(typeof self !== "undefined" ? self : this);
