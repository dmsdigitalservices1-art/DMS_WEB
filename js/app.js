(function () {
  'use strict';

  const { isConfigured, isValidGoogleDriveOrDocsUrl, escapeHtml, formatDate, apiGet } = window.DMSUtils;

  const FEATURED_MATERIALS = [
    {
      id: '12th-chemistry-tamil-important-questions',
      title: '12th Chemistry Important Questions — Tamil Medium',
      description: 'Important questions for Class 12 Chemistry in Tamil medium. Free PDF — download and start your revision.',
      class: '12th',
      subject: 'Chemistry',
      type: 'Important Questions PDF',
      driveLink: 'https://drive.google.com/file/d/1vna3kdZvw7Oocj14i6NB4M5eatKieE8_/view?usp=drivesdk',
      date: '2026-12-18T00:00:00.000Z',
    },
  ];

  function withFeaturedMaterials(materials) {
    const links = new Set(materials.map(function (item) { return item.driveLink; }));
    return FEATURED_MATERIALS.filter(function (item) { return !links.has(item.driveLink); }).concat(materials);
  }

  // Leo flow: Website View -> Blogger material page -> Download (Drive direct).
  // Fill bloggerUrl per Drive file ID after each Blogger page is published.
  // Empty = safe fallback to Blogger search for that exact title (never broken).
  const BLOGGER_MATERIAL_LINKS = {
    '1gmP7YJDX8bLqn8wqifJgAC0miP3D7Val': 'https://dmsdigitalacademy.blogspot.com/2026/12/maths-half-yearly-2026-free-pdf-dms.html',
    '11FRsthOEpuk0IdT_1WFSL_Xy7OAV4esj': 'https://dmsdigitalacademy.blogspot.com/2026/12/physics-study-material-tamil-medium.html',
    '1zyZCU7gs6mIz2-PcJphBnMG41E9qotUh': 'https://dmsdigitalacademy.blogspot.com/2026/12/physics-study-material-english-medium.html',
    '1-EamQKqSNgkg8CYO8mpRGOSNTA3RVW11': 'https://dmsdigitalacademy.blogspot.com/2026/12/computer-science-study-material-english.html',
    '1yya974r7FufScGlkQjPPpwlyfR26z5pM': 'https://dmsdigitalacademy.blogspot.com/2026/12/computer-science-study-material-tamil.html',
    '1lDLwP1O531jQSQfQ36y2MGAfMZwJCPmc': 'https://dmsdigitalacademy.blogspot.com/2026/12/english-study-material-3-free-pdf-dms.html',
    '1Jw-XtdYWcT-VkDi5NnB75XAdr1Jd9b5i': 'https://dmsdigitalacademy.blogspot.com/2026/12/english-grammar-study-material-free-pdf.html',
    '1t91_iVhLOEymf8_IE-ts8MFphXUM-SjM': 'https://dmsdigitalacademy.blogspot.com/2026/12/tamil-study-material-free-pdf-dms.html',
    '1vna3kdZvw7Oocj14i6NB4M5eatKieE8_': 'https://dmsdigitalacademy.blogspot.com/2026/12/chemistry-study-material-tamil-medium.html',
    '1mFoG20HP2_9obFTl1C4PXxnHj5akzRh6': 'https://dmsdigitalacademy.blogspot.com/2026/12/biology-study-material-tamil-medium.html',
    '1mCLIa-FQ5-UGv8ajylobZIIH9H3QGAWV': 'https://dmsdigitalacademy.blogspot.com/2026/12/physics-study-material-tamil-medium_19.html',
    '1CpDUp7sDHsF71evIBEgp4iRbDy13FIkG': 'https://dmsdigitalacademy.blogspot.com/2026/12/physics-study-material-english-medium_19.html',
    '1srOFm2nzE_lEoz5SKVowSpW3OiUkR-OS': 'https://dmsdigitalacademy.blogspot.com/2026/12/maths-study-material-free-pdf-dms.html',
    '1NjG7Imlc4EESP30lCsr6H7J3Xrc6Jczn': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-general-tamil-model-question-paper.html',
    '1MT6SxCtfuBlEdjj8ye6jdnAvND9nI4XO': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-general-tamil-model-question-paper_01312519209.html',
    '1AGxFgCj7gV8YlwDr9n_RB6eDktV12cZQ': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-general-tamil-model-question-paper_075644057.html',
    '1Bml3-uDVN2yahD3fpqtjQz10pVP8eBHg': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-english-model-question-paper-1.html',
    '1gVzfHdSScGVOf1HPn7oJUxnIf15a1cSv': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-english-model-question-paper-2.html',
    '1i7LWPoGEiV27eNHCJ4cx0a7SGfmoaA0-': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-english-model-question-paper-3.html',
    '1uV9XfjdJHp0nwvsYpOw-e2y2pOKjf2gF': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-mathematics-model-question-paper-1.html',
    '17GbkzFoTh9lWm_4T3L9MgL4wn-PduInL': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-mathematics-model-question-paper-2.html',
    '1e2TSertutvIg7B3vrTPdIDxFm5yqP3sI': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-mathematics-model-question-paper-3.html',
    '1u5g_0THXiTagb2datNnlL2xPZgsXtGMz': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-mathematics-model-question-paper-1_062309406.html',
    '10EOh5NdMyTVHpNg1wB3nt5-DB3KUoUrO': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-mathematics-model-question-paper-2_01814718538.html',
    '1LhOQW-nlpfVJGy5e7x7LAmTlT_I0l7u9': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-mathematics-model-question-paper-3_0721350577.html',
    '11GJFd86k-HaA1GlMXwlB2w8wdGBq4cPj': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-physics-model-question-paper-1.html',
    '1_dthfwsWVDX2F000p_jZd6sVLwN6UxYK': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-physics-model-question-paper-2.html',
    '1J7h09RfvVTcfrQIAKiXMFx_Hq_QoHKgJ': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-physics-model-question-paper-3.html',
    '1T0PWywBAi6IzHhdNMLA9jpgKZJXcpakj': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-physics-model-question-paper-1_0940632246.html',
    '1chY4TQiFdPUePSU8B1zNfriFfVpWE_tX': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-physics-model-question-paper-2_01111046739.html',
    '1dxxwWN2CnRT2jqUbq87FZYbiViQLZZO7': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-physics-model-question-paper-3_0581114335.html',
    '18MaJZC-mYlSHBaN0R8OQyctpMNJ2sCTH': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-chemistry-model-question-paper-1.html',
    '13OaxIesJ2sNf26_ok1b0x3SvgykKYmHX': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-chemistry-model-question-paper-2.html',
    '1HO1SzeYiU8Ua9T6AO6lfr_PS_M7qNc80': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-chemistry-model-question-paper-3.html',
    '1BKkFpeF_fTt4d0JAY3nqk0lgPf9Bj_kU': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-chemistry-model-question-paper-1_02142651372.html',
    '1AUd4jH4IM4bAXUy3KJlktJWmfKNv2wWd': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-chemistry-model-question-paper-2_0659569453.html',
    '1L6EurzS7QPSn3YAmJDyc3fLDaxCoQkGP': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-chemistry-model-question-paper-3_0613022942.html',
    '1MCHJ3SphTf2RxNweKGwY42mrlBngbCbI': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-biology-model-question-paper-1.html',
    '192obhefLS0q1LsV-35j_Ef2G1MPZcVug': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-biology-model-question-paper-2.html',
    '1R8IuWcp-WoUI7fSnfAstL8Jj7KnipZ5h': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-biology-model-question-paper-3.html',
    '14jqXZlFYcpNITI9W5Zui7F-R0EnRi4aw': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-biology-model-question-paper-1_0858372209.html',
    '14PLa1hxzv7zYjawj2fANZ1lIrOP0gh3L': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-biology-model-question-paper-2_0764585206.html',
    '17y3VlW4_UNjtweRIv4qngp0qI7-GjSgU': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-biology-model-question-paper-3_01346552393.html',
    '1Z2LoG4y9FNqv0NJkssv1yJoGjOLnkKtl': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-botany-model-question-paper-1.html',
    '12mki2sQ0gMl1X2jBe17FDYxwQF3MSvx7': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-botany-model-question-paper-2.html',
    '1O13EgbzL9C21cuXhMJ4f1YwVF8oSH0qL': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-botany-model-question-paper-3.html',
    '1Y8AznbQXNNVhtuGnfg9wQRw9KhptR-bq': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-botany-model-question-paper-1_01779119888.html',
    '1KpQLdWKLKrcAeESq2FJQvHV7JjLb7ckp': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-botany-model-question-paper-2_0799111502.html',
    '1XL23BA3WyYVhZrb37tuPOzw7iU2bu6_f': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-botany-model-question-paper-3_0819917473.html',
    '1YGrKXLM7Qdd1ElnGNn1w1c__I9_dJw17': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-zoology-model-question-paper-1.html',
    '1RMMzAMYo7yy8hFW9Cwu52Bx6xSYONLoU': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-zoology-model-question-paper-2.html',
    '1tRgFXsBNrnfB_JONho5CLGThm50JwKP6': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-zoology-model-question-paper-3.html',
    '1KXJeFhMxv8TrpLszEWYFRLXsEeZYq2_S': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-zoology-model-question-paper-1_01311340958.html',
    '1mLW7Ms4e76szfGhfoYp4yEJ8vcWMo5PJ': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-zoology-model-question-paper-2_01412681908.html',
    '1KGzm5h7q7UlG_K_hZu7p_uGFFmgxHEaz': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-zoology-model-question-paper-3_01193129324.html',
    '1fF254UD87xmdt4HsxXSfUGYD5wActVQu': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-history-model-question-paper-1.html',
    '1eqDk8nTD1-RPSHM5EQXJcjlMzpTwlf3i': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-history-model-question-paper-2.html',
    '1YZ8WL7iKOpbXuUukSfgPkGtPyYNBotMj': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-history-model-question-paper-3.html',
    '1X6VMQcCMjpDgNIQujTlUWWPHJY-khvpl': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-history-model-question-paper-1_02066623830.html',
    '1QAkxJYswNDFFVrZpcr0E48HW14Y6EB-C': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-history-model-question-paper-2_01256907883.html',
    '1HK6JDWOQHiSeJwDcdyl7E60RPxHqakKE': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-history-model-question-paper-3_01271251068.html',
    '1tmk4rpgNryEu_3d_GI9bxcKBTI5In3Qq': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-commerce-model-question-paper-1.html',
    '16728lEGFp3JSm6SZZa-Rk_Hbjchfi5UN': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-commerce-model-question-paper-2.html',
    '1Ag9fQPlV4HHPrTwl56SRMZJyl-VKSliK': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-commerce-model-question-paper-3.html',
    '1S6ICdmRYZ2L5-Ijpp3fu3u-n_TZxDg_7': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-commerce-model-question-paper-1_0164035882.html',
    '1B9KrJWJPXlJD22bj-BMx-D58pFZ9Seyz': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-commerce-model-question-paper-2_0767044016.html',
    '1d-O4qhbgdsjq8R14Ec3sOWAEOs6AeeiT': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-commerce-model-question-paper-3_0918667682.html',
    '1PUTZ3x5VriJsOjtlV-J8qtyAtvshxZJg': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-model-question-paper-1.html',
    '1kksxRwqCa6VIV0PZ01S9RK8sT3ak135k': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-model-question-paper-2.html',
    '1d-ZBBoOljSd_hmL68KEg8YM5xiGDrgVx': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-model-question-paper-3.html',
    '1E-z4U6LefT0ww3sjX-lA2FqvzaGhSIKE': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-model-question-paper-1_044679595.html',
    '1vADZqOIgREik5kHBT-VHCReQ004Q7o3d': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-model-question-paper-2_0388972284.html',
    '1QY4qHi2EYa1QAtlca98W7TAvjf3M0rO4': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-model-question-paper-3_0395743872.html',
    '1PmRwg7-iL45qXZe0QrEJsw6c91-cvies': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-microbiology-model-question-paper.html',
    '1B-GXXvlAVZjwpdtR9EDTiztCwowu5eyz': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-microbiology-model-question-paper_0163558837.html',
    '1zkf_27TKURpGZQM2bOe7-z_36ObVHuwS': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-microbiology-model-question-paper_016013712.html',
    '1KDOR8KKnAWmuygzHfblqbcg5P67yWqiH': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-microbiology-model-question-paper_01796516447.html',
    '1ja6oxiMBbr3HfrO1FvvpSFWUnkm47LtG': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-microbiology-model-question-paper_01697671013.html',
    '1Zv_Tl98lchgXBip_5BlGyWINNmH0kVg2': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-microbiology-model-question-paper_0554141282.html',
    '1jZ5p_aBMjpGKk9wEUsIwxSNjayuOI5Z-': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-bio-chemistry-model-question-paper.html',
    '1LiFXlPkGUSJvU_aDZfy61Ns6eRZQuzLZ': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-bio-chemistry-model-question-paper_01692836053.html',
    '1gA262T5c2g451dQplx8pkU7kvYJ-d9z5': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-bio-chemistry-model-question-paper_01937579924.html',
    '1_AXLOqNB0zV0FnW6M6gN4G_6z9Icr9X4': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-bio-chemistry-model-question-paper_0580226573.html',
    '1tB-J0T1GaWS0JFWp5p3ynkPy89nzhQtX': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-bio-chemistry-model-question-paper_01501771874.html',
    '1N-l3zLoZJ5AWgTbrmwFdTcj9AShcBg9b': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-bio-chemistry-model-question-paper_0193922770.html',
    '17b9rpYfXOJqO53fYCqOAjyoUHbJcVqPR': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-general-model-question.html',
    '1jbQH0BI3grxb8sWfVpbqtj0L-wbdYdB2': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-general-model-question_01036822828.html',
    '1jPW3eOvRTHOT794yHbXVMBlJkLE83lW2': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-general-model-question_01599736341.html',
    '1yGZRhW4MrsBrX47LxPboC6gRYWDdOPe3': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-general-model-question_01336985542.html',
    '1oK3C7RtEpgu6BlChYZrlpFdHJXIHkOT4': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-general-model-question_01721962235.html',
    '13F7cZPyJ-W8Pj7GqBEvW_7dOILoBptVu': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-general-model-question_0105594085.html',
    '1sbB7L3XiMgbvhewxqdITJFOLeqq4_p1Z': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nutrition-dietetics-model-question.html',
    '11O7gVWxdKYYxEOPDY58iSofGYL2PvjY8': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nutrition-dietetics-model-question_01379569081.html',
    '1ge2PjNd2JyRnV39qULQ06JvtPufX0r1h': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nutrition-dietetics-model-question_01440288584.html',
    '1SjUuLZiKNH42P_4uxcW-sUZ-GHY28u3a': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nutrition-dietetics-model-question_0551147612.html',
    '1Zrb-d0HOMDyPtDyKOUP881UQ2nYgPreJ': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nutrition-dietetics-model-question_0260773710.html',
    '1WCXZ77oeSqnu_dXQDMCwdOAnIljQZ1Jf': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nutrition-dietetics-model-question_0721398585.html',
    '1Np64L4qXG5v7jY46py3qxR-3zlrgA4Fh': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-home-science-model-question-paper.html',
    '1sWgDVOCG3n7LAVfx39KejsriHY9k01bU': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-home-science-model-question-paper_0537658063.html',
    '1B8C2eDuiY231xbCUUYbhMT-GMqRhvt9e': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-home-science-model-question-paper_088581162.html',
    '1A4VwAmv3uaEL6qZzWiQteDkGhZTL8Fma': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-home-science-model-question-paper_02059167687.html',
    '1v5xc06OusYLg0vVEBB-yhrzCi5WMnCoy': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-home-science-model-question-paper_0952033434.html',
    '1qRiN0YnWHO5ntqkDsnGPrvIz693YOtN4': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-home-science-model-question-paper_0336079233.html',
    '16Rk7mrHfrqVBym0-3GQwJcvF1jsJdY4n': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-business-mathematics-model.html',
    '12EAXu0Xzn2ZF5v-5IDsHczgCHgz7Yg-V': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-business-mathematics-model_01818848173.html',
    '1AmsNSMiJE2N_RJLpNcru3TxOYcgb9eAr': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-business-mathematics-model_01613504431.html',
    '1jE4hS-8oIXoYhPw-kCRIJ6wgK9pgMclm': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-business-mathematics-model_01072181607.html',
    '1RiK9VLRalHJSr_lB25OnTx_HGLSq2xab': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-business-mathematics-model_0572405218.html',
    '1t2ZfrwU69Qn0lB9-ZZj_8q-XyUdZneYk': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-business-mathematics-model_02022562765.html',
    '1JclSHSQ2beNzBopXiPCLZCrF5kH-zM39': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-geography-model-question-paper-1.html',
    '1slVfaDg2OCGMCs7aCzYpDCIrnyTfYe7C': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-geography-model-question-paper-2.html',
    '1T2LIhW8n1S7-ZpNPNJhEUNUoLYqH60Ss': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-geography-model-question-paper-3.html',
    '1R_blT8sZlxGMj0fckoJs08JgfstNMifs': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-geography-model-question-paper-1_0159699732.html',
    '1sCtFf5W2SViqUblBruOPyqWIA02ehJo9': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-geography-model-question-paper-2_01606683374.html',
    '1vr39_9j1MwSOUTpjlWQIrLraCIF9vQvm': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-geography-model-question-paper-3_01298956771.html',
    '1j5ZEiSCrIVqwHUtcz0dWnNkHaawPbTKI': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-statistics-model-question-paper-1.html',
    '1aZY_F0bluNk2GZRy7mrDOLBWGbNLI-Uv': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-statistics-model-question-paper-2.html',
    '1DYfEzIGPVWgg5ECJSxK7Gc8yD_JofJT0': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-statistics-model-question-paper-3.html',
    '1HdbMqo0WlIq7X-A8s-FG2Gc4BROjEJqi': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-statistics-model-question-paper-1_01807785168.html',
    '1btTV0UyNki7EvaIuOPvAuHCdZETtD7H8': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-statistics-model-question-paper-2_0365887940.html',
    '1GTUughUEh5l3fvlyhoKrKRPE4X_-iKgQ': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-statistics-model-question-paper-3_0771124936.html',
    '1XJvE6jkSzRQ4BjR8HHjCMB023XJY1Lkx': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-political-science-model-question.html',
    '1p4FW0v-5_yb16UUbaJR_PtcXnb3PxcnQ': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-political-science-model-question_01499907886.html',
    '1_lsa7mXzh_o7UfxNC4bLzNFQTqZcwf9K': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-political-science-model-question_0915252580.html',
    '1UjHqWUY4zjooz0qZyuNe7vIfIw8jKjRj': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-political-science-model-question_0461643991.html',
    '1bMY2DfASS0-ULJRgV_SGstTFVM9Ufqqs': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-political-science-model-question_01316931028.html',
    '1UCV4Pt0Dsgolvy4owUdmhDc52oM9nNPh': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-political-science-model-question_0862171165.html',
    '1m0jprmkStPEkRkC_2oLVzlBtgXyHU5eE': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-ethics-model-question-paper-1.html',
    '1UV49yqpljPRTvuzCm5oFLWrsweM2QnKA': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-ethics-model-question-paper-2.html',
    '12wElWDgie3T8__eR3p4UZAyQiUwPivPz': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-ethics-model-question-paper-3.html',
    '1w6dyc_IXylAyaXwlZonOjO5x6aKZ9KZG': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-computer-science-model-question.html',
    '14vpAQ5MeMRaYaTK0DqIWSUzlgE2jWH5f': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-computer-science-model-question_0909473601.html',
    '1mRe_EHBICORknp4iridFlHDwvdCQC3Wm': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-computer-science-model-question_036075049.html',
    '17uWozXU8iFB75BHyGFx3iqkYuojRQDDc': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-computer-science-model-question_0744675777.html',
    '10xZNX-tAf6TAWIJz5nR9tuB4XUtFJnHd': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-computer-science-model-question_01688842200.html',
    '1N1V52w2ktpOvD2jcFPpGstderpczeliV': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-computer-science-model-question_079976470.html',
    '1bGVJHfEi6oYTJo2rpTly-TlOngRYPLFr': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-communicative-english-model.html',
    '16Zx9yBSTwRPzDjYn96a2zD8MDJdhVhoy': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-communicative-english-model_01931611094.html',
    '1DGo0966_D6EtPR_ZTemFzjoz3p_7hu5S': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-communicative-english-model_0633553451.html',
    '1rTggoPfPODWrkYoK6qENa5zrwqDeBwC-': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-advanced-tamil-model-question.html',
    '1brezFJeu-xRh--Y4xfHuARdOI_bYtE1a': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-advanced-tamil-model-question_01217139614.html',
    '1ntf9hc945mYOtNZljDy6Ajqgc5gwmnDw': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-advanced-tamil-model-question_01345015569.html',
    '1Lw3HwO3nuvSkNfDfIGSowiTHfWi7iRhn': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-economics-model-question-paper-1.html',
    '1oykJ36AbjLFMImO2d-LVvZFfdVQwS58p': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-economics-model-question-paper-2.html',
    '11YnvQ0N7XUXwj_hrHl9IPQOmInr6td5F': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-economics-model-question-paper-3.html',
    '1k_1bLK51KiGNZm4U3NhI3ebtBvSuTmdR': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-economics-model-question-paper-1_01627027868.html',
    '1J69WW3kXqN3lAmSBbldr25UDjAyQRpiR': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-economics-model-question-paper-2_01200999157.html',
    '1uhNclSwmst59g0QttjZlIW6Q4ccjcNGF': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-economics-model-question-paper-3_0721111426.html',
    '1Y8XQKhPedxcHT1cSiH6LO81pQcUAUjyf': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-arabic-model-question-paper-1-free.html',
    '1s5d_YBFYyXZeI6SgnME0WuAVNKcqm-_V': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-arabic-model-question-paper-2-free.html',
    '1E9VoGRjwXU5_I2qETUqSuyw3tOc_wdge': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-arabic-model-question-paper-3-free.html',
    '19ZQB-at32PdTETdPhC5f2-sobUw2mmkN': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-french-model-question-paper-1-free.html',
    '1zDy6vJqte1pF_qrGU7ZRUliab2SbdCWY': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-french-model-question-paper-2-free.html',
    '1YmimiR3-qGzwrD2Q5H-ES59HDGD7hLJB': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-french-model-question-paper-3-free.html',
    '1-7YRJNKBpTmA1X68xYYG1X0QxqjQpwnY': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-german-model-question-paper-1-free.html',
    '1ym-eA9vpWMXES3fVrWREA4IezcAKPrhG': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-german-model-question-paper-2-free.html',
    '1rSs3jYgVb75oqjFarvnF8Zi070zavYoQ': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-german-model-question-paper-3-free.html',
    '1a8BxUMDqCRrN_qGTJUqn7geVBt8LXRET': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-hindi-model-question-paper-1-free.html',
    '1VGXFsW1vURpe-7A7iRzwBii3mv891-eg': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-hindi-model-question-paper-2-free.html',
    '1zcJbsHMZ3nTVrmK8SCS3BS4LjQtvALoa': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-hindi-model-question-paper-3-free.html',
    '1du5cWgIVT4J4vcA5rwcb45JRvYvrbhvQ': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-malayalam-model-question-paper-1.html',
    '1yc9QqMG4V_11xIUPyU5zWHyzGf2Jv8e1': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-malayalam-model-question-paper-2.html',
    '1aPSxpL2uqlLYM-bgYFPWEA8WXh5_kICa': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-malayalam-model-question-paper-3.html',
    '166vQ3NxKBP_pPVAB3ertjKe_0g9X-dpc': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-sanskrit-model-question-paper-1.html',
    '1TryPy1Zlfrs9n48L_qpV7UTdFSP7-_Nc': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-sanskrit-model-question-paper-2.html',
    '11iUas8WaLgybEAraj66HZ-y6eYu3M5Xa': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-sanskrit-model-question-paper-3.html',
    '1DRKYBfyvT7Zocz8iHOZmJLygC0AC-Pxx': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-urdu-model-question-paper-1-free.html',
    '1Yx15OBzDasmHilbT6ezVCcH3UXIMZuri': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-urdu-model-question-paper-2-free.html',
    '1HYvfBp6mxppKR8MoLjlrp0oVZt9UnuKc': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-urdu-model-question-paper-3-free.html',
    '1fb_czMBoJ__ZmdD1IhjdY9ESw9hR_tZn': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-kannada-model-question-paper-1.html',
    '1dXGvu79gcZ-Se-W3V78SmzpiVNRhK3ae': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-kannada-model-question-paper-2.html',
    '1zPFRK8DrLakXZUIYZLmul0m19nX2WGoo': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-kannada-model-question-paper-3.html',
    '1EVBjF6OXXVWvcscFeZko6pWBtJWdql1l': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-telugu-model-question-paper-1-free.html',
    '1m_OLGvEKofCGY7HbPXCISZud2ulY_W4R': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-telugu-model-question-paper-2-free.html',
    '1-eZeMq2QZhWMGIqz9GOp1Y-fp6ZpSxHm': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-telugu-model-question-paper-3-free.html',
    '1AQ5DrtkPbmGK1En3dWqgjByh6LYCGaVO': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-general-machinist-model-question.html',
    '1Gr_6bhLcUXfV8zvIAK00Kf9RNMVHyfAs': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-general-machinist-model-question_01640404174.html',
    '1pGP4XZM6hE529dls-_N9qRUuJ8mV5oBN': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-general-machinist-model-question_01544822199.html',
    '1i2D95XJzYEnmMokNMR5fxDS4lfBzyNjm': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-general-machinist-model-question_0585714820.html',
    '1YyV-bzGGHUNP2q-Ixp3JUumGyUziwUkX': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-general-machinist-model-question_0660030717.html',
    '1PM4T-sXQpfaXDEZaAmeDnYL7NClyJFd3': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-general-machinist-model-question_02099980431.html',
    '1WdFshu_w6eHUCVAtehDCmqdEz2c9zbow': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electrical-machines-appliances.html',
    '1BgmSk54oOErv51q6FBwhC78oV0nbrjMS': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electrical-machines-appliances_01959414207.html',
    '1dhlE3adnYVEGbCafs2g7xGDPE5g8lIGX': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electrical-machines-appliances_0400143319.html',
    '1myxsBEaCyhOj441ID5u95SeyVyWR6fje': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electrical-machines-appliances_01084918071.html',
    '1JcIpolaXsryDfQnMlj_q12TzUA5JBqm9': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electrical-machines-appliances_01252867404.html',
    '1zJnv0xRtNbPxFuswzbL1guTxeBUB8RA2': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electrical-machines-appliances_0482856949.html',
    '1mMGzxhd1UVLYxSpfIZY63aZ40G8b_ATm': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electronic-equipments-model.html',
    '1slBHob9XMZmeZkGl5TC347rUGqWL4Rnt': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electronic-equipments-model_01441793072.html',
    '1-satNeFFe_sPHlsekBYIJC7fJffJeBOB': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electronic-equipments-model_01866713986.html',
    '1-vuoZVxEIgp06lsFMQ8rMw1niZuJOQCO': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electronic-equipments-model_01853520362.html',
    '1vQiFhKjCxgC4LhN7EVqrPdxZIHEKX3pF': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electronic-equipments-model_0277582125.html',
    '1PF8SY74VrsLpFBkADpSKHsfYckSpucX_': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-electronic-equipments-model_01878053405.html',
    '1vc6GeprCiFHoYScg9TPQU9TqyplsQGqG': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-draughtsman-civil-model-question.html',
    '10MxVLzlzjqtt0bucJfsMAMvaDXVtUNvx': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-draughtsman-civil-model-question_01318581165.html',
    '1vuJ_8nqFCB272XbZKdW9tutOGnYdqXcD': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-draughtsman-civil-model-question_01674947391.html',
    '1TJTcZnbHAaKBKlUwEFqRfZF5mAdcD6BN': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-draughtsman-civil-model-question_0725060456.html',
    '1HjztOMk2p55SdbtpfYb7KDUAgFhUhr_o': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-draughtsman-civil-model-question_0310826423.html',
    '11IGA_DfnS7JB1CjJfVxVNOMYwEJKuDl8': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-draughtsman-civil-model-question_01546578672.html',
    '1hlNi47OyPkBxf6Ms9LQvFpfGhFrkgBcW': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-auto-mechanic-model-question-paper.html',
    '1uyehd03DfCLw64UOQaCjbuI81iRJVjO1': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-auto-mechanic-model-question-paper_0969328777.html',
    '1sPz78rXk7gwwkMB0LV0q7Y8CqAI9GqNI': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-auto-mechanic-model-question-paper_0121757327.html',
    '1ga2fzbn0mMLCT6y8FuJ0zJou3vTJhUIn': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-auto-mechanic-model-question-paper_01636566556.html',
    '1kTuv4yFIsKmh788U8kLqeXdEwFgP9FAD': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-auto-mechanic-model-question-paper_01495671351.html',
    '15EVubWzgYi3lZa81XDZdU5I_99VxpF3P': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-auto-mechanic-model-question-paper_0227658342.html',
    '1MTGNaNUf-ABJtHzIarY6ug8a9eZPViGP': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-vocational-model-question.html',
    '1NDat2VtPBJg-vLwhefKC0gzRBLswTXK-': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-vocational-model-question_0867721248.html',
    '1H6f6M0ENkgxCCPw5qauEHGcCa3MOohEe': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-vocational-model-question_01817360804.html',
    '16s-hKhggAfYkLLErhgZpvPpVvbfilbar': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-vocational-model-question_0638092255.html',
    '16hczlh0Dnfh42WJelqDtJH78TtS89RNM': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-vocational-model-question_01185722106.html',
    '1-fIHDAGt5aQsgh0cKJmhHX4ITvL5tQId': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-nursing-vocational-model-question_01421849372.html',
    '1Gu-DITT_r_BEKxB-td8FjmLcms4Dq5KU': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-textile-dress-designing-model.html',
    '1o1WSUdCgJrH11De-DBS9LpVgLegRhl3d': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-textile-dress-designing-model_01231972088.html',
    '1eejl48Ycs-4pA1vQBQJkgXc-7UgAh_g1': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-textile-dress-designing-model_0639855421.html',
    '1aTdXjzFREcFSWPV-3xDw3z-6jdpt86Mt': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-textile-dress-designing-model_01428851834.html',
    '1_XMXCByEVVNhlI_XWi-c096Z4TDbgjBz': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-textile-dress-designing-model_0101611023.html',
    '1qyvQsXiSuXGn2RAmKWZPMmFO2WHTWZ49': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-textile-dress-designing-model_01066263465.html',
    '1mYgv6223ouX48zqgyMmnn4esfA0ABY0u': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-food-management-child-care-model.html',
    '1batSgMZ0ahhJwg9QDXQvYa3fpYRuNQnW': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-food-management-child-care-model_01151466590.html',
    '1L4rMYXqfLvseWs0AmpIYnRrTrBlzaOS7': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-food-management-child-care-model_01056769287.html',
    '1kb4S9Jlqem3EScST-hmNX2J2i0o_Y78m': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-office-management-model-question.html',
    '1Tjct40E3-otRF4JTMgR28TgFgaKMA4CI': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-office-management-model-question_01129627440.html',
    '1X65I40V1cLQjNG4HlH4szSiZr1d3Turh': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-office-management-model-question_01575807762.html',
    '1JiL7i-mc7ut2x0qruPGBHe8iL-IGLdy0': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-office-management-model-question_0193150416.html',
    '1zkx3EpU8b9VH_Weg7acoNbwau_lNNbCD': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-office-management-model-question_0300555601.html',
    '1g9lxSY9RFuZIx7RJ8dKwrt8DlMwDAoNc': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-office-management-model-question_0222275675.html',
    '1qVzb_dEqC4aFRdiV0O6a1rUoYwoQ6ASo': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-auditing-model.html',
    '1bWG-SI5lyBxf4-7sCToAfadsJ5Fa6JDm': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-auditing-model_0113506516.html',
    '1OwwuN8m7r28cxlw5tPjshPSJmZpp27fx': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-auditing-model_01716373994.html',
    '1haPiYsp-tH7SGW_1Vsw_nXAjBPEcb-YQ': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-auditing-model_0919626152.html',
    '1IoMjc-5Blqx6lVfA0j4luLm1F3YCtv2Y': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-auditing-model_0659148398.html',
    '1OjuidrsE82nHTAQ2CgOL4UcsJv8fKdPp': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-accountancy-auditing-model_01319894112.html',
    '1y0GYV9IoZc3xdNplX2KgyclmbiLLdKrh': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-agricultural-science-model.html',
    '1qX0m896bWbz2DpQiaxpMYT84J5uwdiwP': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-agricultural-science-model_01525617689.html',
    '1FERsvFcj97FUmfCnNzUCrx_8AsH501as': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-agricultural-science-model_02138760242.html',
    '1MUDgwHPFKHFYShnUgu31lBdibGSpRx2B': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-textile-technology-model-question.html',
    '1v5SepVzMG9u1gJK-m6Uh8HaYrgi-EI3M': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-textile-technology-model-question_01699566346.html',
    '1aFXYObScqqIHfhk4koFh2q9m-CdWR2OU': 'https://dmsdigitalacademy.blogspot.com/2026/12/12th-textile-technology-model-question_02009759543.html'
  };
  function bloggerViewUrl(item) {
    const m = String(item.driveLink || '').match(/\/file\/d\/([^/]+)/);
    const mapped = item.bloggerUrl || (m && BLOGGER_MATERIAL_LINKS[m[1]]);
    if (mapped) return mapped;
    return 'https://dmsdigitalacademy.blogspot.com/search?q=' + encodeURIComponent(item.title || '12th Study Materials');
  }

  const SAMPLE_MATERIALS = [
    {
      id: 'preview-1',
      title: 'Meta Ads Fundamentals & Funnel Blueprint',
      description: 'Step-by-step guide to structuring awareness, engagement, and conversion ad campaigns for local businesses.',
      class: 'Batch A',
      subject: 'Advertising',
      type: 'PDF Notes',
      driveLink: 'https://drive.google.com/drive/my-drive',
      date: '2026-12-10T10:00:00.000Z',
    },
    {
      id: 'preview-2',
      title: 'Brand Storytelling Hook Templates',
      description: '30 proven short-form video hooks and narrative frameworks for Instagram Reels and YouTube Shorts.',
      class: 'Batch A',
      subject: 'Storytelling',
      type: 'Google Doc',
      driveLink: 'https://docs.google.com/document/u/0/',
      date: '2026-12-12T10:00:00.000Z',
    },
    {
      id: 'preview-3',
      title: 'SEO & Content Marketing Checklist',
      description: 'On-page optimization checklist, keyword research workflow, and weekly publishing tracker.',
      class: 'Beginner',
      subject: 'Digital Marketing',
      type: 'Checklist',
      driveLink: 'https://drive.google.com/drive/my-drive',
      date: '2026-12-15T10:00:00.000Z',
    },
  ];

  const state = {
    allMaterials: [],
    search: '',
    selectedClass: '',
    selectedSubject: '',
    selectedType: '',
  };

  const els = {
    header: document.getElementById('site-header'),
    navToggle: document.getElementById('nav-toggle'),
    siteNav: document.getElementById('site-nav'),
    heroForm: document.getElementById('hero-search-form'),
    heroSearch: document.getElementById('hero-search-input'),
    materialsSearch: document.getElementById('materials-search'),
    filterClass: document.getElementById('filter-class'),
    filterSubject: document.getElementById('filter-subject'),
    filterType: document.getElementById('filter-type'),
    resetBtn: document.getElementById('reset-filters-btn'),
    resultsCount: document.getElementById('results-count'),
    materialsGrid: document.getElementById('materials-grid'),
    notice: document.getElementById('public-notice'),
    contactForm: document.getElementById('contactForm'),
    contactName: document.getElementById('contact-name'),
    contactEmail: document.getElementById('contact-email'),
    contactBusiness: document.getElementById('contact-business'),
    contactMessage: document.getElementById('contact-message'),
    contactStatus: document.getElementById('contact-status'),
    backToTop: document.getElementById('back-to-top'),
    footerYear: document.getElementById('footer-year'),
  };

  function init() {
    if (els.footerYear) {
      els.footerYear.textContent = String(new Date().getFullYear());
    }
    bindNavigation();
    bindScrollEffects();
    bindRevealAnimations();
    bindFilters();
    bindContactForm();
    loadMaterials();
  }

  function bindNavigation() {
    if (!els.navToggle || !els.siteNav) return;

    els.navToggle.addEventListener('click', function () {
      const open = els.siteNav.classList.toggle('is-open');
      els.navToggle.setAttribute('aria-expanded', String(open));
    });

    els.siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        els.siteNav.classList.remove('is-open');
        els.navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function bindScrollEffects() {
    const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
    const sections = navLinks
      .map(function (link) {
        return document.querySelector(link.getAttribute('href'));
      })
      .filter(Boolean);

    function onScroll() {
      const scrollY = window.scrollY || window.pageYOffset;

      if (els.header) {
        els.header.classList.toggle('is-scrolled', scrollY > 16);
      }

      if (els.backToTop) {
        els.backToTop.classList.toggle('is-shown', scrollY > 420);
      }

      let currentId = '';
      sections.forEach(function (section) {
        const top = section.offsetTop - 130;
        if (scrollY >= top) {
          currentId = section.id;
        }
      });

      navLinks.forEach(function (link) {
        const hrefId = link.getAttribute('href').slice(1);
        link.classList.toggle('is-active', hrefId === currentId);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (els.backToTop) {
      els.backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  function bindRevealAnimations() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  function bindFilters() {
    function syncSearch(value) {
      state.search = value;
      if (els.heroSearch && els.heroSearch.value !== value) els.heroSearch.value = value;
      if (els.materialsSearch && els.materialsSearch.value !== value) els.materialsSearch.value = value;
      renderMaterials();
    }

    if (els.heroSearch) {
      els.heroSearch.addEventListener('input', function (e) {
        syncSearch(e.target.value);
      });
    }

    if (els.materialsSearch) {
      els.materialsSearch.addEventListener('input', function (e) {
        syncSearch(e.target.value);
      });
    }

    if (els.heroForm) {
      els.heroForm.addEventListener('submit', function (e) {
        e.preventDefault();
        syncSearch(els.heroSearch ? els.heroSearch.value : '');
        const section = document.getElementById('materials');
        if (section) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    els.filterClass.addEventListener('change', function (e) {
      state.selectedClass = e.target.value;
      renderMaterials();
    });

    els.filterSubject.addEventListener('change', function (e) {
      state.selectedSubject = e.target.value;
      renderMaterials();
    });

    els.filterType.addEventListener('change', function (e) {
      state.selectedType = e.target.value;
      renderMaterials();
    });

    els.resetBtn.addEventListener('click', function () {
      state.search = '';
      state.selectedClass = '';
      state.selectedSubject = '';
      state.selectedType = '';
      if (els.heroSearch) els.heroSearch.value = '';
      if (els.materialsSearch) els.materialsSearch.value = '';
      els.filterClass.value = '';
      els.filterSubject.value = '';
      els.filterType.value = '';
      renderMaterials();
    });
  }

  function bindContactForm() {
    if (!els.contactForm) return;

    els.contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = els.contactName.value.trim();
      const email = els.contactEmail.value.trim();
      const business = els.contactBusiness.value.trim();
      const message = els.contactMessage.value.trim();

      if (!name || !email || !business || !message) {
        showContactStatus('Please fill in all fields before sending your inquiry.', true);
        return;
      }

      const subject = encodeURIComponent('New Project Inquiry from ' + name + ' (' + business + ')');
      const body = encodeURIComponent(
        'Name: ' + name + '\n' +
        'Email: ' + email + '\n' +
        'Business: ' + business + '\n\n' +
        'Project Details:\n' + message
      );
      const mailtoHref = 'mailto:dms.digitalservices1@gmail.com?subject=' + subject + '&body=' + body;

      els.contactStatus.innerHTML =
        '<div style="display:flex; flex-direction:column; gap:0.65rem; width:100%;">' +
          '<span>Thank you, <strong>' + escapeHtml(name) + '</strong>! Your inquiry is ready to send.</span>' +
          '<div>' +
            '<a href="' + escapeHtml(mailtoHref) + '" class="btn btn-primary btn-sm">Open in Email App</a>' +
          '</div>' +
        '</div>';
      els.contactStatus.classList.remove('is-error');
      els.contactStatus.classList.add('is-success');
      els.contactStatus.hidden = false;

      els.contactForm.reset();
    });
  }

  function showContactStatus(text, isError) {
    if (!els.contactStatus) return;
    els.contactStatus.textContent = text;
    els.contactStatus.classList.toggle('is-error', Boolean(isError));
    els.contactStatus.classList.toggle('is-success', !isError);
    els.contactStatus.hidden = false;
  }

  async function loadMaterials() {
    if (!isConfigured()) {
      showNotice(
        'Demo preview mode: showing sample materials. Connect your Google Apps Script Web App URL in js/config.js to display your live Google Sheet materials.',
        false
      );
      state.allMaterials = withFeaturedMaterials(SAMPLE_MATERIALS.slice());
      populateFilterOptions(state.allMaterials);
      renderMaterials();
      return;
    }

    try {
      const staticRes = await fetch('materials.json?v=20261231');
      if (staticRes.ok) {
        const staticList = await staticRes.json();
        if (Array.isArray(staticList) && staticList.length) {
          state.allMaterials = staticList;
          hideNotice();
          populateFilterOptions(state.allMaterials);
          renderMaterials();
          return;
        }
      }
      const data = await apiGet({ action: 'list' });
      const list = Array.isArray(data.materials) ? data.materials : [];
      state.allMaterials = withFeaturedMaterials(list.filter(function (item) {
        return item && isValidGoogleDriveOrDocsUrl(item.driveLink);
      }));
      hideNotice();
      populateFilterOptions(state.allMaterials);
      renderMaterials();
    } catch (err) {
      try {
        state.allMaterials = await loadMaterialsFromBlogger();
        hideNotice();
      } catch (e) {
        showNotice('Unable to load study materials right now. Please try again shortly.', true);
        state.allMaterials = FEATURED_MATERIALS.slice();
      }
      populateFilterOptions(state.allMaterials);
      renderMaterials();
    }
  }

  function loadMaterialsFromBlogger() {
    return new Promise(function (resolve, reject) {
      var entries = [], done = 0;
      window.__dmsMaterialsFeed = function (data) {
        entries = entries.concat((data && data.feed && data.feed.entry) || []);
        if (++done < 3) return;
        var seen = {}, list = [];
        entries.forEach(function (entry) {
          var html = (entry.content && entry.content.$t) || '';
          var m = html.match(/drive\.google\.com\/(?:file\/d\/|uc\?[^"'<>]*?id=)([A-Za-z0-9_-]{10,})/);
          var alt = (entry.link || []).filter(function (l) { return l.rel === 'alternate'; })[0];
          if (!m || !alt || seen[m[1]]) return;
          seen[m[1]] = 1;
          BLOGGER_FEED_LINKS[m[1]] = alt.href;
          var cats = (entry.category || []).map(function (c) { return c.term; });
          var type = cats.indexOf('Model Question Paper') >= 0 ? 'Model Question Paper' : (cats.indexOf('Important Questions') >= 0 ? 'Important Questions PDF' : 'Study Material');
          var subject = cats.filter(function (c) { return ['12th','Model Question Paper','Study Materials','Important Questions'].indexOf(c) < 0; })[0] || 'General';
          list.push({ title: entry.title.$t.replace(/ — Free PDF$/, ''), class: '12th', subject: subject, type: type, description: 'Free PDF — tap View to open the material page and download.', driveLink: 'https://drive.google.com/file/d/' + m[1] + '/view', createdAt: entry.published && entry.published.$t });
        });
        list.length ? resolve(list) : reject(new Error('empty'));
      };
      [1, 151, 301].forEach(function (start) {
        var s = document.createElement('script');
        s.src = 'https://dmsdigitalacademy.blogspot.com/feeds/posts/default?alt=json-in-script&max-results=150&callback=__dmsMaterialsFeed&start-index=' + start;
        s.onerror = function () { if (++done >= 3 && !entries.length) reject(new Error('feed')); };
        document.head.appendChild(s);
      });
      setTimeout(function () { if (!entries.length) reject(new Error('timeout')); }, 20000);
    });
  }

  function populateFilterOptions(materials) {
    fillSelect(els.filterClass, 'All Classes', getUniqueValues(materials, 'class'));
    fillSelect(els.filterSubject, 'All Subjects', getUniqueValues(materials, 'subject'));
    fillSelect(els.filterType, 'All Types', getUniqueValues(materials, 'type'));
  }

  function getUniqueValues(items, key) {
    const set = new Set();
    items.forEach(function (item) {
      const val = String(item[key] || '').trim();
      if (val) set.add(val);
    });
    return Array.from(set).sort(function (a, b) {
      return a.localeCompare(b, undefined, { sensitivity: 'base' });
    });
  }

  function fillSelect(selectEl, defaultLabel, values) {
    const previous = selectEl.value;
    selectEl.innerHTML = '<option value="">' + escapeHtml(defaultLabel) + '</option>';
    values.forEach(function (val) {
      const option = document.createElement('option');
      option.value = val;
      option.textContent = val;
      selectEl.appendChild(option);
    });
    if (values.indexOf(previous) !== -1) {
      selectEl.value = previous;
    }
  }

  function renderMaterials() {
    const query = state.search.trim().toLowerCase();
    const filtered = state.allMaterials.filter(function (item) {
      if (state.selectedClass && item.class !== state.selectedClass) return false;
      if (state.selectedSubject && item.subject !== state.selectedSubject) return false;
      if (state.selectedType && item.type !== state.selectedType) return false;

      if (!query) return true;
      const haystack = [
        item.title,
        item.description,
        item.class,
        item.subject,
        item.type,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.indexOf(query) !== -1;
    });

    const hasActiveFilter = Boolean(
      query || state.selectedClass || state.selectedSubject || state.selectedType
    );
    els.resetBtn.hidden = !hasActiveFilter;

    els.resultsCount.textContent =
      'Showing ' +
      filtered.length +
      ' of ' +
      state.allMaterials.length +
      (state.allMaterials.length === 1 ? ' material' : ' materials');

    if (state.allMaterials.length === 0) {
      els.materialsGrid.innerHTML =
        '<div class="state-box" style="grid-column: 1 / -1;">' +
        '<h3>No study materials yet</h3>' +
        '<p>Check back soon—new notes and resources are added regularly.</p>' +
        '</div>';
      return;
    }

    if (filtered.length === 0) {
      els.materialsGrid.innerHTML =
        '<div class="state-box" style="grid-column: 1 / -1;">' +
        '<h3>No matching materials</h3>' +
        '<p>Try clearing your filters or searching with a different keyword.</p>' +
        '</div>';
      return;
    }

    els.materialsGrid.innerHTML = filtered
      .map(function (item) {
        const safeHref = escapeHtml(bloggerViewUrl(item));
        return (
          '<article class="material-card">' +
            '<div>' +
              '<div class="material-badges">' +
                '<span class="badge badge-type">' + escapeHtml(item.type) + '</span>' +
                '<span class="badge">' + escapeHtml(item.class) + '</span>' +
                '<span class="badge">' + escapeHtml(item.subject) + '</span>' +
              '</div>' +
              '<h3 class="material-title">' + escapeHtml(item.title) + '</h3>' +
              '<p class="material-desc">' + escapeHtml(item.description) + '</p>' +
            '</div>' +
            '<div class="material-footer">' +
              '<span class="material-date">' + escapeHtml(formatDate(item.date)) + '</span>' +
              '<a class="btn btn-primary btn-sm" href="' + safeHref + '" target="_blank" rel="noopener noreferrer">' +
                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                  '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>' +
                  '<circle cx="12" cy="12" r="3"></circle>' +
                '</svg>' +
                'View' +
              '</a>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function renderErrorState() {
    els.resultsCount.textContent = 'Could not load materials';
    els.materialsGrid.innerHTML =
      '<div class="state-box" style="grid-column: 1 / -1;">' +
      '<h3>Unable to load materials</h3>' +
      '<p>Please refresh the page or check your Google Apps Script setup.</p>' +
      '</div>';
  }

  function showNotice(message, isError) {
    els.notice.textContent = message;
    els.notice.classList.toggle('is-error', Boolean(isError));
    els.notice.hidden = false;
  }

  function hideNotice() {
    els.notice.hidden = true;
    els.notice.textContent = '';
  }

  init();
})();
