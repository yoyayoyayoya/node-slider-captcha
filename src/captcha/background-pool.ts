import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { RandomSource } from "./random.js";

const PROCEDURAL_THEMES: readonly (() => string)[] = [
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#24154a"/><stop offset=".55" stop-color="#b94d79"/><stop offset="1" stop-color="#ffb46b"/></linearGradient>
        <radialGradient id="sun"><stop stop-color="#fff8c7"/><stop offset="1" stop-color="#ffba62"/></radialGradient>
      </defs>
      <rect width="320" height="200" fill="url(#sky)"/><circle cx="224" cy="92" r="34" fill="url(#sun)"/>
      <path d="M0 135 58 97 112 137 173 102 242 143 290 115 320 131V200H0Z" fill="#59306f"/>
      <path d="M0 158 68 125 133 160 210 128 278 159 320 143V200H0Z" fill="#281c4a"/>
      <path d="M199 151h70l34 16h-90z" fill="#ffbd72" opacity=".24"/>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d8f6ff"/><stop offset=".47" stop-color="#42b5d4"/><stop offset="1" stop-color="#07567d"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#sea)"/><circle cx="72" cy="48" r="27" fill="#fff2b3"/>
      <path d="M0 106 Q45 83 90 105 T180 105 T270 104 T360 104V200H0Z" fill="#1a93bd" opacity=".72"/>
      <path d="M0 132 Q50 110 100 131 T200 131 T300 130 T400 130V200H0Z" fill="#08739f" opacity=".8"/>
      <path d="M0 162 Q52 142 104 162 T208 161 T312 161 T416 160V200H0Z" fill="#064a73"/>
      <path d="M56 118h57M88 143h71M121 169h67" stroke="#bceeff" stroke-width="3" stroke-linecap="round" opacity=".58"/>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs><linearGradient id="forest" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#dff9dc"/><stop offset="1" stop-color="#5ca978"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#forest)"/><circle cx="252" cy="45" r="24" fill="#fff7c4" opacity=".9"/>
      <path d="M0 150 Q67 108 137 143T280 132T320 140V200H0Z" fill="#7bc38a"/>
      <g fill="#286b4f"><path d="M38 147 62 91 86 147ZM47 124 62 73 77 124ZM99 147 128 77 157 147ZM111 117 128 58 145 117ZM182 151 208 88 234 151ZM193 122 208 67 223 122ZM252 148 278 82 304 148ZM264 116 278 63 292 116Z"/></g>
      <path d="M0 166 Q82 143 162 165T320 158V200H0Z" fill="#174d41"/>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#09122e"/><stop offset=".7" stop-color="#293d77"/><stop offset="1" stop-color="#d07178"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#night)"/><circle cx="58" cy="42" r="21" fill="#fff2bf"/><circle cx="50" cy="37" r="19" fill="#111d43"/>
      <g fill="#fff" opacity=".72"><circle cx="128" cy="26" r="1.5"/><circle cx="169" cy="48" r="1.2"/><circle cx="217" cy="23" r="1.6"/><circle cx="279" cy="54" r="1.3"/><circle cx="297" cy="29" r="1"/><circle cx="93" cy="62" r="1"/></g>
      <g fill="#17254a"><rect x="0" y="131" width="44" height="69"/><rect x="50" y="105" width="52" height="95"/><rect x="108" y="144" width="42" height="56"/><rect x="156" y="92" width="56" height="108"/><rect x="218" y="124" width="40" height="76"/><rect x="264" y="111" width="56" height="89"/></g>
      <g fill="#ffd67c" opacity=".86"><rect x="62" y="120" width="8" height="10"/><rect x="78" y="120" width="8" height="10"/><rect x="62" y="141" width="8" height="10"/><rect x="170" y="110" width="9" height="11"/><rect x="188" y="110" width="9" height="11"/><rect x="170" y="132" width="9" height="11"/><rect x="190" y="157" width="9" height="11"/><rect x="278" y="128" width="9" height="11"/><rect x="297" y="128" width="9" height="11"/><rect x="278" y="151" width="9" height="11"/></g>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs><linearGradient id="desert" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff1d0"/><stop offset="1" stop-color="#ff9c69"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#desert)"/><circle cx="258" cy="52" r="30" fill="#fff8d9" opacity=".92"/>
      <path d="M0 130 Q55 89 124 125T236 119T320 113V200H0Z" fill="#e88752"/>
      <path d="M0 153 Q75 111 151 152T306 140T320 143V200H0Z" fill="#bd5f45"/>
      <path d="M0 177 Q95 144 181 175T350 164V200H0Z" fill="#743e48"/>
      <path d="M42 120q29-24 61 0M190 125q25-19 52 0" fill="none" stroke="#ffc286" stroke-width="3" stroke-linecap="round" opacity=".55"/>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs><linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff8e8"/><stop offset="1" stop-color="#f5d9c4"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#paper)"/>
      <circle cx="68" cy="56" r="49" fill="#ff6b5f" opacity=".9"/><rect x="104" y="28" width="112" height="112" rx="27" fill="#4d78d0" transform="rotate(18 160 84)" opacity=".88"/>
      <path d="M181 39 274 76 218 162 137 113Z" fill="#f3b736" opacity=".9"/><circle cx="247" cy="141" r="45" fill="#1fa58b" opacity=".86"/>
      <path d="M22 151 82 116 132 166 28 183Z" fill="#5b3d8e" opacity=".75"/><g fill="#fff" opacity=".7"><circle cx="45" cy="45" r="4"/><circle cx="269" cy="39" r="5"/><circle cx="151" cy="165" r="4"/><circle cx="287" cy="167" r="3"/></g>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="aurora-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#08152e"/><stop offset=".58" stop-color="#173b52"/><stop offset="1" stop-color="#3f7080"/></linearGradient>
        <linearGradient id="aurora-green" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#5ee6b8" stop-opacity=".08"/><stop offset=".45" stop-color="#76f5cf" stop-opacity=".7"/><stop offset="1" stop-color="#5d8ff4" stop-opacity=".08"/></linearGradient>
        <linearGradient id="aurora-violet" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#7d6df2" stop-opacity=".06"/><stop offset=".52" stop-color="#b38cff" stop-opacity=".58"/><stop offset="1" stop-color="#54d7dd" stop-opacity=".08"/></linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#aurora-sky)"/>
      <path d="M-20 105 C35 31 74 143 126 64 C171-5 196 106 248 42 C281 4 310 46 340 22V81C302 96 282 58 248 94 C195 151 166 52 126 120 C72 183 34 91-20 146Z" fill="url(#aurora-green)"/>
      <path d="M-10 151 C46 78 94 167 150 98 C198 38 242 133 330 60V112C257 164 204 84 154 139 C94 202 43 118-10 177Z" fill="url(#aurora-violet)"/>
      <g fill="#effffb" opacity=".75"><circle cx="31" cy="29" r="1.5"/><circle cx="108" cy="21" r="1"/><circle cx="172" cy="39" r="1.4"/><circle cx="239" cy="18" r="1.2"/><circle cx="293" cy="35" r="1.6"/></g>
      <path d="M0 164 53 126 95 156 143 119 195 160 254 131 320 158V200H0Z" fill="#153147"/>
      <path d="M0 182 73 158 140 183 219 155 280 180 320 164V200H0Z" fill="#0b1e31"/>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="autumn-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe8c7"/><stop offset=".58" stop-color="#ffc18f"/><stop offset="1" stop-color="#d97865"/></linearGradient>
        <linearGradient id="autumn-lake" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#77a8b0"/><stop offset="1" stop-color="#315d72"/></linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#autumn-sky)"/><circle cx="242" cy="47" r="29" fill="#fff4c9" opacity=".9"/>
      <path d="M0 117 Q52 77 112 108 T218 98T320 110V145H0Z" fill="#b75a42"/>
      <path d="M0 130 Q83 96 155 127T320 119V150H0Z" fill="#e39046"/>
      <g><circle cx="47" cy="102" r="25" fill="#d75037"/><circle cx="78" cy="110" r="20" fill="#f19a3e"/><circle cx="276" cy="103" r="27" fill="#a93f3a"/><rect x="44" y="112" width="6" height="32" fill="#4b302c"/><rect x="76" y="119" width="5" height="26" fill="#4b302c"/><rect x="274" y="114" width="6" height="31" fill="#4b302c"/></g>
      <rect y="143" width="320" height="57" fill="url(#autumn-lake)"/>
      <path d="M0 157Q48 148 98 157T202 156T320 154" fill="none" stroke="#ffd0a1" stroke-width="3" opacity=".45"/>
      <path d="M37 170h58M206 177h73M120 185h54" stroke="#eec48a" stroke-width="2" stroke-linecap="round" opacity=".42"/>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs><linearGradient id="tropic-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d9f7d7"/><stop offset=".46" stop-color="#68c6a1"/><stop offset="1" stop-color="#13677a"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#tropic-bg)"/><circle cx="65" cy="49" r="31" fill="#fff2a8" opacity=".7"/>
      <g fill="#0d665f" opacity=".72"><path d="M-7 177C7 95 58 46 125 29 88 71 69 114 63 186Z"/><path d="M18 193C56 125 116 102 190 112 132 132 97 161 76 199Z"/><path d="M143 201C155 127 205 81 280 67 235 102 207 146 196 202Z"/><path d="M230 202C244 140 270 107 327 89V202Z"/></g>
      <g fill="none" stroke="#b9f1c8" stroke-width="2" opacity=".42"><path d="M8 169C30 101 68 58 116 37M36 185C72 137 113 118 170 114M155 193C171 136 208 98 264 78M242 196C252 151 278 115 320 98"/></g>
      <g fill="#0b4f56" opacity=".56"><path d="M-10 198C28 152 72 151 108 198Z"/><path d="M202 200C229 157 282 150 331 192V202Z"/></g>
      <g fill="#fff8d0" opacity=".62"><circle cx="205" cy="34" r="3"/><circle cx="225" cy="47" r="2"/><circle cx="187" cy="54" r="2.2"/></g>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs><linearGradient id="ribbon-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eef7ff"/><stop offset="1" stop-color="#f9e4ef"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#ribbon-bg)"/>
      <circle cx="62" cy="58" r="45" fill="#3159a6"/><circle cx="267" cy="151" r="58" fill="#f06c8a" opacity=".9"/>
      <path d="M-28 150C35 52 92 165 148 77S254 70 350 21" fill="none" stroke="#ffbe4f" stroke-width="34" stroke-linecap="round" opacity=".9"/>
      <path d="M-17 190C49 94 97 190 169 112S276 113 344 67" fill="none" stroke="#48b6b2" stroke-width="23" stroke-linecap="round" opacity=".8"/>
      <path d="M13 108C61 59 108 118 154 76S229 53 284 88" fill="none" stroke="#6f58c9" stroke-width="11" stroke-linecap="round" opacity=".62"/>
      <g fill="#fff" opacity=".72"><circle cx="144" cy="35" r="6"/><circle cx="190" cy="156" r="8"/><circle cx="247" cy="35" r="4"/><circle cx="30" cy="166" r="5"/><circle cx="293" cy="109" r="3"/></g>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs>
        <radialGradient id="space-bg" cx=".72" cy=".28" r=".9"><stop stop-color="#4e3b88"/><stop offset=".48" stop-color="#19234f"/><stop offset="1" stop-color="#080d24"/></radialGradient>
        <linearGradient id="planet" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffd79a"/><stop offset=".5" stop-color="#ef886d"/><stop offset="1" stop-color="#934b87"/></linearGradient>
      </defs>
      <rect width="320" height="200" fill="url(#space-bg)"/>
      <circle cx="231" cy="78" r="38" fill="url(#planet)"/><path d="M190 77A41 13-17 1 0 273 77" fill="none" stroke="#ffd69a" stroke-width="7" opacity=".75"/>
      <path d="M201 66Q229 80 262 62M205 88Q232 101 261 88" fill="none" stroke="#b55073" stroke-width="3" opacity=".42"/>
      <g fill="#fff" opacity=".8"><circle cx="28" cy="30" r="1.7"/><circle cx="77" cy="55" r="1"/><circle cx="117" cy="24" r="1.5"/><circle cx="149" cy="81" r="1.2"/><circle cx="48" cy="109" r="1.5"/><circle cx="288" cy="26" r="1"/><circle cx="304" cy="135" r="1.4"/><circle cx="165" cy="137" r="1.1"/></g>
      <circle cx="72" cy="150" r="22" fill="#5dd4ca" opacity=".25"/><circle cx="72" cy="150" r="10" fill="#79e6d8" opacity=".58"/>
      <path d="M-15 202C34 169 70 174 108 202Z" fill="#111a3c"/>
    </svg>`,
  () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs><linearGradient id="spring-bg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#dff5ff"/><stop offset=".56" stop-color="#ffe8ef"/><stop offset="1" stop-color="#d9f6df"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#spring-bg)"/><circle cx="263" cy="43" r="25" fill="#fff6bf" opacity=".88"/>
      <path d="M0 142Q60 103 120 135T232 129T320 126V200H0Z" fill="#9fd9b5"/><path d="M0 165Q79 137 156 165T320 157V200H0Z" fill="#61b594"/>
      <g fill="none" stroke="#684c49" stroke-width="7" stroke-linecap="round"><path d="M-8 126C51 104 92 82 145 43"/><path d="M79 92C110 104 143 105 177 92"/><path d="M116 68C109 49 99 38 82 29"/></g>
      <g fill="#ff9eb8"><circle cx="132" cy="51" r="17"/><circle cx="153" cy="37" r="19"/><circle cx="176" cy="45" r="15"/><circle cx="91" cy="92" r="14"/><circle cx="171" cy="93" r="16"/><circle cx="82" cy="30" r="15"/><circle cx="111" cy="73" r="12"/></g>
      <g fill="#fff5f8" opacity=".84"><circle cx="137" cy="46" r="6"/><circle cx="158" cy="33" r="7"/><circle cx="172" cy="89" r="6"/><circle cx="86" cy="27" r="5"/><circle cx="95" cy="89" r="4"/></g>
      <g fill="#f7d36f" opacity=".8"><circle cx="44" cy="145" r="4"/><circle cx="219" cy="147" r="5"/><circle cx="286" cy="151" r="4"/><circle cx="185" cy="170" r="3"/></g>
    </svg>`,
];

