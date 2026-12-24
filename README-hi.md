# dsh-tender-matrix

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **7,364** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-tender-matrix); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-tender-matrix` बोली-मूल्यांकन स्कोरिंग मैट्रिक्स की जांच के लिए ऑफ़लाइन, केवल-पठन DeepSeek Harness प्लगइन है। `tender_matrix` टूल द्वारा यह प्रोजेक्ट हेडर, प्रति-आइटम अधिकतम अंक, कुल योग, स्कोरिंग आधार फ़ील्ड, मानदंड अनुक्रम विशिष्टता और टेम्पलेट प्लेसहोल्डर सत्यापित करता है।

![dsh-tender-matrix tool card](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **स्कोरिंग दायरा और कानूनी सीमा सूचना**: यह प्लगइन पीपुल्स रिपब्लिक ऑफ़ चाइना के बोली कानून (2017 संशोधन) का संदर्भ देता है, और सभी नियम `warn`/`info` तक सीमित हैं। कुल अंक पैमाने प्रति निविदा तय होते हैं, इसलिए `TM-003` और `TM-004` डिफ़ॉल्ट रूप से `target: 0` (`skipped`) पर रहते हैं। `TM-002` डिफ़ॉल्ट रूप से `bidderA <= maxScore` जांचता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

2. रिपॉजिटरी रूट से अंतर्निहित नमूना चलाएं:

```bash
node samples/quickstart/run.mjs --check
```

3. `samples/quickstart/input/TM-001-unsafe.json` पर अपेक्षित आउटपुट `issueCount: 1` (`warn: 1`) और `skippedCount: 2` (`TM-003`, `TM-004`) है।

![Quickstart output](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **हेडर और स्कोरिंग आधार सत्यापन (`TM-001`, `TM-005`)**: हेडर में `project` व `method` और प्रत्येक मानदंड में `basis` की पुष्टि करता है।
- **अधिकतम सीमा और योग संगति (`TM-002`, `TM-003`, `TM-004`)**: व्यक्तिगत अंक `maxScore` से अधिक न हों (`bidderA <= maxScore`), और `target` सेट होने पर `maxScore` व बोलीदाता योग की स्वतंत्र पुनर्गणना करता है।
- **अनुक्रम विशिष्टता और प्लेसहोल्डर (`TM-006`, `TM-007`)**: अद्वितीय मानदंड अनुक्रम और `basis` में टेम्पलेट प्लेसहोल्डर जांचता है।

## यह कैसे काम करता है

![dsh-tender-matrix workflow](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. `file` पथ या इनलाइन `material` JSON के साथ YAML नियम फ़ाइल लेता है।
2. सभी 7 नियमों का मूल्यांकन कर स्थान, फ़ील्ड, अंकगणितीय अंतर और नियम संदर्भ दर्ज करता है।
3. संरचित गणना (`issueCount`, `summary`, `skippedCount`) और विस्तृत निष्कर्ष लौटाता है।

## कमांड, टूल और UI

यह प्लगइन DeepSeek Harness में एक केवल-पठन टूल पंजीकृत करता है और कोई CLI उपकमांड या वेब UI नहीं देता:

| टूल | उद्देश्य | मुख्य पैरामीटर |
| :--- | :--- | :--- |
| `tender_matrix` | सीमा/योग संगति और आधार पूर्णता हेतु बोली स्कोरिंग मैट्रिक्स का ऑडिट करता है | `file` या `material` (एक अनिवार्य); वैकल्पिक `rulesFile`, `only` |

## कॉन्फ़िगरेशन

`plugin.config` में `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` और `timeoutMs` (डिफ़ॉल्ट `120000`) द्वारा नियम पथ, फ़िल्टर, स्किप नोट्स और टाइमआउट अनुकूलित करें।

पूर्ण विकल्प मैट्रिक्स और सभी 7 नियमों के लिए [Configuration & Rules Reference](docs/configuration.md) देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **ऑफ़लाइन और केवल-पठन**: `network: false`, `writes: []`, `external: []`। सभी जांच स्थानीय रूप से मेमोरी में चलती हैं।
- **कोई अंतर्निहित स्कोर पैमाना नहीं**: निविदा का कुल पैमाना कॉन्फ़िगर होने तक `TM-003` और `TM-004` `target: 0` (`skipped`) पर रहते हैं।
- **एकल-बोलीदाता डिफ़ॉल्ट कॉलम**: `TM-002` `bidderA` जांचता है; अन्य कॉलमों (`bidderB`, `bidderC`) के लिए नियम जोड़ें या `leftField` बदलें।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **पैकेज मैनेजर**: `pnpm@11.7.0`

## एक्सटेंशन और उन्नत उपयोग

- **प्रोजेक्ट कुल अंक कॉन्फ़िगर करें**: `rules/tender-matrix.yaml` कॉपी करें, `TM-003` व `TM-004` में `target` सेट करें (जैसे `100`) और `rulesFile` में पास करें।
- **एकाधिक बोलीदाता कॉलम ऑडिट करें**: `TM-002` को डुप्लीकेट कर `leftField` में `bidderB`, `bidderC` सेट करें।

## अक्सर पूछे जाने वाले प्रश्न

**नमूना रन `skippedCount: 2` क्यों दिखाता है?**  
`TM-003` और `TM-004` दोनों डिफ़ॉल्ट रूप से `target: 0` पर हैं, इसलिए निविदा का कुल पैमाना सेट होने तक स्पष्ट रूप से छोड़ दिए जाते हैं।

**`TM-004` स्व-घोषित कुल कॉलम को अनदेखा क्यों करता है?**  
पंक्ति-दर-पंक्ति स्वतंत्र योग से स्प्रेडशीट फ़ॉर्मूला त्रुटियां अंकगणितीय अंतर नहीं छिपा पातीं।

## पारिस्थितिकी तंत्र और अंतर-संचालन

`dsh-tender-matrix` PerryLink परिवार का हिस्सा है और `dsh-tender-extract`, `dsh-bid-qual-check` व `dsh-protest-deadline` के साथ काम करता है। [Plugin Family Catalog](docs/family.md) में 99 प्लगइनों की सूची देखें।

## विकास और लाइसेंस

संपूर्ण स्थानीय सत्यापन सुइट चलाएं:

```bash
pnpm run check
```

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
