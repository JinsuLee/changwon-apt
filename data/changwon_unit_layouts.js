// 주택형은 동·호수표로 확인하고 Bay는 거실 주 전면의 창을 기준으로 센다.
// 창 방향은 별도 근거가 확보된 경우에만 입력한다.
const CHANGWON_UNIT_LAYOUTS = {
  apt_9f1d29: {
    planSource: "https://kbland.kr/se/c/12355",
    areaTypes: {
      84.94: { bay: "3Bay", layout: "판상형", pyung: 33, rooms: 3, baths: 2,
        plan: "https://img.kr.gcp-karroter.net/realty/proptier/01KT55RNZZS9H9XBMCWHE88YQ9.png?f=webp&q=95&s=1000x1000&service=realty&t=inside" },
      101.94: { pyung: 38, rooms: 3, baths: 2, plan: "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM013845/13845_2_20260602297049.jpg" },
      140.68: { pyung: 51, rooms: 4, baths: 2, plan: "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM013845/13845_3_202606022971392.jpg" },
      186.14: { pyung: 65, rooms: 5, baths: 2, plan: "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM013845/13845_4_202606022972288.jpg" }
    }
  },
  apt_102fae: {
    planSource: "https://kbland.kr/se/c/14022",
    areaTypes: {
      84.88: { bay: "3Bay", layout: "판상형", supply: 110.098, pyung: 33, rooms: 3, baths: 2,
        plan: "https://img.kr.gcp-karroter.net/realty/proptier/01KNVFSS6ZTB5ZYF14FV2AC628.png?f=webp&q=95&s=1000x1000&service=realty&t=inside" },
      101.97: { pyung: 39, rooms: 3, baths: 2, plan: "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015642/15642_2_202606014576484.jpg" },
      124.90: { pyung: 45, rooms: 3, baths: 2, plan: "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015642/15642_3_202606014577343.jpg" },
      134.93: { pyung: 50, rooms: 4, baths: 2, plan: "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015642/15642_4_202606014578198.jpg" },
      160.28: { pyung: 59, rooms: 4, baths: 2, plan: "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015642/15642_5_202606014579065.jpg" }
    }
  },
  apt_c9a5ce: {
    buildingSource: "https://juso.zzxxccvv.com/a/경남/창원시-의창구/의창대로/870",
    buildings: { 101: 25, 102: 18, 103: 28, 104: 28, 105: 28, 106: 28 }
  },
  thesharp1: {
    source: "https://cityplan.rsun.kr/photo/complex/apt_supply_mst/uploadfile_201410314982357.pdf",
    types: {
      "84B": {"type": "84B", "area": 84.8074, "bay": "4Bay", "layout": "판상형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037309/37309_2_202010064862132.jpg", "supply": 107.5381, "pyung": 32},
      "84C": {"type": "84C", "area": 84.768, "bay": "2Bay", "layout": "타워형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037309/37309_1_202010064862769.jpg", "supply": 107.8176, "pyung": 32},
      "98": {"type": "98", "area": 98.8452, "bay": "2Bay", "layout": "타워형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037309/37309_3_202010064863532.jpg", "supply": 125.9007, "pyung": 38},
      "117A": {"type": "117A", "area": 117.7431, "bay": "4Bay", "layout": "판상형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037309/37309_4_202010064864258.jpg", "supply": 147.8778, "pyung": 45},
      "117B": {"type": "117B", "area": 117.8549, "bay": "2Bay", "layout": "타워형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037309/37309_5_202010064865105.jpg", "supply": 149.2207, "pyung": 45}
    },
    dongs: {
      "101": {"1": {"type": "84B", "minFloor": 2, "maxFloor": 27}, "2": {"type": "98", "minFloor": 2, "maxFloor": 27}, "3": {"type": "98", "minFloor": 2, "maxFloor": 27}, "4": {"type": "84B", "minFloor": 2, "maxFloor": 27}},
      "102": {"1": {"type": "117A", "minFloor": 2, "maxFloor": 24}, "2": {"type": "117B", "minFloor": 2, "maxFloor": 24}, "3": {"type": "117B", "minFloor": 2, "maxFloor": 24}, "4": {"type": "117A", "minFloor": 2, "maxFloor": 24}},
      "103": {"1": {"type": "84B", "minFloor": 2, "maxFloor": 26}, "2": {"type": "84C", "minFloor": 2, "maxFloor": 26}, "3": {"type": "84C", "minFloor": 2, "maxFloor": 26}, "4": {"type": "84B", "minFloor": 2, "maxFloor": 26}},
      "104": {"1": {"type": "84B", "minFloor": 2, "maxFloor": 24}, "2": {"type": "98", "minFloor": 2, "maxFloor": 24}, "3": {"type": "98", "minFloor": 2, "maxFloor": 24}, "4": {"type": "84B", "minFloor": 2, "maxFloor": 24}}
    }
  },
  thesharp2: {
    completeDongs: ["206"],
    source: "https://cityplan.rsun.kr/photo/complex/apt_supply_mst/uploadfile_201410314982357.pdf",
    types: {
      "84B": {"type": "84B", "area": 84.8074, "bay": "4Bay", "layout": "판상형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037310/37310_1_202008193669941.jpg", "supply": 110.6839, "pyung": 33},
      "84C": {"type": "84C", "area": 84.768, "bay": "2Bay", "layout": "타워형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037310/37310_2_202008193725517.jpg", "supply": 110.9622, "pyung": 33},
      "98": {"type": "98", "area": 98.8452, "bay": "2Bay", "layout": "타워형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037310/37310_3_202008193703259.jpg", "supply": 129.5674, "pyung": 39}
    },
    dongs: {
      "201": {"1": {"type": "84B", "minFloor": 2, "maxFloor": 26}, "2": {"type": "98", "minFloor": 2, "maxFloor": 26}, "3": {"type": "98", "minFloor": 2, "maxFloor": 26}, "4": {"type": "84B", "minFloor": 2, "maxFloor": 26}},
      "203": {"1": {"type": "84B", "minFloor": 2, "maxFloor": 26}, "2": {"type": "98", "minFloor": 2, "maxFloor": 26}, "3": {"type": "98", "minFloor": 2, "maxFloor": 26}, "4": {"type": "84B", "minFloor": 2, "maxFloor": 26}},
      "206": {"1": {"type": "84B", "minFloor": 2, "maxFloor": 26}, "2": {"type": "84C", "minFloor": 2, "maxFloor": 26}, "3": {"type": "84C", "minFloor": 2, "maxFloor": 26}, "4": {"type": "84B", "minFloor": 2, "maxFloor": 26}}
    }
  },
  thesharp3: {
    source: "https://cityplan.rsun.kr/photo/complex/apt_supply_mst/uploadfile_201410314982357.pdf",
    types: {
      "84B": {"type": "84B", "area": 84.8074, "bay": "4Bay", "layout": "판상형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037311/37311_1_20200819380233.jpg", "supply": 110.3226, "pyung": 33},
      "84C": {"type": "84C", "area": 84.768, "bay": "2Bay", "layout": "타워형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037311/37311_2_20200819380359.jpg", "supply": 110.6009, "pyung": 33},
      "98": {"type": "98", "area": 98.8452, "bay": "2Bay", "layout": "타워형", "plan": "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037311/37311_3_202008193804519.jpg", "supply": 129.1462, "pyung": 39}
    },
    dongs: {
      "302": {"1": {"type": "84B", "minFloor": 2, "maxFloor": 27}, "2": {"type": "98", "minFloor": 2, "maxFloor": 27}, "3": {"type": "98", "minFloor": 2, "maxFloor": 27}, "4": {"type": "84B", "minFloor": 2, "maxFloor": 27}},
      "305": {"1": {"type": "84B", "minFloor": 2, "maxFloor": 27}, "2": {"type": "84C", "minFloor": 2, "maxFloor": 27}, "3": {"type": "84C", "minFloor": 2, "maxFloor": 27}, "4": {"type": "84B", "minFloor": 2, "maxFloor": 27}}
    }
  },
  eileen_daewon: {
    completeDongs: ["101", "102", "103", "104", "105", "106", "107", "108", "201", "202", "203", "204", "205", "206", "207", "208", "209", "301", "302", "303"],
    source: "https://papagamer.tistory.com/851",
    types: {
      "59": {"type": "59", "area": 59.9121, "bay": "3Bay", "layout": "판상형", "plan": "https://papagamer.tistory.com/851"},
      "75A": {"type": "75A", "area": 75.5245, "bay": "4Bay", "layout": "판상형", "plan": "https://papagamer.tistory.com/851"},
      "75B": {"type": "75B", "area": 75.4274, "bay": "4Bay", "layout": "판상형", "plan": "https://papagamer.tistory.com/851"},
      "75C": {"type": "75C", "area": 75.3336, "bay": "4Bay", "layout": "판상형", "plan": "https://papagamer.tistory.com/851"},
      "84": {"type": "84", "area": 84.9897, "bay": "4Bay", "layout": "판상형", "plan": "https://papagamer.tistory.com/851"},
      "101": {"type": "101", "area": 101.0747, "bay": "4Bay", "layout": "판상형", "plan": "https://papagamer.tistory.com/851"}
    },
    dongs: {
      "101": {"1": {"type": "75A", "minFloor": 2, "maxFloor": 18}, "2": {"type": "75A", "minFloor": 2, "maxFloor": 18}, "3": {"type": "75A", "minFloor": 2, "maxFloor": 15}, "4": {"type": "75A", "minFloor": 2, "maxFloor": 15}},
      "102": {"1": {"type": "75A", "minFloor": 2, "maxFloor": 19}, "2": {"type": "75A", "minFloor": 2, "maxFloor": 19}},
      "103": {"1": {"type": "75A", "minFloor": 1, "maxFloor": 23}, "2": {"type": "75A", "minFloor": 2, "maxFloor": 23}, "3": {"type": "75A", "minFloor": 2, "maxFloor": 19}, "4": {"type": "75A", "minFloor": 1, "maxFloor": 19}},
      "104": {"1": {"type": "84", "minFloor": 1, "maxFloor": 25}, "2": {"type": "84", "minFloor": 2, "maxFloor": 25}, "3": {"type": "84", "minFloor": 2, "maxFloor": 23}, "4": {"type": "84", "minFloor": 1, "maxFloor": 23}},
      "105": {"1": {"type": "59", "minFloor": 2, "maxFloor": 16}, "2": {"type": "59", "minFloor": 2, "maxFloor": 16}, "3": {"type": "84", "minFloor": 1, "maxFloor": 20}, "4": {"type": "84", "minFloor": 1, "maxFloor": 20}},
      "106": {"1": {"type": "75C", "minFloor": 2, "maxFloor": 16}, "2": {"type": "75B", "minFloor": 2, "maxFloor": 16}, "3": {"type": "101", "minFloor": 2, "maxFloor": 16}, "4": {"type": "101", "minFloor": 2, "maxFloor": 16}},
      "107": {"1": {"type": "101", "minFloor": 1, "maxFloor": 18}, "2": {"type": "101", "minFloor": 1, "maxFloor": 18}},
      "108": {"1": {"type": "84", "minFloor": 1, "maxFloor": 16}, "2": {"type": "84", "minFloor": 1, "maxFloor": 16}, "3": {"type": "84", "minFloor": 2, "maxFloor": 20}, "4": {"type": "84", "minFloor": 2, "maxFloor": 20}},
      "201": {"1": {"type": "75A", "minFloor": 1, "maxFloor": 20}, "2": {"type": "75A", "minFloor": 2, "maxFloor": 20}, "3": {"type": "59", "minFloor": 2, "maxFloor": 18}, "4": {"type": "59", "minFloor": 1, "maxFloor": 18}},
      "202": {"1": {"type": "75A", "minFloor": 2, "maxFloor": 25}, "2": {"type": "75A", "minFloor": 1, "maxFloor": 25}, "3": {"type": "75A", "minFloor": 1, "maxFloor": 25}, "4": {"type": "75A", "minFloor": 2, "maxFloor": 25}},
      "203": {"1": {"type": "59", "minFloor": 2, "maxFloor": 23}, "2": {"type": "59", "minFloor": 2, "maxFloor": 23}, "3": {"type": "75A", "minFloor": 1, "maxFloor": 25}, "4": {"type": "75A", "minFloor": 1, "maxFloor": 25}},
      "204": {"1": {"type": "101", "minFloor": 2, "maxFloor": 23}, "2": {"type": "101", "minFloor": 2, "maxFloor": 23}, "3": {"type": "101", "minFloor": 2, "maxFloor": 25}, "4": {"type": "101", "minFloor": 2, "maxFloor": 25}},
      "205": {"1": {"type": "101", "minFloor": 2, "maxFloor": 23}, "2": {"type": "101", "minFloor": 2, "maxFloor": 23}, "3": {"type": "101", "minFloor": 2, "maxFloor": 21}, "4": {"type": "101", "minFloor": 2, "maxFloor": 21}},
      "206": {"1": {"type": "84", "minFloor": 2, "maxFloor": 21}, "2": {"type": "84", "minFloor": 2, "maxFloor": 21}},
      "207": {"1": {"type": "84", "minFloor": 1, "maxFloor": 19}, "2": {"type": "84", "minFloor": 1, "maxFloor": 19}, "3": {"type": "84", "minFloor": 2, "maxFloor": 17}, "4": {"type": "84", "minFloor": 2, "maxFloor": 17}},
      "208": {"1": {"type": "84", "minFloor": 2, "maxFloor": 23}, "2": {"type": "84", "minFloor": 2, "maxFloor": 23}, "3": {"type": "84", "minFloor": 2, "maxFloor": 20}, "4": {"type": "84", "minFloor": 2, "maxFloor": 20}},
      "209": {"1": {"type": "59", "minFloor": 2, "maxFloor": 18}, "2": {"type": "59", "minFloor": 2, "maxFloor": 18}, "3": {"type": "75A", "minFloor": 2, "maxFloor": 20}, "4": {"type": "75A", "minFloor": 2, "maxFloor": 20}},
      "301": {"1": {"type": "75A", "minFloor": 1, "maxFloor": 25}, "2": {"type": "75A", "minFloor": 2, "maxFloor": 25}, "3": {"type": "59", "minFloor": 2, "maxFloor": 15}, "4": {"type": "59", "minFloor": 1, "maxFloor": 15}},
      "302": {"1": {"type": "84", "minFloor": 2, "maxFloor": 25}, "2": {"type": "84", "minFloor": 2, "maxFloor": 25}, "3": {"type": "84", "minFloor": 2, "maxFloor": 25}, "4": {"type": "84", "minFloor": 2, "maxFloor": 25}},
      "303": {"1": {"type": "75C", "minFloor": 2, "maxFloor": 18}, "2": {"type": "75B", "minFloor": 2, "maxFloor": 18}, "3": {"type": "75A", "minFloor": 2, "maxFloor": 24}, "4": {"type": "75A", "minFloor": 2, "maxFloor": 24}}
    }
  },
  xi: {
    completeDongs: ["101", "102", "103", "104", "105", "106", "107", "108"],
    source: "https://eveinterior.tistory.com/736",
    types: {
      "59": {"type": "59", "area": 59.7409, "bay": "4Bay", "layout": "판상형", "plan": "https://eveinterior.tistory.com/736", "supply": 81.5304, "pyung": 24},
      "75": {"type": "75", "area": 75.6306, "bay": "4Bay", "layout": "판상형", "plan": "https://eveinterior.tistory.com/736", "supply": 99.8912, "pyung": 30},
      "84": {"type": "84", "area": 84.9742, "bay": "4Bay", "layout": "판상형", "plan": "https://eveinterior.tistory.com/736", "supply": 110.2, "pyung": 33}
    },
    dongs: {
      "101": {"1": {"type": "84", "minFloor": 1, "maxFloor": 30}, "2": {"type": "84", "minFloor": 1, "maxFloor": 30}, "3": {"type": "84", "minFloor": 1, "maxFloor": 22}, "4": {"type": "84", "minFloor": 1, "maxFloor": 22}},
      "102": {"1": {"type": "59", "minFloor": 1, "maxFloor": 20}, "2": {"type": "59", "minFloor": 1, "maxFloor": 20}, "3": {"type": "75", "minFloor": 1, "maxFloor": 14}, "4": {"type": "75", "minFloor": 1, "maxFloor": 14}},
      "103": {"1": {"type": "75", "minFloor": 1, "maxFloor": 25}, "2": {"type": "75", "minFloor": 1, "maxFloor": 25}},
      "104": {"1": {"type": "75", "minFloor": 1, "maxFloor": 30}, "2": {"type": "75", "minFloor": 1, "maxFloor": 30}, "3": {"type": "75", "minFloor": 1, "maxFloor": 22}, "4": {"type": "75", "minFloor": 1, "maxFloor": 22}},
      "105": {"1": {"type": "59", "minFloor": 1, "maxFloor": 30}, "2": {"type": "59", "minFloor": 1, "maxFloor": 30}, "3": {"type": "59", "minFloor": 1, "maxFloor": 30}, "4": {"type": "59", "minFloor": 1, "maxFloor": 30}},
      "106": {"1": {"type": "84", "minFloor": 1, "maxFloor": 30}, "2": {"type": "84", "minFloor": 2, "maxFloor": 30}, "3": {"type": "84", "minFloor": 2, "maxFloor": 30}, "4": {"type": "84", "minFloor": 1, "maxFloor": 30}},
      "107": {"1": {"type": "59", "minFloor": 1, "maxFloor": 30}, "2": {"type": "59", "minFloor": 1, "maxFloor": 30}, "3": {"type": "84", "minFloor": 1, "maxFloor": 23}, "4": {"type": "84", "minFloor": 1, "maxFloor": 23}},
      "108": {"1": {"type": "59", "minFloor": 2, "maxFloor": 30}, "2": {"type": "59", "minFloor": 1, "maxFloor": 30}, "3": {"type": "75", "minFloor": 1, "maxFloor": 29}, "4": {"type": "75", "minFloor": 2, "maxFloor": 29}}
    }
  },
  hillstate_macroen: {
    completeDongs: ["101", "102", "103", "104", "105", "106", "107", "108"],
    source: "https://julynine2.tistory.com/entry/\ud790\uc2a4\ud14c\uc774\ud2b8-\ub9c8\ud06c\ub85c\uc5d4-\ubd84\uc591\uc815\ubcf4\ubaa8\uc9d1\uacf5\uace0-\uc644\ubcbd\ubd84\uc11d-\ubd84\uc591\uac00\uaca9-\ub4f1",
    types: {
      "59A": {"type": "59A", "area": 59.6862, "bay": "4Bay", "layout": "판상형", "plan": "https://julynine2.tistory.com/entry/힐스테이트-마크로엔-분양정보모집공고-완벽분석-분양가격-등", "supply": 85.0111, "pyung": 26},
      "59B": {"type": "59B", "area": 59.3481, "bay": "4Bay", "layout": "판상형", "plan": "https://julynine2.tistory.com/entry/힐스테이트-마크로엔-분양정보모집공고-완벽분석-분양가격-등", "supply": 85.4355, "pyung": 26},
      "59C": {"type": "59C"},
      "71A": {"type": "71A"},
      "71B": {"type": "71B"},
      "71C": {"type": "71C"},
      "84A": {"type": "84A"},
      "84B": {"type": "84B"}
    },
    dongs: {
      "101": {"1": {"type": "59A", "minFloor": 2, "maxFloor": 27}, "2": {"type": "59B", "minFloor": 1, "maxFloor": 27}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 27}, "4": {"type": "84B", "minFloor": 2, "maxFloor": 27}},
      "102": {"1": {"type": "71A", "minFloor": 2, "maxFloor": 33}, "2": {"type": "71B", "minFloor": 1, "maxFloor": 33}, "3": {"type": "71C", "minFloor": 1, "maxFloor": 33}},
      "103": {"1": {"type": "71A", "minFloor": 2, "maxFloor": 33}, "2": {"type": "71B", "minFloor": 1, "maxFloor": 33}, "3": {"type": "71C", "minFloor": 1, "maxFloor": 33}},
      "104": {"1": {"type": "59A", "minFloor": 2, "maxFloor": 31}, "2": {"type": "59B", "minFloor": 2, "maxFloor": 31}, "3": {"type": "59A", "minFloor": 2, "maxFloor": 31}, "4": {"type": "59A", "minFloor": 2, "maxFloor": 31}, "5": {"type": "59C", "minFloor": 2, "maxFloor": 31}},
      "105": {"1": {"type": "59A", "minFloor": 2, "maxFloor": 30}, "2": {"type": "59A", "minFloor": 2, "maxFloor": 30}, "3": {"type": "59A", "minFloor": 2, "maxFloor": 33}, "4": {"type": "59A", "minFloor": 2, "maxFloor": 33}},
      "106": {"1": {"type": "71A", "minFloor": 2, "maxFloor": 33}, "2": {"type": "71B", "minFloor": 2, "maxFloor": 33}, "3": {"type": "71A", "minFloor": 1, "maxFloor": 33}, "4": {"type": "59A", "minFloor": 1, "maxFloor": 30}, "5": {"type": "59A", "minFloor": 2, "maxFloor": 30}},
      "107": {"1": {"type": "59A", "minFloor": 2, "maxFloor": 22}, "2": {"type": "59B", "minFloor": 2, "maxFloor": 22}, "3": {"type": "59A", "minFloor": 2, "maxFloor": 22}, "4": {"type": "59A", "minFloor": 2, "maxFloor": 22}},
      "108": {"1": {"type": "59A", "minFloor": 2, "maxFloor": 29}, "2": {"type": "59B", "minFloor": 2, "maxFloor": 29}, "3": {"type": "59A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 2, "maxFloor": 28}, "5": {"type": "84A", "minFloor": 2, "maxFloor": 28}}
    }
  },
  lotte_forest1: {
    completeDongs: ["101", "102", "103", "104", "105", "106", "107"],
    source: "https://www.lottecastle.co.kr/APT/AT00388/13654/arrange/view.do",
    types: {
      "84A": {"type": "84A", "area": 84.9871, "supply": 111.1463, "pyung": 33, "bay": "4Bay", "layout": "판상형", "plan": "https://www.lottecastle.co.kr/APT/AT00388/13660/plane/view.do"},
      "84B": {"type": "84B", "area": 84.9928, "supply": 112.0384, "pyung": 33, "bay": "4Bay", "layout": "판상형", "plan": "https://www.lottecastle.co.kr/APT/AT00388/13636/plane/view.do"},
      "84C": {"type": "84C", "area": 84.9995, "supply": 111.4402, "pyung": 33, "bay": "2Bay", "layout": "타워형", "plan": "https://www.lottecastle.co.kr/APT/AT00388/13637/plane/view.do"},
      "84D": {"type": "84D", "area": 84.9911, "supply": 111.3127, "pyung": 33, "bay": "4Bay", "layout": "판상형", "plan": "https://www.lottecastle.co.kr/APT/AT00388/13638/plane/view.do"},
      "102": {"type": "102", "area": 102.9959, "supply": 134.3953, "pyung": 40, "bay": "4Bay", "layout": "판상형", "plan": "https://www.lottecastle.co.kr/APT/AT00388/13639/plane/view.do"}
    },
    dongs: {
      "101": {"1": {"type": "102", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 1, "maxFloor": 29}, "5": {"type": "84C", "minFloor": 1, "maxFloor": 29}},
      "102": {"1": {"type": "102", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 1, "maxFloor": 29}, "5": {"type": "84C", "minFloor": 1, "maxFloor": 29}},
      "103": {"1": {"type": "102", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 1, "maxFloor": 29}, "5": {"type": "84C", "minFloor": 1, "maxFloor": 29}},
      "104": {"1": {"type": "84D", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 1, "maxFloor": 27}, "5": {"type": "84C", "minFloor": 2, "maxFloor": 27}},
      "105": {"1": {"type": "102", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 1, "maxFloor": 29}, "5": {"type": "84A", "minFloor": 1, "maxFloor": 29}},
      "106": {"1": {"type": "84A", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 1, "maxFloor": 29}, "5": {"type": "84C", "minFloor": 1, "maxFloor": 29}},
      "107": {"1": {"type": "84D", "minFloor": 2, "maxFloor": 26}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 26}, "3": {"type": "84A", "minFloor": 1, "maxFloor": 29}, "4": {"type": "84C", "minFloor": 2, "maxFloor": 29}}
    }
  },
  lotte_forest2: {
    completeDongs: ["201", "202", "203", "204", "205", "206", "207", "208"],
    source: "https://www.lottecastle.co.kr/APT/AT00388/13655/arrange/view.do",
    types: {
      "84A": {"type": "84A", "area": 84.9871, "supply": 110.969, "pyung": 33, "bay": "4Bay", "layout": "판상형", "plan": "https://www.lottecastle.co.kr/APT/AT00388/13662/plane/view.do"},
      "84B": {"type": "84B", "area": 84.9928, "supply": 111.8611, "pyung": 33, "bay": "4Bay", "layout": "판상형", "plan": "https://www.lottecastle.co.kr/APT/AT00388/13663/plane/view.do"},
      "84C": {"type": "84C", "area": 84.9995, "supply": 111.2629, "pyung": 33, "bay": "2Bay", "layout": "타워형", "plan": "https://www.lottecastle.co.kr/APT/AT00388/13664/plane/view.do"},
      "84D": {"type": "84D", "area": 84.9911, "supply": 111.1354, "pyung": 33, "bay": "4Bay", "layout": "판상형", "plan": "https://www.lottecastle.co.kr/APT/AT00388/13665/plane/view.do"},
      "102": {"type": "102", "area": 102.9959, "supply": 134.1805, "pyung": 40, "bay": "4Bay", "layout": "판상형", "plan": "https://www.lottecastle.co.kr/APT/AT00388/13666/plane/view.do"}
    },
    dongs: {
      "201": {"1": {"type": "102", "minFloor": 2, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 1, "maxFloor": 24}, "4": {"type": "84A", "minFloor": 1, "maxFloor": 24}},
      "202": {"1": {"type": "84D", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84C", "minFloor": 1, "maxFloor": 29}},
      "203": {"1": {"type": "84D", "minFloor": 1, "maxFloor": 24}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 24}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 1, "maxFloor": 29}, "5": {"type": "84C", "minFloor": 1, "maxFloor": 29}},
      "204": {"1": {"type": "84D", "minFloor": 1, "maxFloor": 24}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 24}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 26}, "4": {"type": "84C", "minFloor": 1, "maxFloor": 26}},
      "205": {"1": {"type": "102", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 1, "maxFloor": 29}, "5": {"type": "84C", "minFloor": 2, "maxFloor": 29}},
      "206": {"1": {"type": "102", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84C", "minFloor": 1, "maxFloor": 29}},
      "207": {"1": {"type": "102", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "5": {"type": "84C", "minFloor": 1, "maxFloor": 29}},
      "208": {"1": {"type": "102", "minFloor": 1, "maxFloor": 29}, "2": {"type": "84B", "minFloor": 1, "maxFloor": 29}, "3": {"type": "84A", "minFloor": 2, "maxFloor": 29}, "4": {"type": "84A", "minFloor": 1, "maxFloor": 29}, "5": {"type": "84A", "minFloor": 1, "maxFloor": 29}}
    }
  }
};