export class BackgroundPool {
  private readonly procedural = new Map<number, Promise<Buffer>>();

  private constructor(
    private readonly photos: readonly Buffer[],
    readonly width: number,
    readonly height: number,
  ) {}

  static async create(options: {
    assetsDir: string;
    width: number;
    height: number;
  }): Promise<BackgroundPool> {
    let photos: Buffer[] = [];
    if (options.assetsDir.trim()) {
      try {
        const names = (await readdir(options.assetsDir, { withFileTypes: true }))
          .filter((entry) => entry.isFile() && /\.(jpe?g|png|webp)$/i.test(entry.name))
          .map((entry) => entry.name)
          .sort();
        photos = await Promise.all(
          names.map(async (name) => {
            const input = await readFile(path.join(options.assetsDir, name));
            return sharp(input)
              .resize(options.width, options.height, { fit: "cover", position: "centre" })
              .removeAlpha()
              .png()
              .toBuffer();
          }),
        );
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }
    }
    return new BackgroundPool(photos, options.width, options.height);
  }

  get usingCustomAssets(): boolean {
    return this.photos.length > 0;
  }

  async next(random: RandomSource): Promise<Buffer> {
    if (this.photos.length > 0) {
      return this.photos[random.int(0, this.photos.length)]!;
    }
    const theme = random.int(0, PROCEDURAL_THEMES.length);
    let cached = this.procedural.get(theme);
    if (!cached) {
      const svg = PROCEDURAL_THEMES[theme]!();
      cached = sharp(Buffer.from(svg)).png().toBuffer();
      this.procedural.set(theme, cached);
    }
    return cached;
  }
}
