// @url(https://github.com/i18next/i18next/blob/master/src/i18next.js#L531)

const getCleanedCode = (code: string) => code?.replace("_", "-");

export function getLanguagePartFromCode(code: string) {
    code = getCleanedCode(code);
    if (!code || code.indexOf("-") < 0) return code;

    const p = code.split("-");
    return p[0]?.toLowerCase() ?? "en";
}

export function dir(lng: string) {
    // if (!lng) lng = this.resolvedLanguage || (this.languages?.length > 0 ? this.languages[0] : this.language);
    // if (!lng) return "rtl";

    // if (Intl.Locale) {
    //     const l = new Intl.Locale(lng)
    //     if (l && l.getTextInfo) {
    //         const ti = l.getTextInfo()
    //         if (ti && ti.direction) return ti.direction
    //     }
    // }

    const rtlLngs = [
        "ar",
        "shu",
        "sqr",
        "ssh",
        "xaa",
        "yhd",
        "yud",
        "aao",
        "abh",
        "abv",
        "acm",
        "acq",
        "acw",
        "acx",
        "acy",
        "adf",
        "ads",
        "aeb",
        "aec",
        "afb",
        "ajp",
        "apc",
        "apd",
        "arb",
        "arq",
        "ars",
        "ary",
        "arz",
        "auz",
        "avl",
        "ayh",
        "ayl",
        "ayn",
        "ayp",
        "bbz",
        "pga",
        "he",
        "iw",
        "ps",
        "pbt",
        "pbu",
        "pst",
        "prp",
        "prd",
        "ug",
        "ur",
        "ydd",
        "yds",
        "yih",
        "ji",
        "yi",
        "hbo",
        "men",
        "xmn",
        "fa",
        "jpr",
        "peo",
        "pes",
        "prs",
        "dv",
        "sam",
        "ckb"
    ];

    if (lng.toLowerCase().indexOf("-latn") > 1) return "ltr";

    return rtlLngs.indexOf(getLanguagePartFromCode(lng)) > -1 || lng.toLowerCase().indexOf("-arab") > 1
        ? "rtl"
        : "ltr";
}
