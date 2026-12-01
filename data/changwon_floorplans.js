// 공개 도면의 원본 링크. 전용면적을 대조한 타입만 area를 기록한다.
const CHANGWON_FLOORPLANS = {
  "thesharp1": {
    source: "https://kbland.kr/se/c/29998",
    plans: [
      {"type":"125㎡","area":98.85,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037309/37309_3_202010064863532.jpg"},
      {"type":"147A㎡","rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037309/37309_4_202010064864258.jpg"},
      {"type":"149B㎡","rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037309/37309_5_202010064865105.jpg"},
      {"type":"107B㎡","area":84.81,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037309/37309_2_202010064862132.jpg"},
      {"type":"107C㎡","area":84.77,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037309/37309_1_202010064862769.jpg"}
    ]
  },
  "thesharp2": {
    source: "https://kbland.kr/se/c/29999",
    plans: [
      {"type":"59B","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037310/37310_5_202008193625229.jpg","area":59.75,"supply":80.64,"pyung":24},
      {"type":"110B㎡","area":84.81,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037310/37310_1_202008193669941.jpg"},
      {
        type: "84A", area: 84.88, supply: 110.87, pyung: 34, rooms: 3, baths: 2,
        // 네이버 110.87A2 기본형의 주 전면에 침실·거실·침실이 배치되어 있다.
        bay: "3Bay", layout: "판상형",
        plan: "https://landthumb-phinf.pstatic.net/20260910_103/1789010916799v7Xt5_JPEG/110a_1.jpg",
        fallbackPlan: "https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037310/37310_6_202008193698457.jpg",
        source: "https://fin.land.naver.com/complexes/202737/photos?albumTab=floor-plan",
        areaSource: "https://aptgin.com/home/popup/pp_danji/apt/am18900em2800"
      },
      {"type":"110C㎡","area":84.77,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037310/37310_2_202008193725517.jpg"},
      {"type":"129㎡","area":98.85,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037310/37310_3_202008193703259.jpg"}
    ]
  },
  "thesharp3": {
    source: "https://kbland.kr/se/c/30000",
    plans: [
      {"type":"93㎡","area":71.86,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037311/37311_4_202008193795393.jpg"},
      {"type":"110B㎡","area":84.81,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037311/37311_1_20200819380233.jpg"},
      {"type":"110A㎡","area":84.88,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037311/37311_5_202008193801032.jpg"},
      {"type":"110C㎡","area":84.77,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037311/37311_2_20200819380359.jpg"},
      {"type":"129㎡","area":98.85,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037311/37311_3_202008193804519.jpg"}
    ]
  },
  "hanwha": {
    source: "https://kbland.kr/se/c/30357",
    plans: [
      {"type":"112A2㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037690/37690_4_20230130155231.jpg"},
      {"type":"131㎡","area":100.61,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037690/37690_5_20230130155245.jpg"},
      {"type":"144㎡","area":110.93,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037690/37690_6_20230130155252.jpg"},
      {"type":"79㎡","area":59.99,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037690/37690_1_20230130155259.jpg"},
      {"type":"112B㎡","area":84.95,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037690/37690_2_20230130155238.jpg"},
      {"type":"112A㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037690/37690_3_20230130155224.jpg"}
    ]
  },
  "prugio": {
    source: "https://kbland.kr/se/c/39031",
    plans: [
      {"type":"131C㎡","area":101.94,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM047013/47013_6_202008193511951.jpg"},
      {"type":"84㎡","area":59.96,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM047013/47013_1_20200819351418.jpg"},
      {"type":"98㎡","area":73.73,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM047013/47013_2_20200819351553.jpg"},
      {"type":"111B㎡","area":85,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM047013/47013_4_202008193521265.jpg"},
      {"type":"111C㎡","area":84.96,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM047013/47013_5_202008193522609.jpg"},
      {"type":"111A㎡","area":84.9,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM047013/47013_3_202008193516871.jpg"}
    ]
  },
  "xi": {
    source: "https://kbland.kr/se/c/615558",
    plans: [
      {"type":"81㎡","area":59.74,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM467261/467261_1_202210133073103.jpg"},
      {"type":"99㎡","area":75.63,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM467261/467261_2_202210133075089.jpg"},
      {"type":"110㎡","area":84.97,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM467261/467261_3_202210133078934.jpg"}
    ]
  },
  "yongji_thesharp": {
    source: "https://kbland.kr/se/c/31960",
    plans: [
      {"type":"85㎡","area":60,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM039374/39374_1_202008195897013.jpg"},
      {"type":"112A㎡","area":84.47,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM039374/39374_2_202008195897899.jpg"},
      {"type":"113B㎡","area":84.95,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM039374/39374_5_202008195899333.jpg"},
      {"type":"130㎡","area":101.9,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM039374/39374_3_202008195884811.jpg"},
      {"type":"147㎡","area":119.24,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM039374/39374_4_202008195894688.jpg"}
    ]
  },
  "yongji_ipark": {
    source: "https://kbland.kr/se/c/30206",
    plans: [
      {"type":"113A㎡","area":84.72,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037531/37531_1_202008195935331.jpg"},
      {"type":"113B㎡","area":84.73,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037531/37531_2_202008195936179.jpg"},
      {"type":"130㎡","area":100.19,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037531/37531_3_202008195931139.jpg"},
      {"type":"144㎡","area":114.81,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037531/37531_4_202008195932318.jpg"},
      {"type":"157㎡","area":127.37,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM037531/37531_5_20200819593342.jpg"}
    ]
  },
  "banlim_tribien": {
    source: "https://kbland.kr/se/c/14435",
    plans: [
      {"type":"85㎡","area":59.98,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM016098/16098_1_202609116182466.jpg"},
      {"type":"89㎡","area":66.33,"rooms":2,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM016098/16098_2_202609116183479.jpg"},
      {"type":"98㎡","area":73.9,"rooms":2,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM016098/16098_3_202609116184511.jpg"},
      {"type":"102㎡","area":75.98,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM016098/16098_4_20260911618552.jpg"},
      {"type":"102A㎡","area":76.03,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM016098/16098_5_202609116186497.jpg"},
      {"type":"113A1㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM016098/16098_6_202609116187507.jpg"},
      {"type":"129A1㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM016098/16098_7_20260911618853.jpg"},
      {"type":"164B㎡","area":129.4,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM016098/16098_8_202609116189566.jpg"},
      {"type":"164A㎡","area":129.52,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM016098/16098_13_20210113200517.jpg"},
      {"type":"188㎡","area":148.66,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM016098/16098_9_202609116190634.jpg"}
    ]
  },
  "banlim_noblepark": {
    source: "https://realty.daangn.com/complexes/16415985",
    plans: [
      {"type":"34평형","plan":"https://img.kr.gcp-karroter.net/realty/proptier/01KNVGMFYD1RTPQSX4MA5MP040.png?q=95&s=1000x1000&service=realty&t=inside&f=webp"}
    ]
  },
  "forena_daewon": {
    source: "https://kbland.kr/se/c/33267",
    plans: [
      {"type":"82A㎡","area":59.06,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM040770/40770_5_201906195647218.jpg"},
      {"type":"82B㎡","area":59.26,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM040770/40770_6_201906195650766.jpg"},
      {"type":"94A㎡","area":68.22,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM040770/40770_7_201906195652547.jpg"},
      {"type":"95B㎡","area":68.2,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM040770/40770_8_201906195656345.jpg"},
      {"type":"116B㎡","area":84.28,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM040770/40770_10_201906195662036.jpg"},
      {"type":"116A㎡","area":84.28,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM040770/40770_9_201906195658111.jpg"},
      {"type":"116C㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM040770/40770_11_201906195663796.jpg"},
      {"type":"117D㎡","area":84.41,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM040770/40770_3_201906195640805.jpg"},
      {"type":"147㎡","area":108.26,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM040770/40770_4_201906195645209.jpg"}
    ]
  },
  "eileen_daewon": {
    source: "https://kbland.kr/se/c/723256",
    plans: []
  },
  "hillstate_macroen": {
    source: "https://kbland.kr/se/c/615555",
    plans: [
      {"type":"85A㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM467258/467258_1_202303295583172.jpg"},
      {"type":"86B㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM467258/467258_2_202303295587247.jpg"}
    ]
  },
  "seongsan_ubora": {
    source: "https://kbland.kr/se/c/49641",
    plans: []
  },
  "unicity1": {
    source: "https://kbland.kr/se/c/33766",
    plans: [
      {"type":"185A㎡","rooms":5,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041289/41289_7_201906196053016.jpg"},
      {"type":"186B㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041289/41289_8_201906196055779.jpg"},
      {"type":"83㎡","area":59.98,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041289/41289_1_201906196039396.jpg"},
      {"type":"100㎡","area":72.88,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041289/41289_2_201906196042723.jpg"},
      {"type":"116B㎡","area":84.1,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041289/41289_3_201906196044251.jpg"},
      {"type":"117A㎡","area":84.38,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041289/41289_4_20190619604687.jpg"},
      {"type":"136㎡","area":99.17,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041289/41289_5_20190619604857.jpg"},
      {"type":"158㎡","area":115.73,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041289/41289_6_201906196051698.jpg"}
    ]
  },
  "unicity2": {
    source: "https://kbland.kr/se/c/33767",
    plans: [
      {"type":"138㎡","area":99.17,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041290/41290_5_201906196071015.jpg"},
      {"type":"85㎡","area":59.98,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041290/41290_1_201906196061892.jpg"},
      {"type":"102㎡","area":72.88,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041290/41290_2_201906196064604.jpg"},
      {"type":"118B㎡","area":84.1,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041290/41290_3_201906196066184.jpg"},
      {"type":"118A㎡","area":84.38,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041290/41290_4_201906196069323.jpg"}
    ]
  },
  "unicity3": {
    source: "https://kbland.kr/se/c/35048",
    plans: [
      {"type":"84㎡","area":59.96,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042638/42638_1_201906244942532.jpg"},
      {"type":"100㎡","area":72.93,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042638/42638_2_201906244944486.jpg"},
      {"type":"117A㎡","area":84.72,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042638/42638_3_201906244955182.jpg"},
      {"type":"117B㎡","area":84.79,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042638/42638_4_20190624495745.jpg"},
      {"type":"137㎡","area":100.31,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042638/42638_5_20190624496007.jpg"}
    ]
  },
  "unicity4": {
    source: "https://kbland.kr/se/c/35049",
    plans: [
      {"type":"158㎡","area":117.92,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042639/42639_6_201906265839367.jpg"},
      {"type":"185A㎡","area":137.94,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042639/42639_7_20190626584331.jpg"},
      {"type":"185B㎡","area":137.19,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042639/42639_8_201906265847177.jpg"},
      {"type":"82㎡","area":59.96,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042639/42639_1_201906244982668.jpg"},
      {"type":"99㎡","area":72.93,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042639/42639_2_2019062450019.jpg"},
      {"type":"115A㎡","area":84.72,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042639/42639_3_201906245004264.jpg"},
      {"type":"115B㎡","area":84.79,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042639/42639_4_201906245007384.jpg"},
      {"type":"135㎡","area":100.31,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042639/42639_5_201906245009939.jpg"}
    ]
  },
  "apt_612fd9": {
    source: "https://kbland.kr/se/c/9737",
    plans: []
  },
  "apt_9f93d0": {
    source: "https://kbland.kr/se/c/26332",
    plans: [
      {"type":"90A㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM033192/33192_1_202008193840625.jpg"},
      {"type":"90B㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM033192/33192_2_202008193841993.jpg"},
      {"type":"112A㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM033192/33192_3_2020081938452.jpg"},
      {"type":"112B㎡","rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM033192/33192_4_202008193846453.jpg"}
    ]
  },
  "apt_87d902": {
    source: "https://kbland.kr/se/c/9697",
    plans: []
  },
  "apt_402ce0": {
    source: "https://kbland.kr/se/c/9747",
    plans: []
  },
  "apt_b77cf0": {
    source: "https://kbland.kr/se/c/9716",
    plans: []
  },
  "apt_56aaf0": {
    source: "https://kbland.kr/se/c/9717",
    plans: [
      {"type":"87㎡","area":71.62,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010998/10998_1_20210113194925.jpg"},
      {"type":"102㎡","area":84.7,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010998/10998_2_20210113194926.jpg"},
      {"type":"149㎡","area":129.85,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010998/10998_3_20210113194926.jpg"}
    ]
  },
  "apt_5b57c2": {
    source: "https://kbland.kr/se/c/9718",
    plans: [
      {"type":"95A㎡","rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010999/10999_1_202609115689934.jpg"},
      {"type":"95B㎡","rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010999/10999_6_20260911569493.jpg"},
      {"type":"102B㎡","area":84.97,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010999/10999_2_202609115690923.jpg"},
      {"type":"116㎡","area":96.73,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010999/10999_3_202609115691911.jpg"},
      {"type":"139㎡","area":118.97,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010999/10999_4_202609115692921.jpg"},
      {"type":"163㎡","area":140.75,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010999/10999_5_202609115693928.jpg"}
    ]
  },
  "apt_cdbd5f": {
    source: "https://kbland.kr/se/c/9719",
    plans: [
      {"type":"102㎡","area":84.92,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011000/11000_2_202609115696932.jpg"},
      {"type":"115㎡","area":96.98,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011000/11000_3_202609115697913.jpg"},
      {"type":"131㎡","area":112.76,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011000/11000_4_202609115698897.jpg"},
      {"type":"136㎡","area":118.05,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011000/11000_5_202609115699891.jpg"},
      {"type":"175㎡","area":153.12,"rooms":5,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011000/11000_6_202609115700894.jpg"},
      {"type":"96㎡","area":79.69,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011000/11000_1_202609115695925.jpg"}
    ]
  },
  "apt_7c5ef9": {
    source: "https://kbland.kr/se/c/9724",
    plans: [
      {"type":"85㎡","area":59.77,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011005/11005_1_202606022864606.jpg"},
      {"type":"114㎡","area":84.9,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011005/11005_2_202606022865298.jpg"},
      {"type":"148㎡","area":114.85,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011005/11005_3_202606022865954.jpg"}
    ]
  },
  "apt_01815b": {
    source: "https://kbland.kr/se/c/9741",
    plans: [
      {"type":"75㎡","area":59.17,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011031/11031_1_20230130161839.jpg"},
      {"type":"108㎡","area":84.98,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011031/11031_3_20230130161830.jpg"}
    ]
  },
  "apt_4f3aa0": {
    source: "https://kbland.kr/se/c/22724",
    plans: [
      {"type":"84㎡","area":59.21,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM027432/27432_1_202606024007732.jpg"},
      {"type":"112㎡","area":84.13,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM027432/27432_2_202606024008609.jpg"},
      {"type":"148㎡","area":114.97,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM027432/27432_3_202606024009488.jpg"}
    ]
  },
  "apt_845b22": {
    source: "https://kbland.kr/se/c/9731",
    plans: [
      {"type":"78㎡","area":59.88,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011015/11015_1_20230130161508.jpg"},
      {"type":"91㎡","area":71.82,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011015/11015_2_20230130161518.jpg"},
      {"type":"105㎡","area":84.87,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011015/11015_3_20230130161459.jpg"}
    ]
  },
  "apt_622f94": {
    source: "https://kbland.kr/se/c/9728",
    plans: [
      {"type":"76㎡","area":60,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011010/11010_1_20230130161449.jpg"},
      {"type":"108㎡","area":84.97,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011010/11010_2_20230130161430.jpg"},
      {"type":"129㎡","area":101.85,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011010/11010_3_20230130161440.jpg"}
    ]
  },
  "apt_ae576e": {
    source: "https://kbland.kr/se/c/9753",
    plans: []
  },
  "apt_f39b1a": {
    source: "https://kbland.kr/se/c/9756",
    plans: []
  },
  "apt_23d5fa": {
    source: "https://kbland.kr/se/c/9764",
    plans: []
  },
  "apt_bca4f5": {
    source: "https://kbland.kr/se/c/23883",
    plans: []
  },
  "apt_936ff7": {
    source: "https://kbland.kr/se/c/9745",
    plans: []
  },
  "apt_371f4f": {
    source: "https://kbland.kr/se/c/9807",
    plans: []
  },
  "apt_8326f9": {
    source: "https://kbland.kr/se/c/9806",
    plans: []
  },
  "apt_f9eebe": {
    source: "https://kbland.kr/se/c/9808",
    plans: []
  },
  "apt_33d0a3": {
    source: "https://kbland.kr/se/c/9802",
    plans: [
      {"type":"68B㎡","rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011102/11102_3_20230130161918.jpg"}
    ]
  },
  "apt_973b4f": {
    source: "https://kbland.kr/se/c/9803",
    plans: []
  },
  "apt_d58c97": {
    source: "https://kbland.kr/se/c/9804",
    plans: []
  },
  "apt_20bbc1": {
    source: "https://kbland.kr/se/c/9740",
    plans: []
  },
  "apt_bcb3fe": {
    source: "https://kbland.kr/se/c/378592",
    plans: [
      {"type":"100㎡","area":75.25,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM223174/223174_1_202303293889377.jpg"},
      {"type":"108A㎡","area":84.72,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM223174/223174_2_202303293893571.jpg"},
      {"type":"110B㎡","area":84.88,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM223174/223174_3_202303293895268.jpg"}
    ]
  },
  "apt_9f1d29": {
    source: "https://kbland.kr/se/c/12355",
    plans: [
      {"type":"110㎡","area":84.94,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM013845/13845_1_202606022969619.jpg"},
      {"type":"126㎡","area":101.94,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM013845/13845_2_20260602297049.jpg"},
      {"type":"169㎡","area":140.68,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM013845/13845_3_202606022971392.jpg"},
      {"type":"216㎡","area":186.14,"rooms":5,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM013845/13845_4_202606022972288.jpg"}
    ]
  },
  "apt_5f8c92": {
    source: "https://kbland.kr/se/c/21935",
    plans: []
  },
  "apt_ce7c60": {
    source: "https://kbland.kr/se/c/35309",
    plans: [
      {"type":"80㎡","area":59.97,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM042913/42913_1_202008194898014.jpg"}
    ]
  },
  "apt_fd2778": {
    source: "https://kbland.kr/se/c/14188",
    plans: [
      {"type":"107㎡","area":84.99,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015825/15825_1_20210113200745.jpg"}
    ]
  },
  "apt_1b5a7a": {
    source: "https://kbland.kr/se/c/9699",
    plans: []
  },
  "apt_c0c1f1": {
    source: "https://kbland.kr/se/c/9700",
    plans: [
      {"type":"57㎡","area":50.99,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010975/10975_1_20230130161811.jpg"},
      {"type":"66㎡","area":59.61,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010975/10975_2_20230130161820.jpg"}
    ]
  },
  "apt_9a4e7e": {
    source: "https://kbland.kr/se/c/9720",
    plans: [
      {"type":"88㎡","area":73.35,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011001/11001_2_20230130161547.jpg"},
      {"type":"99㎡","area":83.46,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011001/11001_3_20230130161557.jpg"}
    ]
  },
  "apt_660f65": {
    source: "https://kbland.kr/se/c/9702",
    plans: [
      {"type":"77㎡","area":59.93,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010979/10979_1_202609115672999.jpg"},
      {"type":"107A㎡","area":84.56,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010979/10979_2_20210113201818.jpg"},
      {"type":"108B㎡","area":84.89,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010979/10979_3_20260911567499.jpg"}
    ]
  },
  "apt_89687f": {
    source: "https://kbland.kr/se/c/16011",
    plans: [
      {"type":"107㎡","area":84.56,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM017893/17893_2_20210113201716.jpg"},
      {"type":"108B㎡","area":84.89,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM017893/17893_3_20210113201717.jpg"},
      {"type":"143㎡","area":115.44,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM017893/17893_4_20210113201717.jpg"}
    ]
  },
  "apt_9b3c9a": {
    source: "https://kbland.kr/se/c/35503",
    plans: []
  },
  "apt_d6e6d2": {
    source: "https://kbland.kr/se/c/13744",
    plans: [
      {"type":"107㎡","area":84.95,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015350/15350_1_202606014449865.jpg"},
      {"type":"133㎡","area":101.97,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015350/15350_2_202606014450732.jpg"},
      {"type":"163㎡","area":130.91,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015350/15350_3_202606014451594.jpg"},
      {"type":"184㎡","area":147.98,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015350/15350_4_202606014452461.jpg"},
      {"type":"221㎡","area":181.5,"rooms":5,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015350/15350_5_202606014453332.jpg"}
    ]
  },
  "apt_5d1219": {
    source: "https://kbland.kr/se/c/9708",
    plans: [
      {"type":"84㎡","area":74.17,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010987/10987_2_20210113194437.jpg"},
      {"type":"96A㎡","area":84.45,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010987/10987_4_20210113194437.jpg"},
      {"type":"96B㎡","area":84.78,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010987/10987_9_202008195844326.jpg"},
      {"type":"125㎡","area":111.61,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010987/10987_5_20210113194437.jpg"},
      {"type":"70B㎡","area":60.38,"rooms":2,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM010987/10987_8_20210113194437.jpg"}
    ]
  },
  "apt_e322c8": {
    source: "https://kbland.kr/se/c/9703",
    plans: []
  },
  "apt_17ddb6": {
    source: "https://kbland.kr/se/c/36012",
    plans: [
      {"type":"79A㎡","area":59.86,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM043669/43669_1_202012246311927.jpg"},
      {"type":"81B㎡","area":59.92,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM043669/43669_2_202012246313389.jpg"},
      {"type":"101㎡","area":79.37,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM043669/43669_3_202012246314853.jpg"},
      {"type":"108A㎡","area":84.91,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM043669/43669_4_202012246316205.jpg"},
      {"type":"110B㎡","area":84.9,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM043669/43669_5_202012246317588.jpg"}
    ]
  },
  "apt_ba4a96": {
    source: "https://kbland.kr/se/c/9696",
    plans: []
  },
  "apt_4b9fe7": {
    source: "https://kbland.kr/se/c/9742",
    plans: [
      {"type":"79㎡","rooms":2,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011032/11032_1_20230130161908.jpg"},
      {"type":"147㎡","area":119.7,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011032/11032_3_20230130161849.jpg"},
      {"type":"181㎡","area":149.81,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011032/11032_4_20230130161858.jpg"}
    ]
  },
  "apt_1446b1": {
    source: "https://kbland.kr/se/c/23879",
    plans: [
      {"type":"111A㎡","area":84.97,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM029782/29782_1_20210113201613.jpg"},
      {"type":"132㎡","area":101.91,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM029782/29782_3_202008194851877.jpg"},
      {"type":"152㎡","area":124.99,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM029782/29782_4_20210113201613.jpg"},
      {"type":"196㎡","area":161.78,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM029782/29782_5_202008194852978.jpg"}
    ]
  },
  "apt_102fae": {
    source: "https://kbland.kr/se/c/14022",
    plans: [
      {"type":"195㎡","area":160.28,"rooms":5,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015642/15642_5_202606014579065.jpg"},
      {"type":"110㎡","area":84.88,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015642/15642_1_202606014575618.jpg"},
      {"type":"128㎡","area":101.97,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015642/15642_2_202606014576484.jpg"},
      {"type":"150㎡","area":124.9,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015642/15642_3_202606014577343.jpg"},
      {"type":"165㎡","area":134.93,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM015642/15642_4_202606014578198.jpg"}
    ]
  },
  "apt_462ead": {
    source: "https://kbland.kr/se/c/9722",
    plans: []
  },
  "apt_6ebe3d": {
    source: "https://kbland.kr/se/c/22758",
    plans: []
  },
  "apt_97c374": {
    source: "https://kbland.kr/se/c/9748",
    plans: [
      {"type":"84A㎡","area":68.76,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011039/11039_2_202609115707778.jpg"},
      {"type":"102B㎡","area":84.51,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011039/11039_3_202609115708751.jpg"},
      {"type":"124㎡","area":106.29,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011039/11039_4_202609115709757.jpg"},
      {"type":"145㎡","area":125.25,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011039/11039_5_202609115710732.jpg"},
      {"type":"147㎡","area":126.68,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011039/11039_6_202609115711743.jpg"}
    ]
  },
  "apt_d8e57a": {
    source: "https://kbland.kr/se/c/9790",
    plans: []
  },
  "apt_4b29d2": {
    source: "https://kbland.kr/se/c/9754",
    plans: [
      {"type":"103㎡","area":84.38,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011051/11051_2_20210113194359.jpg"}
    ]
  },
  "apt_f9aee7": {
    source: "https://kbland.kr/se/c/9765",
    plans: []
  },
  "apt_d7ba2b": {
    source: "https://kbland.kr/se/c/9814",
    plans: []
  },
  "apt_53b5b6": {
    source: "https://kbland.kr/se/c/9812",
    plans: []
  },
  "apt_b833e3": {
    source: "https://kbland.kr/se/c/36160",
    plans: [
      {"type":"86㎡","area":59.88,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM043834/43834_1_20210113200130.jpg"},
      {"type":"100㎡","area":75,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM043834/43834_2_20210113200130.jpg"}
    ]
  },
  "apt_f9831a": {
    source: "https://kbland.kr/se/c/34291",
    plans: [
      {"type":"86㎡","area":67.63,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041845/41845_1_20210113201659.jpg"},
      {"type":"89B㎡","area":69.62,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041845/41845_5_20210113201659.jpg"},
      {"type":"100㎡","area":78.73,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM041845/41845_3_20210113201659.jpg"}
    ]
  },
  "apt_30ea01": {
    source: "https://kbland.kr/se/c/9792",
    plans: []
  },
  "apt_a87bff": {
    source: "https://kbland.kr/se/c/9789",
    plans: []
  },
  "apt_c96cb2": {
    source: "https://kbland.kr/se/c/9769",
    plans: []
  },
  "apt_568629": {
    source: "https://kbland.kr/se/c/9825",
    plans: []
  },
  "apt_777ea6": {
    source: "https://kbland.kr/se/c/9810",
    plans: []
  },
  "apt_ab12a5": {
    source: "https://kbland.kr/se/c/9793",
    plans: []
  },
  "apt_991f43": {
    source: "https://kbland.kr/se/c/9809",
    plans: []
  },
  "apt_2dddb5": {
    source: "https://kbland.kr/se/c/9818",
    plans: []
  },
  "apt_5201f2": {
    source: "https://kbland.kr/se/c/22738",
    plans: [
      {"type":"106㎡","area":84.87,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM027450/27450_1_202606024011679.jpg"},
      {"type":"112A㎡","area":84.93,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM027450/27450_2_202606024012553.jpg"},
      {"type":"113B㎡","area":84.97,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM027450/27450_3_202606024013429.jpg"},
      {"type":"158㎡","area":131.11,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM027450/27450_4_202606024014309.jpg"},
      {"type":"181㎡","area":151.93,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM027450/27450_5_202606024015195.jpg"}
    ]
  },
  "apt_ac8c0d": {
    source: "https://kbland.kr/se/c/23075",
    plans: []
  },
  "apt_d16632": {
    source: "https://kbland.kr/se/c/344363",
    plans: []
  },
  "apt_c9a5ce": {
    source: "https://kbland.kr/se/c/40192",
    plans: []
  },
  "apt_50bab7": {
    source: "https://kbland.kr/se/c/9767",
    plans: [
      {"type":"79㎡","area":59.97,"rooms":3,"baths":1,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011064/11064_1_202606022866629.jpg"},
      {"type":"106㎡","area":84.91,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM011064/11064_2_202606022867293.jpg"}
    ]
  },
  "apt_fa7880": {
    source: "https://kbland.kr/se/c/9772",
    plans: []
  },
  "apt_10313a": {
    source: "https://kbland.kr/se/c/13042",
    plans: [
      {"type":"105㎡","area":84.91,"rooms":3,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM014581/14581_1_20210113201609.jpg"},
      {"type":"144㎡","area":116.95,"rooms":4,"baths":2,"plan":"https://file.kbland.kr/image/kbstar/land/img/alian/kms/complex/plane/basic/objctidnfr/KBM014581/14581_2_20210113201610.jpg"}
    ]
  },
  "lotte_forest1": {
    source: "https://www.lottecastle.co.kr/APT/AT00388/13660/plane/view.do",
    plans: [
      {"type":"84A","area":84.99,"supply":111.15,"plan":"https://www.lottecastle.co.kr/files/etc/2022/12/202212220836165110.jpg","source":"https://www.lottecastle.co.kr/APT/AT00388/13660/plane/view.do"},
      {"type":"84B","area":84.99,"supply":112.04,"plan":"https://www.lottecastle.co.kr/files/etc/2022/12/202212220840372350.jpg","source":"https://www.lottecastle.co.kr/APT/AT00388/13636/plane/view.do"},
      {"type":"84C","area":85,"supply":111.44,"plan":"https://www.lottecastle.co.kr/files/etc/2022/12/202212220842460070.jpg","source":"https://www.lottecastle.co.kr/APT/AT00388/13637/plane/view.do"},
      {"type":"84D","area":84.99,"supply":111.31,"plan":"https://www.lottecastle.co.kr/files/etc/2022/12/202212220844424930.jpg","source":"https://www.lottecastle.co.kr/APT/AT00388/13638/plane/view.do"},
      {"type":"102","area":103,"supply":134.4,"plan":"https://www.lottecastle.co.kr/files/etc/2022/12/202212220846300000.jpg","source":"https://www.lottecastle.co.kr/APT/AT00388/13639/plane/view.do"}
    ]
  },
  "lotte_forest2": {
    source: "https://www.lottecastle.co.kr/APT/AT00388/13662/plane/view.do",
    plans: [
      {"type":"84A","area":84.99,"supply":110.97,"plan":"https://www.lottecastle.co.kr/files/etc/2022/12/202212220839385590.jpg","source":"https://www.lottecastle.co.kr/APT/AT00388/13662/plane/view.do"},
      {"type":"84B","area":84.99,"supply":111.86,"plan":"https://www.lottecastle.co.kr/files/etc/2022/12/202212220841448480.jpg","source":"https://www.lottecastle.co.kr/APT/AT00388/13663/plane/view.do"},
      {"type":"84C","area":85,"supply":111.26,"plan":"https://www.lottecastle.co.kr/files/etc/2022/12/202212220843443360.jpg","source":"https://www.lottecastle.co.kr/APT/AT00388/13664/plane/view.do"},
      {"type":"84D","area":84.99,"supply":111.14,"plan":"https://www.lottecastle.co.kr/files/etc/2022/12/202212220845356190.jpg","source":"https://www.lottecastle.co.kr/APT/AT00388/13665/plane/view.do"},
      {"type":"102","area":103,"supply":134.18,"plan":"https://www.lottecastle.co.kr/files/etc/2022/12/202212220847203780.jpg","source":"https://www.lottecastle.co.kr/APT/AT00388/13666/plane/view.do"}
    ]
  },
  "hillstate_thefirst": {
    source: "https://ekang01.tistory.com/191",
    plans: [
      {"type":"84","area":85,"plan":"https://ekang01.tistory.com/191"},
      {"type":"106","area":106.25,"plan":"https://ekang01.tistory.com/191"},
      {"type":"123","area":123.22,"plan":"https://ekang01.tistory.com/191"},
      {"type":"137","area":137.33,"plan":"https://ekang01.tistory.com/191"}
    ]
  },
  "apt_648f8c": {
    source: "https://greencoreforest.com/site/seongsan-2/",
    plans: []
  }
};
